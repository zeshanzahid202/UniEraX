// Drizzle schema for UniEraX.
//
// Tables:
//   products         — the ecosystem catalog (seeded once with the four real
//                      UniEraX products; managed afterwards from the admin panel)
//   waitlist         — people who joined a product waitlist / the general list
//   inquiries        — contact-form messages
//   api_connections  — the admin's registry of external APIs/services to wire
//                      into UniEraX (no secret values are stored, ever)
//   announcements    — short site announcements shown on the public site
//   settings         — single-row site settings (announcement bar text)

import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const products = sqliteTable("products", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  tagline: text("tagline").notNull().default(""),
  description: text("description").notNull().default(""),
  category: text("category").notNull().default("Software"),
  status: text("status", {
    enum: ["coming_soon", "in_development", "research", "live"],
  })
    .notNull()
    .default("coming_soon"),
  audience: text("audience").notNull().default(""),
  features: text("features").notNull().default("[]"), // JSON array of strings
  priceLabel: text("price_label").notNull().default(""), // admin-set pricing text; empty = announced at launch
  imageKey: text("image_key").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  isPublished: integer("is_published", { mode: "boolean" })
    .notNull()
    .default(true),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const waitlist = sqliteTable("waitlist", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  email: text("email").notNull(),
  interest: text("interest").notNull().default("general"), // product slug or "general"
  note: text("note").notNull().default(""),
  status: text("status", { enum: ["new", "contacted", "archived"] })
    .notNull()
    .default("new"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const inquiries = sqliteTable("inquiries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject").notNull().default(""),
  message: text("message").notNull(),
  status: text("status", { enum: ["new", "replied", "closed"] })
    .notNull()
    .default("new"),
  // Direct-email delivery to the founder's inbox (zeshanzahid202@gmail.com):
  // every contact-form message is ALSO emailed to him, not only saved here.
  // queued = delivery task dispatched, waiting for its report; sent = the
  // delivery task confirmed the email was sent; failed = it reported a
  // failure; not_emailed = a message saved before email delivery existed.
  // Either way the founder can (re-)send from Admin → Messages. New form
  // submissions always set "queued" explicitly; the column default only
  // ever applies to rows that predate the delivery wiring.
  emailStatus: text("email_status", {
    enum: ["queued", "sent", "failed", "not_emailed"],
  })
    .notNull()
    .default("not_emailed"),
  emailedAt: integer("emailed_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const apiConnections = sqliteTable("api_connections", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  provider: text("provider").notNull().default(""),
  purpose: text("purpose").notNull().default(""),
  baseUrl: text("base_url").notNull().default(""),
  docsUrl: text("docs_url").notNull().default(""),
  status: text("status", {
    enum: ["not_connected", "planned", "connected"],
  })
    .notNull()
    .default("not_connected"),
  notes: text("notes").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const announcements = sqliteTable("announcements", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  body: text("body").notNull().default(""),
  isPublished: integer("is_published", { mode: "boolean" })
    .notNull()
    .default(true),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const teamMembers = sqliteTable("team_members", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  division: text("division").notNull().default(""),
  bio: text("bio").notNull().default(""),
  isFounder: integer("is_founder", { mode: "boolean" })
    .notNull()
    .default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  isPublished: integer("is_published", { mode: "boolean" })
    .notNull()
    .default(true),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const researchFields = sqliteTable("research_fields", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull().unique(),
  family: text("family").notNull().default(""),
  description: text("description").notNull().default(""),
  status: text("status", {
    enum: ["proposed", "planned", "active"],
  })
    .notNull()
    .default("proposed"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// The founder's AI agent team — UniEraX's own agent roster (built in-house,
// no third-party agent platform). Each agent is a defined role with one
// trained skill and a mandate; the founder (CEO) issues commands from the
// admin panel and they land in agent_tasks as a tracked queue.
export const agents = sqliteTable("agents", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  code: text("code").notNull().unique(), // e.g. UXA-001
  name: text("name").notNull(),
  division: text("division").notNull(),
  skill: text("skill").notNull().default(""),
  mandate: text("mandate").notNull().default(""),
  // Hierarchy: the first agent of each division is its Team Leader
  // (is_leader); every other agent reports to that leader's code.
  isLeader: integer("is_leader", { mode: "boolean" })
    .notNull()
    .default(false),
  reportsTo: text("reports_to").notNull().default(""), // leader code, e.g. UXA-001; "" for leaders (they report to the founder)
  // Training: the role knowledge pack the agent works from, plus the
  // founder's own custom instructions — both editable in the admin panel,
  // so every agent is trainable by its owner.
  knowledge: text("knowledge").notNull().default(""),
  customInstructions: text("custom_instructions").notNull().default(""),
  status: text("status", { enum: ["ready", "standby", "paused"] })
    .notNull()
    .default("ready"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const agentTasks = sqliteTable("agent_tasks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  agentId: integer("agent_id"), // null = a whole division takes the command
  division: text("division").notNull().default(""),
  command: text("command").notNull(),
  source: text("source", { enum: ["text", "voice"] })
    .notNull()
    .default("text"),
  status: text("status", {
    enum: ["queued", "in_progress", "done", "cancelled"],
  })
    .notNull()
    .default("queued"),
  resultNote: text("result_note").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// The UniEraX AIX-500 bot registry — the single source of truth for the
// founder's 500 bots, seeded verbatim from his supplied registry file
// (UniEraX AIX-500, version 0.1.0-draft). The registry itself states it is
// a "Proposed configuration registry, not deployed agents or trained model
// weights": every bot is status draft_unvalidated, enabled = false and
// granted_tools is empty. The legacy 150-agent roster in `agents` above is
// SUPERSEDED by this registry and kept only as a historical record.
export const bots = sqliteTable("bots", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  registryId: text("registry_id").notNull().unique(), // e.g. AIX-ENG-H01
  name: text("name").notNull(),
  departmentCode: text("department_code").notNull().default(""), // ENG, AI, …
  departmentName: text("department_name").notNull().default(""),
  teamId: text("team_id").notNull().default(""), // e.g. ENG-T01; "" for heads
  teamName: text("team_name").notNull().default(""),
  level: text("level", { enum: ["head", "lead", "specialist"] })
    .notNull()
    .default("specialist"),
  reportsTo: text("reports_to").notNull().default(""), // registry id or AIX-MASTER
  directReports: text("direct_reports").notNull().default("[]"), // JSON array of registry ids
  expertiseTarget: text("expertise_target").notNull().default(""),
  modelRoute: text("model_route").notNull().default(""),
  registryStatus: text("registry_status").notNull().default("draft_unvalidated"),
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(false),
  // Voice permission flag (Voice Assistant Management): whether this bot
  // may be ADDRESSED by voice at all. It is a flag only — it grants no
  // tool, enables no bot, and connects no engine. Default per the voice
  // spec: ON for exactly the two pilot bots in the registry
  // (AIX-RND-S01, AIX-SAL-S01) plus the Master Orchestrator (not a row
  // here); OFF for every other bot. The founder flips flags from the
  // Bots Workspace voice panel; flags persist in this column.
  voiceEnabled: integer("voice_enabled", { mode: "boolean" })
    .notNull()
    .default(false),
  knowledgeBaseRefs: text("knowledge_base_refs").notNull().default("[]"), // JSON
  requestedTools: text("requested_tools").notNull().default("[]"), // JSON
  grantedTools: text("granted_tools").notNull().default("[]"), // JSON — empty in the registry
  humanApprovalRequiredFor: text("human_approval_required_for")
    .notNull()
    .default("[]"), // JSON
  systemPrompt: text("system_prompt").notNull().default(""),
  evaluationCriteria: text("evaluation_criteria").notNull().default("[]"), // JSON
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// The AIX-500 command queue. A founder command becomes a task in
// "pending_approval" and moves forward ONLY after the founder approves it
// (human approval is mandatory for external actions, financial commitments,
// production changes, high-stakes decisions and sensitive data access).
// Approved tasks wait in the queue — the bots are draft and not deployed,
// so nothing here claims a bot executed anything.
export const botTasks = sqliteTable("bot_tasks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  botRegistryId: text("bot_registry_id"), // null unless one specific bot is targeted
  scope: text("scope", { enum: ["master", "department", "team", "bot"] })
    .notNull()
    .default("master"),
  departmentCode: text("department_code").notNull().default(""),
  teamId: text("team_id").notNull().default(""),
  command: text("command").notNull(),
  source: text("source", { enum: ["text", "voice"] })
    .notNull()
    .default("text"),
  status: text("status", {
    enum: [
      "pending_approval",
      "queued",
      "in_progress",
      "done",
      "rejected",
      "cancelled",
    ],
  })
    .notNull()
    .default("pending_approval"),
  decisionNote: text("decision_note").notNull().default(""), // founder's approval/rejection note
  resultNote: text("result_note").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// The full UniEraX services catalog — every service the founder offers,
// managed from the admin panel (Admin → Services) and shown on the public
// Services view with an image, a plain-language explanation and an
// "includes" list per service. Seeded once from the founder's service
// scope; afterwards the admin panel owns it.
export const services = sqliteTable("services", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  category: text("category").notNull().default("General"),
  tagline: text("tagline").notNull().default(""),
  description: text("description").notNull().default(""),
  includes: text("includes").notNull().default("[]"), // JSON array of strings
  imageKey: text("image_key").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  isPublished: integer("is_published", { mode: "boolean" })
    .notNull()
    .default(true),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Q-Safe Research collaborators — the admin Research Panel's roster.
// Starts EMPTY by design: no researcher or collaborator name has been
// confirmed by the founder, so nobody is invented here. The founder adds
// real people from Admin → Research Panel as they genuinely join.
export const researchCollaborators = sqliteTable("research_collaborators", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  role: text("role").notNull().default(""),
  focus: text("focus").notNull().default(""), // research area / field focus
  status: text("status", {
    enum: ["invited", "active", "alumni"],
  })
    .notNull()
    .default("invited"),
  note: text("note").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Research data submissions — files and notes researchers send to Q-Safe
// through the Researcher Panel's upload form. The file bytes live in blob
// storage (only the blob key is kept here); the founder reviews every
// submission in Admin → Research Panel. Starts empty: nothing is listed
// that was not genuinely submitted.
export const researchSubmissions = sqliteTable("research_submissions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  email: text("email").notNull(),
  fieldName: text("field_name").notNull().default(""), // Q-SAFE field the data belongs to, or "General"
  title: text("title").notNull(),
  summary: text("summary").notNull().default(""),
  fileName: text("file_name").notNull().default(""),
  fileBlobKey: text("file_blob_key").notNull().default(""), // "" = no file attached
  fileMime: text("file_mime").notNull().default(""),
  status: text("status", {
    enum: ["received", "reviewed", "archived"],
  })
    .notNull()
    .default("received"),
  founderNote: text("founder_note").notNull().default(""), // the founder's record note on this submission
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// The voice command log (Voice Assistant Management). One row per voice
// intake event, mirroring the founder's voice spec: the raw transcript,
// the wake-word-stripped command text, which local engine handled it
// ("submitted-text" when the founder used the pre-transcribed text path —
// the only path that exists until whisper.cpp is installed on his PC),
// the routing status, and the bot-queue task it created (if any). A
// REJECTED row is kept on purpose: a voice command sent to a
// voice-disabled bot is logged, never hidden. Starts empty — no voice
// command has ever been received.
export const voiceCommands = sqliteTable("voice_commands", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  botRegistryId: text("bot_registry_id"), // target bot; null = AIX-MASTER
  transcript: text("transcript").notNull().default(""),
  commandText: text("command_text").notNull().default(""),
  sttEngine: text("stt_engine").notNull().default("submitted-text"),
  ttsEngine: text("tts_engine").notNull().default("sherpa-onnx"),
  status: text("status", {
    enum: [
      "received",
      "transcribed",
      "routed",
      "needs_clarification",
      "rejected",
      "failed",
      "completed",
    ],
  })
    .notNull()
    .default("received"),
  taskId: integer("task_id"), // bot_tasks.id once routed; null = no task created
  error: text("error").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const settings = sqliteTable("settings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  announcementBar: text("announcement_bar").notNull().default(""),
  // Founder-editable site text (Admin → Updates & Settings → Website text).
  // Empty = the site's built-in wording is used, so nothing ever renders
  // blank because a field was cleared.
  heroHeading: text("hero_heading").notNull().default(""),
  heroSub: text("hero_sub").notNull().default(""),
  siteTagline: text("site_tagline").notNull().default(""),
  // SHA-256 hash of the founder's admin passcode (never the passcode
  // itself). Empty until the founder sets it on first admin entry.
  founderPasscodeHash: text("founder_passcode_hash").notNull().default(""),
  // Passcode reset route: a reset stores the NEW passcode's hash here
  // plus the moment it takes effect (10 minutes after the request).
  // Until that moment the old passcode still works — and using it (or
  // explicitly cancelling) wipes the pending reset. Only hashes are
  // ever stored; there is no recoverable copy of any passcode.
  pendingPasscodeHash: text("pending_passcode_hash").notNull().default(""),
  pendingPasscodeEffectiveAt: integer("pending_passcode_effective_at")
    .notNull()
    .default(0), // ms epoch; 0 = no reset pending
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
