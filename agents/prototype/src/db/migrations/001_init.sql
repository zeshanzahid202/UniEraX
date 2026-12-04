-- 001_init.sql — Core tables for the UniEraX AIX 3-agent prototype.
-- PostgreSQL only. No extensions required by this migration.

CREATE TABLE IF NOT EXISTS agent_registry (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  department    TEXT NOT NULL,
  team          TEXT NOT NULL,
  level         TEXT NOT NULL CHECK (level IN ('master', 'head', 'lead', 'specialist')),
  reports_to    TEXT,
  system_prompt TEXT NOT NULL,
  allowed_tools JSONB NOT NULL DEFAULT '[]'::jsonb,
  approval_categories JSONB NOT NULL DEFAULT '[]'::jsonb,
  evaluation_criteria JSONB NOT NULL DEFAULT '[]'::jsonb,
  model_route   TEXT NOT NULL DEFAULT '',
  is_active     BOOLEAN NOT NULL DEFAULT FALSE,
  is_pilot      BOOLEAN NOT NULL DEFAULT FALSE,
  imported_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS agent_tasks (
  id               TEXT PRIMARY KEY,
  type             TEXT NOT NULL CHECK (type IN ('research', 'lead_finder')),
  state            TEXT NOT NULL CHECK (state IN (
                     'CREATED','QUEUED','RUNNING','AWAITING_APPROVAL',
                     'EVALUATING','COMPLETED','FAILED','CANCELLED')),
  input            JSONB NOT NULL,
  idempotency_key  TEXT NOT NULL UNIQUE,
  assigned_agent_id TEXT REFERENCES agent_registry(id),
  delegation_chain JSONB NOT NULL DEFAULT '[]'::jsonb,
  delegation_depth INT NOT NULL DEFAULT 0,
  result           JSONB,
  evaluation       JSONB,
  error            TEXT,
  attempts         INT NOT NULL DEFAULT 0,
  claim_token      TEXT,
  lease_until      TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_tasks_state ON agent_tasks(state);
CREATE INDEX IF NOT EXISTS idx_tasks_lease ON agent_tasks(lease_until)
  WHERE state IN ('QUEUED', 'RUNNING');

CREATE TABLE IF NOT EXISTS approval_gates (
  id           TEXT PRIMARY KEY,
  task_id      TEXT NOT NULL REFERENCES agent_tasks(id),
  actor        TEXT NOT NULL,
  action       TEXT NOT NULL,
  payload_hash TEXT NOT NULL,
  payload      JSONB NOT NULL,
  status       TEXT NOT NULL CHECK (status IN (
                 'PENDING','APPROVED','REJECTED','EXPIRED','USED')),
  expires_at   TIMESTAMPTZ NOT NULL,
  decided_at   TIMESTAMPTZ,
  decided_by   TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_approvals_task ON approval_gates(task_id);
CREATE INDEX IF NOT EXISTS idx_approvals_status ON approval_gates(status);

-- Append-only audit log. Application code never UPDATEs or DELETEs rows here.
CREATE TABLE IF NOT EXISTS audit_logs (
  id         BIGSERIAL PRIMARY KEY,
  task_id    TEXT REFERENCES agent_tasks(id),
  actor      TEXT NOT NULL,
  event_type TEXT NOT NULL,
  detail     JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_audit_task ON audit_logs(task_id);
CREATE INDEX IF NOT EXISTS idx_audit_type ON audit_logs(event_type);

CREATE TABLE IF NOT EXISTS artifacts (
  id         TEXT PRIMARY KEY,
  task_id    TEXT NOT NULL REFERENCES agent_tasks(id),
  kind       TEXT NOT NULL,
  title      TEXT NOT NULL,
  content    JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_artifacts_task ON artifacts(task_id);

-- Knowledge corpus (v1: tables present, ingestion minimal).
CREATE TABLE IF NOT EXISTS knowledge_documents (
  id         TEXT PRIMARY KEY,
  title      TEXT NOT NULL,
  source     TEXT NOT NULL,
  approved   BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS knowledge_chunks (
  id          TEXT PRIMARY KEY,
  document_id TEXT NOT NULL REFERENCES knowledge_documents(id),
  chunk_index INT NOT NULL,
  text        TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_chunks_doc ON knowledge_chunks(document_id);
