/**
 * UniEraX AIX 3-agent prototype — entry point.
 * Local-first: Express API + single sequential worker + local Ollama.
 * No paid or external LLM APIs anywhere.
 */
import express from "express";
import { config, checkLocalOnly } from "./config";
import { router } from "./api/routes";
import { runMigrations } from "./db/migrate";
import { importRegistry } from "./agents/registry";
import { startWorkerLoop } from "./worker/loop";
import { closePool } from "./db/pool";
import { formatError } from "./errors";

async function main(): Promise<void> {
  console.log("UniEraX AIX prototype starting (local-first, zero external LLM APIs).");
  for (const w of checkLocalOnly()) {
    console.warn("[warn]", w);
  }

  console.log("[boot] running migrations...");
  await runMigrations();

  console.log("[boot] importing agent registry (pilot roles only)...");
  const imported = await importRegistry();
  console.log(
    `[boot] registry imported: ${imported.totalImported} agents, ` +
      `pilot active: ${imported.pilotActivated.join(", ")} (all others disabled).`,
  );

  const app = express();
  app.use(express.json({ limit: "1mb" }));
  app.use("/api", router);
  app.get("/", (_req, res) => {
    res.json({
      name: "UniEraX AIX prototype",
      version: "0.1.0",
      model: config.ollamaModel,
      localOnly: true,
      docs: "See README.md for setup and the 15 acceptance criteria.",
    });
  });

  startWorkerLoop();

  const server = app.listen(config.port, config.host, () => {
    console.log(`[api] listening on http://${config.host}:${config.port}`);
    console.log("[api] POST /api/tasks to create a research or lead_finder task.");
  });

  const shutdown = async (): Promise<void> => {
    console.log("\n[boot] shutting down...");
    server.close();
    await closePool();
    process.exit(0);
  };
  process.on("SIGINT", () => void shutdown());
  process.on("SIGTERM", () => void shutdown());
}

main().catch((err: unknown) => {
  console.error("[boot] FAILED:", formatError(err));
  console.error("[boot] If Postgres is not running, start it and check DATABASE_URL in .env.");
  process.exit(1);
});
