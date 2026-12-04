-- 002_pgvector.sql — Agent memory with vector search.
-- This migration is applied by src/db/migrate.ts, NOT by raw psql, because
-- pgvector may not be installed. Behaviour:
--   * If the `vector` extension exists, agent_memory gets a VECTOR(768)
--     column with an HNSW cosine index.
--   * If the extension is missing, agent_memory is created with an
--     embedding_json JSONB column instead, and a clear notice is logged.
--     Retrieval then falls back to exact/keyword search (see
--     src/tools/localTools.ts). Nothing in v1 requires pgvector to run.
--
-- The SQL below is only the vector-enabled variant. migrate.ts decides
-- which variant to run after checking pg_extension.

CREATE TABLE IF NOT EXISTS agent_memory (
  id          TEXT PRIMARY KEY,
  agent_id    TEXT NOT NULL REFERENCES agent_registry(id),
  scope       TEXT NOT NULL CHECK (scope IN (
                'working','episodic','semantic','procedural','shared','research')),
  text        TEXT NOT NULL,
  source      TEXT NOT NULL,
  embedding   VECTOR(768),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_memory_agent ON agent_memory(agent_id);
CREATE INDEX IF NOT EXISTS idx_memory_embedding
  ON agent_memory USING hnsw (embedding vector_cosine_ops);
