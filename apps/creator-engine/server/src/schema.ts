// Creator Engine schema — UniEraX Creator Engine P0 (blueprint pp.20–21 data model).
// Editable source (revisions) is stored separately from render output (render_jobs + blobs).

import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

const ts = (name: string) =>
  integer(name, { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date());

export const workspaces = sqliteTable("workspaces", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  createdAt: ts("created_at"),
});

export const members = sqliteTable("members", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  workspaceId: integer("workspace_id").notNull(),
  name: text("name").notNull(),
  role: text("role", {
    enum: ["owner", "director", "designer", "copywriter", "reviewer"],
  }).notNull(),
  createdAt: ts("created_at"),
});

export const brandKits = sqliteTable("brand_kits", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  workspaceId: integer("workspace_id").notNull(),
  name: text("name").notNull(),
  createdAt: ts("created_at"),
});

export const brandVersions = sqliteTable("brand_versions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  brandKitId: integer("brand_kit_id").notNull(),
  versionNo: integer("version_no").notNull(),
  paletteJson: text("palette_json").notNull(), // string[] hex colors
  fontsJson: text("fonts_json").notNull(), // string[] font family names
  tone: text("tone").notNull(),
  restrictedWordsJson: text("restricted_words_json").notNull(), // string[]
  logoAssetId: integer("logo_asset_id"),
  notes: text("notes").notNull().default(""),
  createdBy: text("created_by").notNull(),
  createdAt: ts("created_at"),
});

export const assets = sqliteTable("assets", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  workspaceId: integer("workspace_id").notNull(),
  name: text("name").notNull(),
  folder: text("folder").notNull().default("General"),
  tagsJson: text("tags_json").notNull().default("[]"),
  mime: text("mime").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  width: integer("width").notNull(),
  height: integer("height").notNull(),
  blobKey: text("blob_key").notNull(),
  thumbBlobKey: text("thumb_blob_key"),
  ownerName: text("owner_name").notNull(),
  license: text("license").notNull(),
  createdAt: ts("created_at"),
});

export const templates = sqliteTable("templates", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  category: text("category").notNull(),
  preset: text("preset").notNull(), // e.g. "1080x1080"
  width: integer("width").notNull(),
  height: integer("height").notNull(),
  sceneJson: text("scene_json").notNull(),
  createdAt: ts("created_at"),
});

export const campaigns = sqliteTable("campaigns", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  workspaceId: integer("workspace_id").notNull(),
  brandKitId: integer("brand_kit_id").notNull(),
  brandVersionId: integer("brand_version_id").notNull(),
  name: text("name").notNull(),
  objective: text("objective").notNull(),
  offer: text("offer").notNull(),
  audience: text("audience").notNull(),
  channelsJson: text("channels_json").notNull(), // string[]
  language: text("language").notNull(),
  constraintsText: text("constraints_text").notNull().default(""),
  startDate: text("start_date").notNull(), // YYYY-MM-DD
  status: text("status", {
    enum: ["draft", "planned", "in_production", "in_review", "approved", "exported"],
  })
    .notNull()
    .default("draft"),
  createdAt: ts("created_at"),
});

export const deliverables = sqliteTable("deliverables", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  campaignId: integer("campaign_id").notNull(),
  channel: text("channel").notNull(),
  format: text("format").notNull(),
  kind: text("kind", { enum: ["design", "text"] }).notNull(),
  headline: text("headline").notNull(),
  caption: text("caption").notNull(),
  cta: text("cta").notNull(),
  suggestedDate: text("suggested_date").notNull(), // YYYY-MM-DD
  templateId: integer("template_id"),
  preset: text("preset").notNull().default(""), // design only, e.g. "1080x1080"
  status: text("status", {
    enum: ["planned", "in_progress", "in_review", "approved", "changes_requested"],
  })
    .notNull()
    .default("planned"),
  createdAt: ts("created_at"),
});

export const revisions = sqliteTable("revisions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  deliverableId: integer("deliverable_id").notNull(),
  kind: text("kind", { enum: ["design", "text"] }).notNull(),
  title: text("title").notNull(),
  contentJson: text("content_json").notNull(), // scene JSON or {docType,title,body}
  versionNo: integer("version_no").notNull(),
  contentHash: text("content_hash").notNull(),
  status: text("status", {
    enum: ["draft", "submitted", "approved", "changes_requested"],
  })
    .notNull()
    .default("draft"),
  createdBy: text("created_by").notNull(),
  createdAt: ts("created_at"),
});

export const reviews = sqliteTable("reviews", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  revisionId: integer("revision_id").notNull(),
  workspaceId: integer("workspace_id").notNull(),
  token: text("token").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
  decision: text("decision", { enum: ["approved", "changes_requested"] }),
  decidedBy: text("decided_by"),
  decidedAt: integer("decided_at", { mode: "timestamp_ms" }),
  createdAt: ts("created_at"),
});

export const reviewComments = sqliteTable("review_comments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  revisionId: integer("revision_id").notNull(),
  authorName: text("author_name").notNull(),
  authorRole: text("author_role").notNull(),
  body: text("body").notNull(),
  createdAt: ts("created_at"),
});

export const renderJobs = sqliteTable("render_jobs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  revisionId: integer("revision_id").notNull(),
  preset: text("preset").notNull(),
  width: integer("width").notNull(),
  height: integer("height").notNull(),
  status: text("status", { enum: ["queued", "done", "failed"] })
    .notNull()
    .default("queued"),
  error: text("error"),
  blobKey: text("blob_key"),
  checksum: text("checksum"),
  createdAt: ts("created_at"),
  completedAt: integer("completed_at", { mode: "timestamp_ms" }),
});

export const exportRecords = sqliteTable("export_records", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  campaignId: integer("campaign_id").notNull(),
  manifestJson: text("manifest_json").notNull(),
  createdBy: text("created_by").notNull(),
  createdAt: ts("created_at"),
});
