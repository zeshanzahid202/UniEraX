/**
 * Voice tests — mocked STT/TTS adapters, mocked repo/pool, mocked task
 * creation. No binaries, no microphone, no network, no live Postgres.
 * Follows the existing pattern (tests/router.test.ts, tests/queue.test.ts):
 * pure logic + injected fakes.
 */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import express from "express";
import { parseVoiceConfig, voiceConfig } from "../src/voice/voiceConfig";
import {
  isVoiceEnabled,
  setVoiceEnabled,
  listVoiceEnabledAgents,
  resetVoiceAgents,
  DEFAULT_VOICE_ENABLED_AGENTS,
} from "../src/voice/voiceAgents";
import { WhisperCppAdapter, assertLocalAudioPath } from "../src/voice/stt";
import { SherpaOnnxAdapter, speakText } from "../src/voice/tts";
import {
  validateVoiceCommandInput,
  stripWakeWord,
  handleVoiceCommand,
  VoiceError,
  MAX_AUDIO_BYTES,
} from "../src/voice/intake";
import { getVoiceStatus, resetEngineUsage } from "../src/voice/status";
import {
  createVoiceSession,
  createVoiceCommand,
  updateVoiceCommand,
  listVoiceCommands,
} from "../src/voice/repository";
import type { PoolLike } from "../src/voice/repository";
import { createVoiceRouter } from "../src/voice/routes";
import { PILOT_MASTER_ID, PILOT_RESEARCH_ID, PILOT_SALES_ID } from "../src/agents/registry";
import type { Task } from "../src/types";

/* ------------------------------------------------------------------ */
/* Helpers: fake pool + fake task creation                             */
/* ------------------------------------------------------------------ */

const NOW = new Date().toISOString();

function sessionRow(id = "vsess_test"): Record<string, unknown> {
  return {
    id, agent_id: PILOT_MASTER_ID, language: "en-US", wake_word_used: false,
    stt_engine: "whisper-cpp", tts_engine: "sherpa-onnx", status: "OPEN",
    created_at: NOW, updated_at: NOW,
  };
}

function commandRow(id = "vcmd_test", status = "RECEIVED"): Record<string, unknown> {
  return {
    id, session_id: "vsess_test", agent_id: PILOT_MASTER_ID,
    command_text: "find new client leads", transcript: "find new client leads",
    stt_engine: "submitted-text", tts_engine: "sherpa-onnx", status,
    task_id: null, approval_id: null, response_text: null, error: null,
    created_at: NOW, updated_at: NOW,
  };
}

class FakePool implements PoolLike {
  queries: { text: string; values: unknown[] | undefined }[] = [];
  async query(text: string, values?: unknown[]): Promise<{ rows: Record<string, unknown>[]; rowCount: number | null }> {
    this.queries.push({ text, values });
    if (text.includes("INSERT INTO voice_sessions")) {
      return { rows: [sessionRow(String(values?.[0]))], rowCount: 1 };
    }
    if (text.includes("INSERT INTO voice_commands")) {
      const row = commandRow(String(values?.[0]), String(values?.[7]));
      row["session_id"] = String(values?.[1]);
      row["command_text"] = String(values?.[3]);
      row["transcript"] = String(values?.[4]);
      return { rows: [row], rowCount: 1 };
    }
    if (text.includes("UPDATE voice_commands")) {
      const row = commandRow(String(values?.[0]), "ROUTED");
      row["task_id"] = "task_test123";
      return { rows: [row], rowCount: 1 };
    }
    if (text.includes("FROM voice_commands")) {
      return { rows: [commandRow()], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }
}

function fakeTask(): Task {
  return {
    id: "task_test123", type: "lead_finder", state: "QUEUED",
    input: { prompt: "find new client leads", inputIds: [] },
    idempotencyKey: "voice_test", assignedAgentId: null, delegationChain: [],
    delegationDepth: 0, result: null, evaluation: null, error: null,
    attempts: 0, claimToken: null, leaseUntil: null, createdAt: NOW, updatedAt: NOW,
  };
}

const enabledConfig = parseVoiceConfig({
  VOICE_ENABLED: "true",
  VOICE_WAKE_WORD: "UniEraX",
  VOICE_LANGUAGE: "en-US",
  VOICE_STT_ENGINE: "whisper-cpp",
  VOICE_TTS_ENGINE: "sherpa-onnx",
  WHISPER_CPP_BIN: "C:\\tools\\whisper\\whisper-cli.exe",
  WHISPER_MODEL_PATH: "C:\\tools\\whisper\\ggml-base.en.bin",
  SHERPA_ONNX_BIN: "C:\\tools\\sherpa\\sherpa-onnx-offline-tts.exe",
  SHERPA_TTS_MODEL: "C:\\tools\\sherpa\\model.onnx",
  SHERPA_TTS_TOKENS: "",
  SHERPA_TTS_DATA_DIR: "",
});

/* ------------------------------------------------------------------ */
/* Config parsing                                                      */
/* ------------------------------------------------------------------ */

test("voice config defaults: disabled, wake word UniEraX, en-US, local engines", () => {
  const cfg = parseVoiceConfig({});
  assert.equal(cfg.enabled, false);
  assert.equal(cfg.wakeWord, "UniEraX");
  assert.equal(cfg.language, "en-US");
  assert.equal(cfg.sttEngine, "whisper-cpp");
  assert.equal(cfg.ttsEngine, "sherpa-onnx");
  assert.deepEqual(cfg.warnings, []);
});

test("voice config honours env overrides incl. ur-PK", () => {
  const cfg = parseVoiceConfig({ VOICE_ENABLED: "true", VOICE_LANGUAGE: "ur-PK", VOICE_WAKE_WORD: "UniEraX" });
  assert.equal(cfg.enabled, true);
  assert.equal(cfg.language, "ur-PK");
});

test("voice config falls back on bad language tag and unknown engine", () => {
  const cfg = parseVoiceConfig({ VOICE_LANGUAGE: "not-a-tag!!", VOICE_STT_ENGINE: "google-cloud" });
  assert.equal(cfg.language, "en-US");
  assert.equal(cfg.sttEngine, "whisper-cpp");
  assert.ok(cfg.warnings.length >= 2);
});

test("wake word is stripped only when leading", () => {
  assert.deepEqual(stripWakeWord("UniEraX, find new client leads", "UniEraX"), {
    text: "find new client leads",
    wakeWordUsed: true,
  });
  assert.deepEqual(stripWakeWord("unierax find leads", "UniEraX"), {
    text: "find leads",
    wakeWordUsed: true,
  });
  assert.deepEqual(stripWakeWord("find leads for UniEraX", "UniEraX"), {
    text: "find leads for UniEraX",
    wakeWordUsed: false,
  });
});

/* ------------------------------------------------------------------ */
/* Per-agent voice flags                                               */
/* ------------------------------------------------------------------ */

test("voice flags: only the 3 pilots enabled by default", () => {
  resetVoiceAgents();
  assert.deepEqual([...DEFAULT_VOICE_ENABLED_AGENTS].sort(), [PILOT_MASTER_ID, PILOT_RESEARCH_ID, PILOT_SALES_ID].sort());
  assert.equal(isVoiceEnabled(PILOT_MASTER_ID), true);
  assert.equal(isVoiceEnabled(PILOT_RESEARCH_ID), true);
  assert.equal(isVoiceEnabled(PILOT_SALES_ID), true);
  assert.equal(isVoiceEnabled("AIX-ENG-S01"), false);
  assert.equal(isVoiceEnabled("AIX-UNKNOWN-99"), false);
  assert.deepEqual(listVoiceEnabledAgents(), [PILOT_MASTER_ID, PILOT_RESEARCH_ID, PILOT_SALES_ID].sort());
});

test("voice flags: enable/disable per agent, reset restores pilots", () => {
  resetVoiceAgents();
  setVoiceEnabled("AIX-ENG-S01", true);
  assert.equal(isVoiceEnabled("AIX-ENG-S01"), true);
  setVoiceEnabled("AIX-ENG-S01", false);
  assert.equal(isVoiceEnabled("AIX-ENG-S01"), false);
  setVoiceEnabled(PILOT_SALES_ID, false);
  assert.equal(isVoiceEnabled(PILOT_SALES_ID), false);
  resetVoiceAgents();
  assert.equal(isVoiceEnabled(PILOT_SALES_ID), true);
  assert.equal(isVoiceEnabled("AIX-ENG-S01"), false);
});

/* ------------------------------------------------------------------ */
/* Intake validation                                                   */
/* ------------------------------------------------------------------ */

test("intake validation accepts a plain transcript", () => {
  assert.deepEqual(validateVoiceCommandInput({ transcript: "find leads" }), { ok: true, errors: [] });
});

test("intake validation rejects both/neither transcript and audioPath", () => {
  assert.equal(validateVoiceCommandInput({ transcript: "x", audioPath: "a.wav" }).ok, false);
  assert.equal(validateVoiceCommandInput({}).ok, false);
});

test("intake validation rejects over-long transcripts", () => {
  const r = validateVoiceCommandInput({ transcript: "x".repeat(2001) });
  assert.equal(r.ok, false);
  assert.match(r.errors.join(" "), /2000/);
});

test("intake validation rejects URLs and UNC paths (SSRF-safe, no fetch)", () => {
  assert.equal(validateVoiceCommandInput({ audioPath: "https://example.com/a.wav" }).ok, false);
  assert.equal(validateVoiceCommandInput({ audioPath: "\\\\server\\share\\a.wav" }).ok, false);
  assert.throws(() => assertLocalAudioPath("http://93.184.216.34/a.wav"), /not a URL/);
});

test("intake validation rejects bad extensions, missing files, oversized audio", () => {
  assert.equal(validateVoiceCommandInput({ audioPath: "cmd.exe" }).ok, false);
  assert.equal(
    validateVoiceCommandInput({ audioPath: "C:\\audio\\missing.wav" }).ok,
    false,
  );
  const over = validateVoiceCommandInput(
    { audioPath: "C:\\audio\\big.wav" },
    () => true,
    () => ({ size: MAX_AUDIO_BYTES + 1 }),
  );
  assert.equal(over.ok, false);
  assert.match(over.errors.join(" "), /over the/);
});

test("intake validation accepts a real small local wav file", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "voice-test-"));
  const file = path.join(dir, "cmd.wav");
  fs.writeFileSync(file, Buffer.from("RIFF...."));
  try {
    assert.deepEqual(validateVoiceCommandInput({ audioPath: file }), { ok: true, errors: [] });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("intake validation rejects an unknown explicit task type", () => {
  const r = validateVoiceCommandInput({ transcript: "hello", taskType: "write_a_novel" });
  assert.equal(r.ok, false);
});

/* ------------------------------------------------------------------ */
/* Adapters: missing-binary errors + mocked success                    */
/* ------------------------------------------------------------------ */

test("whisper adapter errors clearly when the binary is missing", async () => {
  const adapter = new WhisperCppAdapter({
    binaryPath: "C:\\tools\\whisper\\whisper-cli.exe",
    modelPath: "C:\\tools\\whisper\\ggml-base.en.bin",
    existsFn: () => false,
  });
  assert.equal(adapter.isAvailable(), false);
  await assert.rejects(
    () => adapter.transcribe("C:\\audio\\cmd.wav"),
    /whisper\.cpp binary not found.*WHISPER_CPP_BIN/,
  );
});

test("whisper adapter errors clearly when no binary is configured", async () => {
  const adapter = new WhisperCppAdapter({ binaryPath: "", modelPath: "" });
  await assert.rejects(() => adapter.transcribe("cmd.wav"), /WHISPER_CPP_BIN/);
});

test("whisper adapter transcribes via mocked exec + mocked transcript file", async () => {
  let ran: { file: string; args: string[] } | null = null;
  const adapter = new WhisperCppAdapter({
    binaryPath: "C:\\tools\\whisper\\whisper-cli.exe",
    modelPath: "C:\\tools\\whisper\\ggml-base.en.bin",
    existsFn: () => true,
    readFileFn: () => "find new client leads\n",
    execFn: async (file, args) => {
      ran = { file, args };
      return { stdout: "", stderr: "" };
    },
  });
  const result = await adapter.transcribe("C:\\audio\\cmd.wav", "en-US");
  assert.equal(result.text, "find new client leads");
  assert.equal(result.engine, "whisper-cpp");
  assert.equal(result.language, "en-US");
  assert.ok(ran !== null && ran.file.includes("whisper-cli"));
  assert.ok((ran as { args: string[] }).args.includes("-f"));
  assert.deepEqual(adapter.buildArgs("C:\\audio\\cmd.wav", "en").slice(0, 4), [
    "-m", "C:\\tools\\whisper\\ggml-base.en.bin", "-f", "C:\\audio\\cmd.wav",
  ]);
});

test("sherpa adapter errors clearly when the binary is missing", async () => {
  const adapter = new SherpaOnnxAdapter({
    binaryPath: "C:\\tools\\sherpa\\sherpa-onnx-offline-tts.exe",
    modelPath: "C:\\tools\\sherpa\\model.onnx",
    existsFn: () => false,
  });
  assert.equal(adapter.isAvailable(), false);
  await assert.rejects(
    () => adapter.synthesize("hello", "C:\\audio\\out.wav"),
    /Sherpa-ONNX binary not found.*SHERPA_ONNX_BIN/,
  );
});

test("sherpa adapter synthesises via mocked exec; speakText passes through", async () => {
  let ranArgs: string[] = [];
  const adapter = new SherpaOnnxAdapter({
    binaryPath: "C:\\tools\\sherpa\\sherpa-onnx-offline-tts.exe",
    modelPath: "C:\\tools\\sherpa\\model.onnx",
    tokensPath: "C:\\tools\\sherpa\\tokens.txt",
    existsFn: () => true,
    execFn: async (_file, args) => {
      ranArgs = args;
      return { stdout: "", stderr: "" };
    },
  });
  const result = await speakText(adapter, "Task queued.", "C:\\audio\\out.wav");
  assert.equal(result.outputPath, "C:\\audio\\out.wav");
  assert.equal(result.engine, "sherpa-onnx");
  assert.ok(ranArgs.some((a) => a.includes("model.onnx")));
  assert.ok(ranArgs.some((a) => a.includes("--output-filename=")));
  await assert.rejects(() => adapter.synthesize("   ", "C:\\audio\\out.wav"), /empty text/);
});

/* ------------------------------------------------------------------ */
/* Repository (fake pool)                                              */
/* ------------------------------------------------------------------ */

test("voice repo records sessions/commands with the right tables + fields", async () => {
  const db = new FakePool();
  const session = await createVoiceSession(
    { agentId: PILOT_MASTER_ID, language: "en-US", wakeWordUsed: true, sttEngine: "whisper-cpp", ttsEngine: "sherpa-onnx" },
    db,
  );
  assert.equal(session.agentId, PILOT_MASTER_ID);
  assert.equal(session.status, "OPEN");
  const command = await createVoiceCommand(
    {
      sessionId: session.id, agentId: PILOT_MASTER_ID, commandText: "find leads",
      transcript: "UniEraX, find leads", sttEngine: "whisper-cpp", ttsEngine: "sherpa-onnx",
    },
    db,
  );
  assert.equal(command.sessionId, session.id);
  assert.equal(command.status, "RECEIVED");
  assert.equal(command.taskId, null);
  assert.ok(db.queries.some((q) => q.text.includes("INSERT INTO voice_sessions")));
  assert.ok(db.queries.some((q) => q.text.includes("INSERT INTO voice_commands")));
  const updated = await updateVoiceCommand(command.id, { status: "ROUTED", taskId: "task_test123" }, db);
  assert.equal(updated?.status, "ROUTED");
  assert.equal(updated?.taskId, "task_test123");
  const listed = await listVoiceCommands(session.id, db);
  assert.equal(listed.length, 1);
});

/* ------------------------------------------------------------------ */
/* Intake → orchestrator routing (mocked task creation, mocked repo)   */
/* ------------------------------------------------------------------ */

test("intake routes a lead transcript to AIX-SAL-S01 via the normal queue path", async () => {
  resetVoiceAgents();
  const db = new FakePool();
  let created: { type: string; prompt: string } | null = null;
  const result = await handleVoiceCommand(
    { transcript: "Find new client leads from these companies" },
    {
      config: enabledConfig,
      db,
      createTaskFn: (async (type, input) => {
        created = { type, prompt: input.prompt };
        return fakeTask();
      }) as never,
    },
  );
  assert.equal(result.status, "ROUTED");
  assert.equal(result.taskType, "lead_finder");
  assert.equal(result.agentId, PILOT_SALES_ID);
  assert.equal(result.taskId, "task_test123");
  assert.equal(result.needsClarification, false);
  assert.equal(created?.type, "lead_finder");
  assert.match(created?.prompt ?? "", /client leads/);
  assert.ok(db.queries.some((q) => q.text.includes("INSERT INTO voice_sessions")));
  assert.ok(db.queries.some((q) => q.text.includes("INSERT INTO voice_commands")));
  assert.ok(db.queries.some((q) => q.text.includes("UPDATE voice_commands")));
});

test("intake strips the wake word and records it on the session", async () => {
  resetVoiceAgents();
  const db = new FakePool();
  const result = await handleVoiceCommand(
    { transcript: "UniEraX, find new client leads from these companies" },
    { config: enabledConfig, db, createTaskFn: (async () => fakeTask()) as never },
  );
  assert.equal(result.wakeWordUsed, true);
  assert.equal(result.commandText, "find new client leads from these companies");
  const sessionInsert = db.queries.find((q) => q.text.includes("INSERT INTO voice_sessions"));
  assert.equal(sessionInsert?.values?.[3], true); // wake_word_used
});

test("intake asks for clarification instead of creating a task", async () => {
  resetVoiceAgents();
  const db = new FakePool();
  let created = false;
  const result = await handleVoiceCommand(
    { transcript: "do something useful" },
    { config: enabledConfig, db, createTaskFn: (async () => { created = true; return fakeTask(); }) as never },
  );
  assert.equal(result.status, "NEEDS_CLARIFICATION");
  assert.equal(result.taskId, null);
  assert.equal(result.needsClarification, true);
  assert.equal(created, false);
});

test("intake rejects voice when the master switch is off", async () => {
  await assert.rejects(
    () => handleVoiceCommand({ transcript: "find leads" }, { config: parseVoiceConfig({}), db: new FakePool() }),
    (err: unknown) => err instanceof VoiceError && err.code === "VOICE_DISABLED",
  );
});

test("intake rejects a voice-disabled agent", async () => {
  resetVoiceAgents();
  await assert.rejects(
    () =>
      handleVoiceCommand(
        { transcript: "find leads", agentId: "AIX-ENG-S01" },
        { config: enabledConfig, db: new FakePool() },
      ),
    (err: unknown) => err instanceof VoiceError && err.code === "AGENT_VOICE_DISABLED",
  );
});

test("intake honours an explicit task type (research → AIX-RND-S01)", async () => {
  resetVoiceAgents();
  const db = new FakePool();
  const result = await handleVoiceCommand(
    { transcript: "Summarise the post-quantum paper", taskType: "research" },
    { config: enabledConfig, db, createTaskFn: (async () => ({ ...fakeTask(), type: "research" as const })) as never },
  );
  assert.equal(result.taskType, "research");
  assert.equal(result.agentId, PILOT_RESEARCH_ID);
  assert.equal(result.status, "ROUTED");
});

function tempWav(): { dir: string; file: string } {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "voice-test-"));
  const file = path.join(dir, "cmd.wav");
  fs.writeFileSync(file, Buffer.from("RIFF...."));
  return { dir, file };
}

test("intake transcribes local audio with the injected STT adapter", async () => {
  resetVoiceAgents();
  const db = new FakePool();
  const tmp = tempWav();
  const fakeStt = {
    engine: "whisper-cpp",
    isAvailable: () => true,
    transcribe: async () => ({ text: "Find new client leads", engine: "whisper-cpp", language: "en-US", durationSeconds: 1 }),
  };
  const result = await handleVoiceCommand(
    { audioPath: tmp.file },
    { config: enabledConfig, stt: fakeStt, db, createTaskFn: (async () => fakeTask()) as never },
  );
  fs.rmSync(tmp.dir, { recursive: true, force: true });
  assert.equal(result.status, "ROUTED");
  assert.equal(result.transcript, "Find new client leads");
});

test("intake returns a clear STT-unavailable error when the engine is missing", async () => {
  resetVoiceAgents();
  const tmp = tempWav();
  const fakeStt = {
    engine: "whisper-cpp",
    isAvailable: () => false,
    transcribe: async () => { throw new Error("should not be called"); },
  };
  await assert.rejects(
    () =>
      handleVoiceCommand(
        { audioPath: tmp.file },
        { config: enabledConfig, stt: fakeStt, db: new FakePool() },
      ),
    (err: unknown) => err instanceof VoiceError && err.code === "STT_UNAVAILABLE" && /text fallback/.test(err.message),
  );
  fs.rmSync(tmp.dir, { recursive: true, force: true });
});

/* ------------------------------------------------------------------ */
/* Engine status                                                       */
/* ------------------------------------------------------------------ */

test("voice status reports binary/model presence without executing anything", () => {
  resetEngineUsage();
  const missing = getVoiceStatus(enabledConfig, () => false);
  assert.equal(missing.enabled, true);
  assert.equal(missing.stt.binaryPresent, false);
  assert.equal(missing.stt.modelPresent, false);
  assert.equal(missing.tts.binaryPresent, false);
  assert.equal(missing.language, "en-US");
  const present = getVoiceStatus(enabledConfig, () => true);
  assert.equal(present.stt.binaryPresent, true);
  assert.equal(present.tts.modelPresent, true);
  assert.equal(present.stt.lastUsedAt, null);
});

/* ------------------------------------------------------------------ */
/* Migration file                                                      */
/* ------------------------------------------------------------------ */

test("003_voice migration creates both voice tables", () => {
  const sql = fs.readFileSync(
    path.join(process.cwd(), "src", "db", "migrations", "003_voice.sql"),
    "utf8",
  );
  assert.match(sql, /CREATE TABLE IF NOT EXISTS voice_sessions/);
  assert.match(sql, /CREATE TABLE IF NOT EXISTS voice_commands/);
  assert.match(sql, /task_id/);
  assert.match(sql, /approval_id/);
  assert.match(sql, /NEEDS_CLARIFICATION/);
});

/* ------------------------------------------------------------------ */
/* HTTP endpoint (mocked deps, real Express, no DB)                    */
/* ------------------------------------------------------------------ */

test("POST /voice/command accepts a transcript and returns the routed task", async () => {
  resetVoiceAgents();
  const db = new FakePool();
  const app = express();
  app.use(express.json());
  app.use(
    "/voice",
    createVoiceRouter({
      config: enabledConfig,
      db,
      createTaskFn: (async () => fakeTask()) as never,
    }),
  );
  const server = app.listen(0, "127.0.0.1");
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const port = (server.address() as { port: number }).port;
  try {
    const res = await fetch(`http://127.0.0.1:${port}/voice/command`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ transcript: "Find new client leads from these companies" }),
    });
    assert.equal(res.status, 201);
    const body = (await res.json()) as { taskId: string; status: string; agentId: string };
    assert.equal(body.taskId, "task_test123");
    assert.equal(body.status, "ROUTED");
    assert.equal(body.agentId, PILOT_SALES_ID);

    const bad = await fetch(`http://127.0.0.1:${port}/voice/command`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.equal(bad.status, 400);

    const status = await fetch(`http://127.0.0.1:${port}/voice/status`);
    assert.equal(status.status, 200);
    const statusBody = (await status.json()) as { enabled: boolean; wakeWord: string };
    assert.equal(statusBody.enabled, true);
    assert.equal(statusBody.wakeWord, "UniEraX");
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test("voiceConfig module import does not crash without env vars", () => {
  assert.equal(typeof voiceConfig.wakeWord, "string");
});
