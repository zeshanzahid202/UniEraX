-- 003_voice.sql — Voice sessions + voice command logs.
-- PostgreSQL only. No extensions required. Idempotent (IF NOT EXISTS).
--
-- A voice session groups the commands from one push-to-talk interaction
-- (one button press = one session in the panel; a session stays OPEN
-- until the founder closes it or the panel starts a new one).
-- A voice command is one transcribed instruction, routed to AIX-MASTER
-- through the same approval-gated queue as a text task. The task_id
-- links the voice command to the queued task; approval_id is filled
-- when the task later pauses for founder approval (voice never bypasses
-- approvals). Transcripts are the founder's own voice input, stored
-- locally in his own database; audio files are NOT stored in the DB.

CREATE TABLE IF NOT EXISTS voice_sessions (
  id             TEXT PRIMARY KEY,
  agent_id       TEXT NOT NULL REFERENCES agent_registry(id),
  language       TEXT NOT NULL DEFAULT 'en-US',
  wake_word_used BOOLEAN NOT NULL DEFAULT FALSE,
  stt_engine     TEXT NOT NULL DEFAULT 'whisper-cpp',
  tts_engine     TEXT NOT NULL DEFAULT 'sherpa-onnx',
  status         TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'CLOSED')),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_voice_sessions_agent ON voice_sessions(agent_id);
CREATE INDEX IF NOT EXISTS idx_voice_sessions_created ON voice_sessions(created_at DESC);

CREATE TABLE IF NOT EXISTS voice_commands (
  id            TEXT PRIMARY KEY,
  session_id    TEXT NOT NULL REFERENCES voice_sessions(id),
  agent_id      TEXT NOT NULL REFERENCES agent_registry(id),
  command_text  TEXT NOT NULL,
  transcript    TEXT NOT NULL,
  stt_engine    TEXT NOT NULL DEFAULT 'whisper-cpp',
  tts_engine    TEXT NOT NULL DEFAULT 'sherpa-onnx',
  status        TEXT NOT NULL DEFAULT 'RECEIVED' CHECK (status IN (
                  'RECEIVED', 'TRANSCRIBED', 'ROUTED', 'NEEDS_CLARIFICATION',
                  'REJECTED', 'FAILED', 'COMPLETED')),
  task_id       TEXT REFERENCES agent_tasks(id),
  approval_id   TEXT REFERENCES approval_gates(id),
  response_text TEXT,
  error         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_voice_commands_session ON voice_commands(session_id);
CREATE INDEX IF NOT EXISTS idx_voice_commands_task ON voice_commands(task_id);
CREATE INDEX IF NOT EXISTS idx_voice_commands_status ON voice_commands(status);
