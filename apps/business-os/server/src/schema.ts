// Business OS schema. Money is stored as integer minor units (paisa/cents)
// so invoice totals and payment reconciliation are exact.

import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

const ts = (name: string) =>
  integer(name, { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date());

export const organizations = sqliteTable("organizations", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  currency: text("currency").notNull().default("PKR"),
  isDemo: integer("is_demo").notNull().default(0),
  createdAt: ts("created_at"),
});

export const members = sqliteTable("members", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orgId: integer("org_id").notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  role: text("role", {
    enum: ["owner", "sales_manager", "sales_rep", "project_manager", "staff", "finance", "hr_ops"],
  }).notNull(),
  active: integer("active").notNull().default(1),
  createdAt: ts("created_at"),
});

export const leads = sqliteTable("leads", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orgId: integer("org_id").notNull(),
  name: text("name").notNull(),
  company: text("company").notNull().default(""),
  email: text("email").notNull().default(""),
  phone: text("phone").notNull().default(""),
  source: text("source").notNull().default(""),
  status: text("status", { enum: ["new", "contacted", "qualified", "unqualified"] })
    .notNull()
    .default("new"),
  estimatedValue: integer("estimated_value").notNull().default(0),
  nextAction: text("next_action").notNull().default(""),
  nextActionDue: text("next_action_due").notNull().default(""),
  ownerId: integer("owner_id"),
  notes: text("notes").notNull().default(""),
  createdAt: ts("created_at"),
  updatedAt: ts("updated_at"),
});

export const deals = sqliteTable("deals", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orgId: integer("org_id").notNull(),
  leadId: integer("lead_id"),
  title: text("title").notNull(),
  company: text("company").notNull().default(""),
  value: integer("value").notNull().default(0),
  stage: text("stage", {
    enum: ["discovery", "qualification", "proposal", "negotiation", "won", "lost"],
  })
    .notNull()
    .default("discovery"),
  expectedClose: text("expected_close").notNull().default(""),
  nextAction: text("next_action").notNull().default(""),
  nextActionDue: text("next_action_due").notNull().default(""),
  ownerId: integer("owner_id"),
  convertedProjectId: integer("converted_project_id"),
  createdAt: ts("created_at"),
  updatedAt: ts("updated_at"),
});

export const projects = sqliteTable("projects", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orgId: integer("org_id").notNull(),
  dealId: integer("deal_id"),
  name: text("name").notNull(),
  client: text("client").notNull().default(""),
  status: text("status", { enum: ["active", "on_hold", "completed"] }).notNull().default("active"),
  startDate: text("start_date").notNull().default(""),
  dueDate: text("due_date").notNull().default(""),
  createdAt: ts("created_at"),
  updatedAt: ts("updated_at"),
});

export const milestones = sqliteTable("milestones", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orgId: integer("org_id").notNull(),
  projectId: integer("project_id").notNull(),
  title: text("title").notNull(),
  dueDate: text("due_date").notNull().default(""),
  done: integer("done").notNull().default(0),
  createdAt: ts("created_at"),
});

export const tasks = sqliteTable("tasks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orgId: integer("org_id").notNull(),
  projectId: integer("project_id").notNull(),
  milestoneId: integer("milestone_id"),
  title: text("title").notNull(),
  assigneeId: integer("assignee_id"),
  dueDate: text("due_date").notNull().default(""),
  status: text("status", { enum: ["todo", "doing", "done"] }).notNull().default("todo"),
  createdAt: ts("created_at"),
  updatedAt: ts("updated_at"),
});

export const invoices = sqliteTable("invoices", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orgId: integer("org_id").notNull(),
  projectId: integer("project_id"),
  dealId: integer("deal_id"),
  number: text("number").notNull(),
  client: text("client").notNull(),
  status: text("status", { enum: ["draft", "issued", "paid", "void"] }).notNull().default("draft"),
  taxPercent: integer("tax_percent").notNull().default(0),
  discount: integer("discount").notNull().default(0),
  issueDate: text("issue_date").notNull().default(""),
  dueDate: text("due_date").notNull().default(""),
  notes: text("notes").notNull().default(""),
  createdAt: ts("created_at"),
  updatedAt: ts("updated_at"),
});

export const invoiceItems = sqliteTable("invoice_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  invoiceId: integer("invoice_id").notNull(),
  description: text("description").notNull(),
  qty: integer("qty").notNull().default(1),
  unitPrice: integer("unit_price").notNull().default(0),
});

export const payments = sqliteTable("payments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orgId: integer("org_id").notNull(),
  invoiceId: integer("invoice_id").notNull(),
  amount: integer("amount").notNull(),
  method: text("method").notNull().default("Manual / test-mode"),
  reference: text("reference").notNull().default(""),
  idempotencyKey: text("idempotency_key").notNull().unique(),
  recordedBy: integer("recorded_by"),
  createdAt: ts("created_at"),
});

export const autopilotActions = sqliteTable("autopilot_actions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orgId: integer("org_id").notNull(),
  kind: text("kind").notNull(),
  sourceType: text("source_type").notNull(),
  sourceId: integer("source_id").notNull(),
  title: text("title").notNull(),
  evidence: text("evidence").notNull().default("{}"),
  payload: text("payload").notNull().default("{}"),
  severity: text("severity", { enum: ["low", "medium", "high"] }).notNull().default("medium"),
  status: text("status", {
    enum: ["pending", "approved", "rejected", "executed", "failed"],
  })
    .notNull()
    .default("pending"),
  idempotencyKey: text("idempotency_key").notNull().unique(),
  decidedBy: integer("decided_by"),
  decidedAt: integer("decided_at", { mode: "timestamp_ms" }),
  executedAt: integer("executed_at", { mode: "timestamp_ms" }),
  result: text("result").notNull().default(""),
  createdAt: ts("created_at"),
});

export const auditLog = sqliteTable("audit_log", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orgId: integer("org_id").notNull(),
  actorId: integer("actor_id"),
  action: text("action").notNull(),
  entity: text("entity").notNull().default(""),
  entityId: integer("entity_id"),
  detail: text("detail").notNull().default(""),
  createdAt: ts("created_at"),
});

export const ledgerItems = sqliteTable("ledger_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  requirement: text("requirement").notNull(),
  status: text("status", {
    enum: ["planned", "implemented", "tested", "blocked", "deferred"],
  })
    .notNull()
    .default("planned"),
  note: text("note").notNull().default(""),
});
