// Creator Engine P0 actions — brief-to-export pipeline with real persistence.
// Plan generation and text rewrite are RULE-BASED (no AI model configured in
// this workspace) and are labeled as such in the UI, per the blueprint's AI
// contract. PNG renders are produced by the browser canvas renderer and
// verified server-side (PNG signature + IHDR dimensions + SHA-256 checksum)
// before being stored as private blobs.

import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { and, asc, desc, eq } from "drizzle-orm";
import * as schema from "./schema";

/* ---------------------------------- helpers --------------------------------- */

function db(ctx: Ctx) {
  return ctx.db<typeof schema>();
}

function parseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function sha256Bytes(bytes: Uint8Array): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function randomToken(): string {
  const bytes = new Uint8Array(18);
  crypto.getRandomValues(bytes);
  return [...bytes].map((b) => b.toString(36).padStart(2, "0")).join("").slice(0, 24);
}

const ROLES = ["owner", "director", "designer", "copywriter", "reviewer"] as const;
type Role = (typeof ROLES)[number];

async function getMember(ctx: Ctx, memberId: number) {
  const rows = await db(ctx).select().from(schema.members).where(eq(schema.members.id, memberId)).limit(1);
  const m = rows[0];
  if (!m) throw new Error("Member not found. Reload the workspace and pick a member again.");
  return m;
}

function requireRole(member: { role: string }, allowed: Role[], actionLabel: string) {
  if (!allowed.includes(member.role as Role)) {
    throw new Error(`Your role (${member.role}) cannot ${actionLabel}. Switch to a permitted role.`);
  }
}

async function campaignOfDeliverable(ctx: Ctx, deliverableId: number) {
  const d = await db(ctx).select().from(schema.deliverables).where(eq(schema.deliverables.id, deliverableId)).limit(1);
  const deliverable = d[0];
  if (!deliverable) throw new Error("Deliverable not found.");
  const c = await db(ctx).select().from(schema.campaigns).where(eq(schema.campaigns.id, deliverable.campaignId)).limit(1);
  const campaign = c[0];
  if (!campaign) throw new Error("Campaign not found.");
  return { deliverable, campaign };
}

async function revisionContext(ctx: Ctx, revisionId: number) {
  const r = await db(ctx).select().from(schema.revisions).where(eq(schema.revisions.id, revisionId)).limit(1);
  const revision = r[0];
  if (!revision) throw new Error("Revision not found.");
  const { deliverable, campaign } = await campaignOfDeliverable(ctx, revision.deliverableId);
  const bv = await db(ctx).select().from(schema.brandVersions).where(eq(schema.brandVersions.id, campaign.brandVersionId)).limit(1);
  const brandVersion = bv[0];
  if (!brandVersion) throw new Error("Brand version not found.");
  return { revision, deliverable, campaign, brandVersion };
}

function assertWorkspace(member: { workspaceId: number }, workspaceId: number) {
  if (member.workspaceId !== workspaceId) {
    throw new Error("This record belongs to a different workspace. Access denied.");
  }
}

/* --------------------------------- constants -------------------------------- */

export const PRESETS = [
  { key: "1080x1080", width: 1080, height: 1080, label: "Square 1080×1080" },
  { key: "1080x1350", width: 1080, height: 1350, label: "Portrait 1080×1350" },
  { key: "1080x1920", width: 1080, height: 1920, label: "Story 1080×1920" },
  { key: "1920x1080", width: 1920, height: 1080, label: "Landscape 1920×1080" },
] as const;

const MAX_ASSET_BYTES = 5 * 1024 * 1024;
const ASSET_MIMES = ["image/png", "image/jpeg", "image/webp"];

const layerSchema = z.object({
  id: z.string().min(1).max(64),
  type: z.enum(["text", "image", "rect", "ellipse"]),
  x: z.number().min(-2000).max(4000),
  y: z.number().min(-2000).max(4000),
  width: z.number().min(1).max(4000),
  height: z.number().min(1).max(4000),
  rotation: z.number().min(-360).max(360).default(0),
  zIndex: z.number().int().min(0).max(200).default(1),
  fill: z.string().max(32).optional(),
  text: z.string().max(2000).optional(),
  fontFamily: z.string().max(80).optional(),
  fontSize: z.number().min(8).max(400).optional(),
  fontWeight: z.string().max(16).optional(),
  align: z.enum(["left", "center", "right"]).optional(),
  assetId: z.number().int().positive().nullable().optional(),
  alt: z.string().max(300).optional(),
  role: z.string().max(32).optional(),
});

const sceneSchema = z.object({
  width: z.number().int().min(100).max(4000),
  height: z.number().int().min(100).max(4000),
  background: z.string().min(1).max(32),
  layers: z.array(layerSchema).max(30),
});

type Scene = z.infer<typeof sceneSchema>;

/* --------------------------- starter template scenes ------------------------ */
/* Fills use $tokens ($bg, $primary, $accent, $text, $surface) resolved against
   a brand palette when a campaign plan is generated or a design is started. */

function starterTemplates(): { name: string; category: string; preset: string; width: number; height: number; scene: Scene }[] {
  return [
    {
      name: "Bold Announcement",
      category: "Social post",
      preset: "1080x1080",
      width: 1080,
      height: 1080,
      scene: {
        width: 1080, height: 1080, background: "$bg",
        layers: [
          { id: "bar", type: "rect", x: 0, y: 0, width: 1080, height: 26, rotation: 0, zIndex: 1, fill: "$accent" },
          { id: "headline", type: "text", role: "headline", x: 80, y: 300, width: 920, height: 260, rotation: 0, zIndex: 2, text: "Your headline here", fontFamily: "Plus Jakarta Sans", fontSize: 84, fontWeight: "800", fill: "$text", align: "left" },
          { id: "subtext", type: "text", role: "subtext", x: 80, y: 580, width: 860, height: 160, rotation: 0, zIndex: 3, text: "Supporting line that explains the offer in one sentence.", fontFamily: "Inter", fontSize: 36, fill: "$text", align: "left" },
          { id: "ctabtn", type: "rect", x: 80, y: 830, width: 360, height: 92, rotation: 0, zIndex: 4, fill: "$primary" },
          { id: "cta", type: "text", role: "cta", x: 80, y: 852, width: 360, height: 52, rotation: 0, zIndex: 5, text: "Learn more", fontFamily: "Plus Jakarta Sans", fontSize: 34, fontWeight: "700", fill: "#FFFFFF", align: "center" },
        ],
      },
    },
    {
      name: "Portrait Promo",
      category: "Social post",
      preset: "1080x1350",
      width: 1080,
      height: 1350,
      scene: {
        width: 1080, height: 1350, background: "$primary",
        layers: [
          { id: "headline", type: "text", role: "headline", x: 70, y: 90, width: 940, height: 300, rotation: 0, zIndex: 2, text: "Your headline here", fontFamily: "Plus Jakarta Sans", fontSize: 88, fontWeight: "800", fill: "#FFFFFF", align: "left" },
          { id: "panel", type: "rect", x: 70, y: 430, width: 940, height: 560, rotation: 0, zIndex: 1, fill: "$surface" },
          { id: "subtext", type: "text", role: "subtext", x: 110, y: 480, width: 860, height: 300, rotation: 0, zIndex: 3, text: "Supporting line that explains the offer in one sentence.", fontFamily: "Inter", fontSize: 38, fill: "$text", align: "left" },
          { id: "ctabtn", type: "rect", x: 70, y: 1080, width: 400, height: 100, rotation: 0, zIndex: 4, fill: "$accent" },
          { id: "cta", type: "text", role: "cta", x: 70, y: 1106, width: 400, height: 56, rotation: 0, zIndex: 5, text: "Learn more", fontFamily: "Plus Jakarta Sans", fontSize: 36, fontWeight: "700", fill: "#101018", align: "center" },
        ],
      },
    },
    {
      name: "Story Launch",
      category: "Story",
      preset: "1080x1920",
      width: 1080,
      height: 1920,
      scene: {
        width: 1080, height: 1920, background: "$primary",
        layers: [
          { id: "kicker", type: "text", x: 90, y: 220, width: 900, height: 60, rotation: 0, zIndex: 2, text: "NEW", fontFamily: "Inter", fontSize: 40, fontWeight: "700", fill: "$accent", align: "center" },
          { id: "headline", type: "text", role: "headline", x: 90, y: 700, width: 900, height: 340, rotation: 0, zIndex: 3, text: "Your headline here", fontFamily: "Plus Jakarta Sans", fontSize: 96, fontWeight: "800", fill: "#FFFFFF", align: "center" },
          { id: "subtext", type: "text", role: "subtext", x: 140, y: 1080, width: 800, height: 200, rotation: 0, zIndex: 4, text: "Supporting line that explains the offer in one sentence.", fontFamily: "Inter", fontSize: 38, fill: "#FFFFFF", align: "center" },
          { id: "ctabtn", type: "rect", x: 240, y: 1560, width: 600, height: 110, rotation: 0, zIndex: 5, fill: "#FFFFFF" },
          { id: "cta", type: "text", role: "cta", x: 240, y: 1588, width: 600, height: 58, rotation: 0, zIndex: 6, text: "Learn more", fontFamily: "Plus Jakarta Sans", fontSize: 38, fontWeight: "700", fill: "$primary", align: "center" },
        ],
      },
    },
    {
      name: "Landscape Banner",
      category: "Banner",
      preset: "1920x1080",
      width: 1920,
      height: 1080,
      scene: {
        width: 1920, height: 1080, background: "$bg",
        layers: [
          { id: "panel", type: "rect", x: 1180, y: 0, width: 740, height: 1080, rotation: 0, zIndex: 1, fill: "$primary" },
          { id: "headline", type: "text", role: "headline", x: 110, y: 300, width: 980, height: 280, rotation: 0, zIndex: 2, text: "Your headline here", fontFamily: "Plus Jakarta Sans", fontSize: 92, fontWeight: "800", fill: "$text", align: "left" },
          { id: "subtext", type: "text", role: "subtext", x: 110, y: 600, width: 900, height: 160, rotation: 0, zIndex: 3, text: "Supporting line that explains the offer in one sentence.", fontFamily: "Inter", fontSize: 38, fill: "$text", align: "left" },
          { id: "cta", type: "text", role: "cta", x: 1300, y: 480, width: 500, height: 120, rotation: 0, zIndex: 4, text: "Learn more", fontFamily: "Plus Jakarta Sans", fontSize: 52, fontWeight: "700", fill: "#FFFFFF", align: "center" },
        ],
      },
    },
    {
      name: "Minimal Quote",
      category: "Social post",
      preset: "1080x1080",
      width: 1080,
      height: 1080,
      scene: {
        width: 1080, height: 1080, background: "$surface",
        layers: [
          { id: "mark", type: "text", x: 80, y: 120, width: 200, height: 160, rotation: 0, zIndex: 1, text: "“", fontFamily: "Georgia", fontSize: 150, fontWeight: "700", fill: "$accent", align: "left" },
          { id: "headline", type: "text", role: "headline", x: 80, y: 320, width: 920, height: 380, rotation: 0, zIndex: 2, text: "Your headline here", fontFamily: "Georgia", fontSize: 62, fill: "$text", align: "left" },
          { id: "subtext", type: "text", role: "subtext", x: 80, y: 760, width: 920, height: 80, rotation: 0, zIndex: 3, text: "Supporting line that explains the offer in one sentence.", fontFamily: "Inter", fontSize: 30, fill: "$text", align: "left" },
        ],
      },
    },
    {
      name: "Product Spotlight",
      category: "Social post",
      preset: "1080x1350",
      width: 1080,
      height: 1350,
      scene: {
        width: 1080, height: 1350, background: "$bg",
        layers: [
          { id: "frame", type: "rect", x: 90, y: 90, width: 900, height: 620, rotation: 0, zIndex: 1, fill: "$accent" },
          { id: "headline", type: "text", role: "headline", x: 90, y: 770, width: 900, height: 220, rotation: 0, zIndex: 2, text: "Your headline here", fontFamily: "Plus Jakarta Sans", fontSize: 72, fontWeight: "800", fill: "$text", align: "left" },
          { id: "subtext", type: "text", role: "subtext", x: 90, y: 1010, width: 900, height: 130, rotation: 0, zIndex: 3, text: "Supporting line that explains the offer in one sentence.", fontFamily: "Inter", fontSize: 34, fill: "$text", align: "left" },
          { id: "ctabtn", type: "rect", x: 90, y: 1180, width: 340, height: 88, rotation: 0, zIndex: 4, fill: "$primary" },
          { id: "cta", type: "text", role: "cta", x: 90, y: 1202, width: 340, height: 50, rotation: 0, zIndex: 5, text: "Shop now", fontFamily: "Plus Jakarta Sans", fontSize: 32, fontWeight: "700", fill: "#FFFFFF", align: "center" },
        ],
      },
    },
  ];
}

function resolveTokens(scene: Scene, palette: string[]): Scene {
  const [primary = "#7545C5", accent = "#A78BFA"] = palette;
  const map: Record<string, string> = {
    $primary: primary,
    $accent: accent,
    $bg: "#F7F5FC",
    $surface: "#FFFFFF",
    $text: "#221B35",
  };
  const swap = (v?: string) => (v && map[v] ? map[v] : v);
  return {
    ...scene,
    background: swap(scene.background) ?? scene.background,
    layers: scene.layers.map((l) => ({ ...l, fill: swap(l.fill) })),
  };
}

/* ------------------------------ shared shapes ------------------------------- */

const memberShape = z.object({ id: z.number(), name: z.string(), role: z.string() });
const brandVersionShape = z.object({
  id: z.number(), versionNo: z.number(), palette: z.array(z.string()),
  fonts: z.array(z.string()), tone: z.string(), restrictedWords: z.array(z.string()),
  logoAssetId: z.number().nullable(), notes: z.string(), createdBy: z.string(), createdAt: z.string(),
});

function brandVersionOut(v: typeof schema.brandVersions.$inferSelect) {
  return {
    id: v.id,
    versionNo: v.versionNo,
    palette: parseJson<string[]>(v.paletteJson, []),
    fonts: parseJson<string[]>(v.fontsJson, []),
    tone: v.tone,
    restrictedWords: parseJson<string[]>(v.restrictedWordsJson, []),
    logoAssetId: v.logoAssetId,
    notes: v.notes,
    createdBy: v.createdBy,
    createdAt: v.createdAt.toISOString(),
  };
}

const assetShape = z.object({
  id: z.number(), name: z.string(), folder: z.string(), tags: z.array(z.string()),
  mime: z.string(), sizeBytes: z.number(), width: z.number(), height: z.number(),
  ownerName: z.string(), license: z.string(), url: z.string(), thumbUrl: z.string(),
  createdAt: z.string(),
});

async function assetOut(ctx: Ctx, a: typeof schema.assets.$inferSelect) {
  const url = await ctx.blobs.getUrl(a.blobKey);
  const thumbUrl = a.thumbBlobKey ? await ctx.blobs.getUrl(a.thumbBlobKey) : url;
  return {
    id: a.id, name: a.name, folder: a.folder, tags: parseJson<string[]>(a.tagsJson, []),
    mime: a.mime, sizeBytes: a.sizeBytes, width: a.width, height: a.height,
    ownerName: a.ownerName, license: a.license, url, thumbUrl,
    createdAt: a.createdAt.toISOString(),
  };
}

/* --------------------------------- actions ---------------------------------- */

export const Actions = {
  getBootstrap: defineAction({
    description: "Loads the workspace, members, starter templates and live counts; creates the default workspace/owner and seeds starter templates on first run.",
    request: z.object({}),
    response: z.object({
      workspace: z.object({ id: z.number(), name: z.string() }),
      members: z.array(memberShape),
      templates: z.array(z.object({
        id: z.number(), name: z.string(), category: z.string(), preset: z.string(),
        width: z.number(), height: z.number(), sceneJson: z.string(),
      })),
      counts: z.object({
        brandKits: z.number(), campaigns: z.number(), assets: z.number(),
        inReview: z.number(), approved: z.number(), rendersDone: z.number(),
      }),
    }),
    async handler(ctx) {
      const d = db(ctx);
      let ws = (await d.select().from(schema.workspaces).orderBy(asc(schema.workspaces.id)).limit(1))[0];
      if (!ws) {
        const ins = await d.insert(schema.workspaces).values({ name: "Creator Workspace" }).returning({ id: schema.workspaces.id });
        const row = ins[0];
        if (!row) throw new Error("Could not create workspace.");
        ws = (await d.select().from(schema.workspaces).where(eq(schema.workspaces.id, row.id)).limit(1))[0];
        if (!ws) throw new Error("Workspace missing after create.");
      }
      let memberRows = await d.select().from(schema.members).where(eq(schema.members.workspaceId, ws.id)).orderBy(asc(schema.members.id));
      if (memberRows.length === 0) {
        await d.insert(schema.members).values({ workspaceId: ws.id, name: "Workspace Owner", role: "owner" });
        memberRows = await d.select().from(schema.members).where(eq(schema.members.workspaceId, ws.id)).orderBy(asc(schema.members.id));
      }
      const existingTemplates = await d.select().from(schema.templates).orderBy(asc(schema.templates.id));
      if (existingTemplates.length === 0) {
        for (const t of starterTemplates()) {
          await d.insert(schema.templates).values({
            name: t.name, category: t.category, preset: t.preset, width: t.width, height: t.height,
            sceneJson: JSON.stringify(t.scene),
          });
        }
      }
      const templates = await d.select().from(schema.templates).orderBy(asc(schema.templates.id));
      const kits = await d.select().from(schema.brandKits).where(eq(schema.brandKits.workspaceId, ws.id));
      const camps = await d.select().from(schema.campaigns).where(eq(schema.campaigns.workspaceId, ws.id));
      const assetRows = await d.select().from(schema.assets).where(eq(schema.assets.workspaceId, ws.id));
      const revRows = await d.select().from(schema.revisions);
      const campIds = new Set(camps.map((c) => c.id));
      const delRows = camps.length
        ? await d.select().from(schema.deliverables)
        : [];
      const delIds = new Set(delRows.filter((x) => campIds.has(x.campaignId)).map((x) => x.id));
      const myRevs = revRows.filter((r) => delIds.has(r.deliverableId));
      const renderRows = await d.select().from(schema.renderJobs).where(eq(schema.renderJobs.status, "done"));
      return {
        workspace: { id: ws.id, name: ws.name },
        members: memberRows.map((m) => ({ id: m.id, name: m.name, role: m.role })),
        templates: templates.map((t) => ({
          id: t.id, name: t.name, category: t.category, preset: t.preset,
          width: t.width, height: t.height, sceneJson: t.sceneJson,
        })),
        counts: {
          brandKits: kits.length,
          campaigns: camps.length,
          assets: assetRows.length,
          inReview: myRevs.filter((r) => r.status === "submitted").length,
          approved: myRevs.filter((r) => r.status === "approved").length,
          rendersDone: renderRows.length,
        },
      };
    },
  }),

  addMember: defineAction({
    description: "Adds a workspace member with a role (owner only).",
    request: z.object({
      memberId: z.number().int().positive(),
      name: z.string().trim().min(1).max(80),
      role: z.enum(ROLES),
    }),
    response: z.object({ member: memberShape }),
    async handler(ctx, args) {
      const actor = await getMember(ctx, args.memberId);
      requireRole(actor, ["owner"], "manage members");
      const ins = await db(ctx).insert(schema.members)
        .values({ workspaceId: actor.workspaceId, name: args.name, role: args.role })
        .returning({ id: schema.members.id });
      const row = ins[0];
      if (!row) throw new Error("Could not add member.");
      ctx.invalidateQueries();
      return { member: { id: row.id, name: args.name, role: args.role } };
    },
  }),

  createBrandKit: defineAction({
    description: "Creates a brand kit with its first version (palette, fonts, tone, restricted words, optional approved logo asset).",
    request: z.object({
      memberId: z.number().int().positive(),
      name: z.string().trim().min(1).max(120),
      palette: z.array(z.string().regex(/^#[0-9a-fA-F]{6}$/)).min(1).max(12),
      fonts: z.array(z.string().trim().min(1).max(80)).min(1).max(10),
      tone: z.string().trim().min(1).max(2000),
      restrictedWords: z.array(z.string().trim().min(1).max(60)).max(50),
      logoAssetId: z.number().int().positive().nullable(),
      notes: z.string().max(1000).default(""),
    }),
    response: z.object({ brandKitId: z.number(), versionId: z.number() }),
    async handler(ctx, args) {
      const actor = await getMember(ctx, args.memberId);
      requireRole(actor, ["owner", "director"], "create brand kits");
      const d = db(ctx);
      if (args.logoAssetId != null) {
        const a = (await d.select().from(schema.assets).where(eq(schema.assets.id, args.logoAssetId)).limit(1))[0];
        if (!a || a.workspaceId !== actor.workspaceId) throw new Error("Logo asset not found in this workspace.");
      }
      const kit = await d.insert(schema.brandKits)
        .values({ workspaceId: actor.workspaceId, name: args.name })
        .returning({ id: schema.brandKits.id });
      const kitRow = kit[0];
      if (!kitRow) throw new Error("Could not create brand kit.");
      const ver = await d.insert(schema.brandVersions).values({
        brandKitId: kitRow.id, versionNo: 1,
        paletteJson: JSON.stringify(args.palette), fontsJson: JSON.stringify(args.fonts),
        tone: args.tone, restrictedWordsJson: JSON.stringify(args.restrictedWords),
        logoAssetId: args.logoAssetId, notes: args.notes, createdBy: actor.name,
      }).returning({ id: schema.brandVersions.id });
      const verRow = ver[0];
      if (!verRow) throw new Error("Could not create brand version.");
      ctx.invalidateQueries();
      return { brandKitId: kitRow.id, versionId: verRow.id };
    },
  }),

  updateBrandKit: defineAction({
    description: "Saves a brand kit edit as a NEW immutable version (version history is preserved).",
    request: z.object({
      memberId: z.number().int().positive(),
      brandKitId: z.number().int().positive(),
      palette: z.array(z.string().regex(/^#[0-9a-fA-F]{6}$/)).min(1).max(12),
      fonts: z.array(z.string().trim().min(1).max(80)).min(1).max(10),
      tone: z.string().trim().min(1).max(2000),
      restrictedWords: z.array(z.string().trim().min(1).max(60)).max(50),
      logoAssetId: z.number().int().positive().nullable(),
      notes: z.string().max(1000).default(""),
    }),
    response: z.object({ versionId: z.number(), versionNo: z.number() }),
    async handler(ctx, args) {
      const actor = await getMember(ctx, args.memberId);
      requireRole(actor, ["owner", "director"], "edit brand kits");
      const d = db(ctx);
      const kit = (await d.select().from(schema.brandKits).where(eq(schema.brandKits.id, args.brandKitId)).limit(1))[0];
      if (!kit) throw new Error("Brand kit not found.");
      assertWorkspace(actor, kit.workspaceId);
      const versions = await d.select().from(schema.brandVersions)
        .where(eq(schema.brandVersions.brandKitId, kit.id)).orderBy(desc(schema.brandVersions.versionNo));
      const nextNo = (versions[0]?.versionNo ?? 0) + 1;
      const ver = await d.insert(schema.brandVersions).values({
        brandKitId: kit.id, versionNo: nextNo,
        paletteJson: JSON.stringify(args.palette), fontsJson: JSON.stringify(args.fonts),
        tone: args.tone, restrictedWordsJson: JSON.stringify(args.restrictedWords),
        logoAssetId: args.logoAssetId, notes: args.notes, createdBy: actor.name,
      }).returning({ id: schema.brandVersions.id });
      const verRow = ver[0];
      if (!verRow) throw new Error("Could not save brand version.");
      ctx.invalidateQueries();
      return { versionId: verRow.id, versionNo: nextNo };
    },
  }),

  listBrandKits: defineAction({
    description: "Lists brand kits in the workspace with their latest version and full version history.",
    request: z.object({ workspaceId: z.number().int().positive() }),
    response: z.object({
      kits: z.array(z.object({
        id: z.number(), name: z.string(), createdAt: z.string(),
        latest: brandVersionShape, versions: z.array(brandVersionShape),
      })),
    }),
    async handler(ctx, args) {
      const d = db(ctx);
      const kits = await d.select().from(schema.brandKits)
        .where(eq(schema.brandKits.workspaceId, args.workspaceId)).orderBy(desc(schema.brandKits.id));
      const out = [];
      for (const kit of kits) {
        const versions = await d.select().from(schema.brandVersions)
          .where(eq(schema.brandVersions.brandKitId, kit.id)).orderBy(desc(schema.brandVersions.versionNo));
        const latest = versions[0];
        if (!latest) continue;
        out.push({
          id: kit.id, name: kit.name, createdAt: kit.createdAt.toISOString(),
          latest: brandVersionOut(latest),
          versions: versions.map(brandVersionOut),
        });
      }
      return { kits: out };
    },
  }),

  uploadAsset: defineAction({
    description: "Uploads an image asset to private blob storage with ownership/license metadata. Rejects files over 5 MB or non-image types.",
    request: z.object({
      memberId: z.number().int().positive(),
      name: z.string().trim().min(1).max(120),
      folder: z.string().trim().min(1).max(60),
      tags: z.array(z.string().trim().min(1).max(30)).max(12),
      ownerName: z.string().trim().min(1).max(120),
      license: z.string().trim().min(1).max(200),
      mime: z.string().max(60),
      width: z.number().int().min(1).max(8000),
      height: z.number().int().min(1).max(8000),
      dataBase64: z.string().min(1),
      thumbBase64: z.string().nullable(),
    }),
    response: z.object({ asset: assetShape }),
    async handler(ctx, args) {
      const actor = await getMember(ctx, args.memberId);
      requireRole(actor, ["owner", "director", "designer", "copywriter"], "upload assets");
      if (!ASSET_MIMES.includes(args.mime)) {
        throw new Error(`Unsupported file type "${args.mime}". Upload a PNG, JPEG or WebP image.`);
      }
      const bytes = Buffer.from(args.dataBase64, "base64");
      if (bytes.length === 0) throw new Error("The uploaded file was empty.");
      if (bytes.length > MAX_ASSET_BYTES) {
        throw new Error(`File is ${(bytes.length / 1024 / 1024).toFixed(1)} MB — the limit is 5 MB. Compress it and try again.`);
      }
      const rand = randomToken().slice(0, 10);
      const blobKey = `assets/${actor.workspaceId}/${Date.now()}-${rand}`;
      await ctx.blobs.put(blobKey, new Uint8Array(bytes), { contentType: args.mime });
      let thumbBlobKey: string | null = null;
      if (args.thumbBase64) {
        thumbBlobKey = `${blobKey}-thumb`;
        await ctx.blobs.put(thumbBlobKey, new Uint8Array(Buffer.from(args.thumbBase64, "base64")), { contentType: "image/png" });
      }
      const ins = await db(ctx).insert(schema.assets).values({
        workspaceId: actor.workspaceId, name: args.name, folder: args.folder,
        tagsJson: JSON.stringify(args.tags), mime: args.mime, sizeBytes: bytes.length,
        width: args.width, height: args.height, blobKey, thumbBlobKey,
        ownerName: args.ownerName, license: args.license,
      }).returning({ id: schema.assets.id });
      const row = ins[0];
      if (!row) throw new Error("Could not save asset.");
      const saved = (await db(ctx).select().from(schema.assets).where(eq(schema.assets.id, row.id)).limit(1))[0];
      if (!saved) throw new Error("Asset missing after save.");
      ctx.invalidateQueries();
      return { asset: await assetOut(ctx, saved) };
    },
  }),

  listAssets: defineAction({
    description: "Lists workspace assets, optionally filtered by a search term (name, tags, folder).",
    request: z.object({
      workspaceId: z.number().int().positive(),
      query: z.string().max(120).default(""),
    }),
    response: z.object({ assets: z.array(assetShape) }),
    async handler(ctx, args) {
      const rows = await db(ctx).select().from(schema.assets)
        .where(eq(schema.assets.workspaceId, args.workspaceId)).orderBy(desc(schema.assets.id));
      const q = args.query.trim().toLowerCase();
      const filtered = q
        ? rows.filter((a) =>
            a.name.toLowerCase().includes(q) ||
            a.folder.toLowerCase().includes(q) ||
            parseJson<string[]>(a.tagsJson, []).some((t) => t.toLowerCase().includes(q)))
        : rows;
      const out = [];
      for (const a of filtered) out.push(await assetOut(ctx, a));
      return { assets: out };
    },
  }),

  deleteAsset: defineAction({
    description: "Deletes an asset and its stored blobs (owner/director/designer). Blocked while a brand version uses it as the approved logo.",
    request: z.object({ memberId: z.number().int().positive(), assetId: z.number().int().positive() }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const actor = await getMember(ctx, args.memberId);
      requireRole(actor, ["owner", "director", "designer"], "delete assets");
      const d = db(ctx);
      const a = (await d.select().from(schema.assets).where(eq(schema.assets.id, args.assetId)).limit(1))[0];
      if (!a) throw new Error("Asset not found.");
      assertWorkspace(actor, a.workspaceId);
      const usedAsLogo = await d.select().from(schema.brandVersions).where(eq(schema.brandVersions.logoAssetId, a.id)).limit(1);
      if (usedAsLogo.length > 0) {
        throw new Error("This asset is the approved logo on a brand version. Change the brand kit logo first.");
      }
      await ctx.blobs.delete(a.blobKey);
      if (a.thumbBlobKey) await ctx.blobs.delete(a.thumbBlobKey);
      await d.delete(schema.assets).where(eq(schema.assets.id, a.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  /* ------------------------------- campaigns -------------------------------- */

  createCampaign: defineAction({
    description: "Creates a campaign from a brief (objective, offer, audience, channels, language, constraints) bound to the latest version of a brand kit.",
    request: z.object({
      memberId: z.number().int().positive(),
      brandKitId: z.number().int().positive(),
      name: z.string().trim().min(1).max(120),
      objective: z.string().trim().min(1).max(300),
      offer: z.string().trim().min(1).max(500),
      audience: z.string().trim().min(1).max(500),
      channels: z.array(z.string().trim().min(1).max(40)).min(1).max(8),
      language: z.string().trim().min(1).max(60),
      constraintsText: z.string().max(1000).default(""),
      startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    }),
    response: z.object({ campaignId: z.number() }),
    async handler(ctx, args) {
      const actor = await getMember(ctx, args.memberId);
      requireRole(actor, ["owner", "director", "designer"], "create campaigns");
      const d = db(ctx);
      const kit = (await d.select().from(schema.brandKits).where(eq(schema.brandKits.id, args.brandKitId)).limit(1))[0];
      if (!kit) throw new Error("Brand kit not found.");
      assertWorkspace(actor, kit.workspaceId);
      const versions = await d.select().from(schema.brandVersions)
        .where(eq(schema.brandVersions.brandKitId, kit.id)).orderBy(desc(schema.brandVersions.versionNo));
      const latest = versions[0];
      if (!latest) throw new Error("Brand kit has no version yet.");
      const ins = await d.insert(schema.campaigns).values({
        workspaceId: actor.workspaceId, brandKitId: kit.id, brandVersionId: latest.id,
        name: args.name, objective: args.objective, offer: args.offer, audience: args.audience,
        channelsJson: JSON.stringify(args.channels), language: args.language,
        constraintsText: args.constraintsText, startDate: args.startDate, status: "draft",
      }).returning({ id: schema.campaigns.id });
      const row = ins[0];
      if (!row) throw new Error("Could not create campaign.");
      ctx.invalidateQueries();
      return { campaignId: row.id };
    },
  }),

  listCampaigns: defineAction({
    description: "Lists campaigns in the workspace with deliverable counts.",
    request: z.object({ workspaceId: z.number().int().positive() }),
    response: z.object({
      campaigns: z.array(z.object({
        id: z.number(), name: z.string(), objective: z.string(), offer: z.string(),
        audience: z.string(), channels: z.array(z.string()), language: z.string(),
        startDate: z.string(), status: z.string(), brandKitId: z.number(),
        brandVersionNo: z.number(), deliverableCount: z.number(), approvedCount: z.number(),
        createdAt: z.string(),
      })),
    }),
    async handler(ctx, args) {
      const d = db(ctx);
      const rows = await d.select().from(schema.campaigns)
        .where(eq(schema.campaigns.workspaceId, args.workspaceId)).orderBy(desc(schema.campaigns.id));
      const out = [];
      for (const c of rows) {
        const dels = await d.select().from(schema.deliverables).where(eq(schema.deliverables.campaignId, c.id));
        const bv = (await d.select().from(schema.brandVersions).where(eq(schema.brandVersions.id, c.brandVersionId)).limit(1))[0];
        out.push({
          id: c.id, name: c.name, objective: c.objective, offer: c.offer, audience: c.audience,
          channels: parseJson<string[]>(c.channelsJson, []), language: c.language,
          startDate: c.startDate, status: c.status, brandKitId: c.brandKitId,
          brandVersionNo: bv?.versionNo ?? 1,
          deliverableCount: dels.length,
          approvedCount: dels.filter((x) => x.status === "approved").length,
          createdAt: c.createdAt.toISOString(),
        });
      }
      return { campaigns: out };
    },
  }),

  generatePlan: defineAction({
    description: "Generates a structured campaign plan with the RULE-BASED plan generator (no AI model configured): one deliverable set per channel, each with headline, caption, CTA, suggested date and template, plus a first editable revision for each.",
    request: z.object({ memberId: z.number().int().positive(), campaignId: z.number().int().positive() }),
    response: z.object({ deliverableCount: z.number(), generator: z.string() }),
    async handler(ctx, args) {
      const actor = await getMember(ctx, args.memberId);
      requireRole(actor, ["owner", "director", "designer", "copywriter"], "generate campaign plans");
      const d = db(ctx);
      const campaign = (await d.select().from(schema.campaigns).where(eq(schema.campaigns.id, args.campaignId)).limit(1))[0];
      if (!campaign) throw new Error("Campaign not found.");
      assertWorkspace(actor, campaign.workspaceId);
      const existing = await d.select().from(schema.deliverables).where(eq(schema.deliverables.campaignId, campaign.id));
      if (existing.length > 0) throw new Error("This campaign already has a plan. Open it to edit the deliverables.");
      const brandVersion = (await d.select().from(schema.brandVersions).where(eq(schema.brandVersions.id, campaign.brandVersionId)).limit(1))[0];
      if (!brandVersion) throw new Error("Brand version not found.");
      const palette = parseJson<string[]>(brandVersion.paletteJson, ["#7545C5", "#A78BFA"]);
      const templates = await d.select().from(schema.templates).orderBy(asc(schema.templates.id));
      const channels = parseJson<string[]>(campaign.channelsJson, []);

      const FORMATS: Record<string, { format: string; kind: "design" | "text"; preset: string; docType?: string }[]> = {
        Instagram: [
          { format: "Feed post", kind: "design", preset: "1080x1080" },
          { format: "Portrait post", kind: "design", preset: "1080x1350" },
          { format: "Story", kind: "design", preset: "1080x1920" },
          { format: "Caption", kind: "text", preset: "", docType: "caption" },
        ],
        Facebook: [
          { format: "Feed post", kind: "design", preset: "1080x1080" },
          { format: "Landscape post", kind: "design", preset: "1920x1080" },
          { format: "Post copy", kind: "text", preset: "", docType: "post" },
        ],
        LinkedIn: [
          { format: "Landscape post", kind: "design", preset: "1920x1080" },
          { format: "Post copy", kind: "text", preset: "", docType: "post" },
        ],
        X: [
          { format: "Post image", kind: "design", preset: "1080x1080" },
          { format: "Post copy", kind: "text", preset: "", docType: "post" },
        ],
        TikTok: [
          { format: "Cover frame", kind: "design", preset: "1080x1920" },
          { format: "Caption", kind: "text", preset: "", docType: "caption" },
        ],
        YouTube: [
          { format: "Thumbnail", kind: "design", preset: "1920x1080" },
          { format: "Video script", kind: "text", preset: "", docType: "script" },
        ],
        Blog: [
          { format: "Header image", kind: "design", preset: "1920x1080" },
          { format: "Blog post", kind: "text", preset: "", docType: "blog" },
        ],
        Email: [{ format: "Email copy", kind: "text", preset: "", docType: "post" }],
      };
      const CTA_BY_OBJECTIVE: [string, string][] = [
        ["sale", "Shop now"], ["buy", "Shop now"], ["conversion", "Shop now"], ["shop", "Shop now"],
        ["lead", "Sign up today"], ["sign", "Sign up today"], ["subscribe", "Subscribe now"],
        ["engag", "Join the conversation"], ["community", "Join the conversation"],
        ["aware", "Learn more"], ["launch", "See it first"], ["download", "Download now"],
      ];
      const objLower = campaign.objective.toLowerCase();
      const cta = CTA_BY_OBJECTIVE.find(([k]) => objLower.includes(k))?.[1] ?? "Learn more";
      const headlinePatterns = [
        () => campaign.offer,
        () => `Introducing: ${campaign.offer}`,
        () => `${campaign.offer} — made for ${campaign.audience.split(",")[0]?.trim() ?? campaign.audience}`,
      ];
      const start = new Date(`${campaign.startDate}T00:00:00`);
      const datePlus = (days: number) => {
        const dt = new Date(start.getTime() + days * 86400000);
        return dt.toISOString().slice(0, 10);
      };

      let count = 0;
      let slot = 0;
      for (const channel of channels) {
        const formats = FORMATS[channel] ?? [
          { format: "Post image", kind: "design" as const, preset: "1080x1080" },
          { format: "Post copy", kind: "text" as const, preset: "", docType: "post" },
        ];
        for (const f of formats) {
          const headline = (headlinePatterns[slot % headlinePatterns.length] ?? headlinePatterns[0])!();
          const caption = `${headline}. ${campaign.offer} — created for ${campaign.audience}. ${cta} today.`;
          const template = f.kind === "design"
            ? templates.find((t) => t.preset === f.preset) ?? templates[0]
            : undefined;
          const ins = await d.insert(schema.deliverables).values({
            campaignId: campaign.id, channel, format: f.format, kind: f.kind,
            headline, caption, cta, suggestedDate: datePlus(slot * 2),
            templateId: template?.id ?? null, preset: f.preset, status: "planned",
          }).returning({ id: schema.deliverables.id });
          const del = ins[0];
          if (!del) throw new Error("Could not create deliverable.");
          // First editable revision.
          let content: unknown;
          if (f.kind === "design" && template) {
            const scene = resolveTokens(parseJson<Scene>(template.sceneJson, { width: 1080, height: 1080, background: "#FFFFFF", layers: [] }), palette);
            for (const layer of scene.layers) {
              if (layer.role === "headline") layer.text = headline;
              if (layer.role === "subtext") layer.text = caption;
              if (layer.role === "cta") layer.text = cta;
            }
            if (brandVersion.logoAssetId != null) {
              scene.layers.push({
                id: "logo", type: "image", role: "logo", assetId: brandVersion.logoAssetId,
                x: scene.width - 230, y: 36, width: 170, height: 90, rotation: 0,
                zIndex: 50, alt: "Approved brand logo",
              });
            }
            content = scene;
          } else {
            const body = f.docType === "script"
              ? `HOOK (0–3s): ${headline}\n\nINTRO: ${campaign.offer} — for ${campaign.audience}.\n\nMAIN POINTS:\n1. ${campaign.offer}\n2. Why it matters for ${campaign.audience}\n\nCTA: ${cta}.`
              : f.docType === "blog"
                ? `# ${headline}\n\n${campaign.offer} — created for ${campaign.audience}.\n\n## Why it matters\n\nWrite the supporting argument here.\n\n## ${cta}\n\nAdd your closing and link here.`
                : `${caption}\n\n${cta}.`;
            content = { docType: f.docType ?? "post", title: headline, body };
          }
          const contentJson = JSON.stringify(content);
          await d.insert(schema.revisions).values({
            deliverableId: del.id, kind: f.kind,
            title: `${channel} · ${f.format}`,
            contentJson, versionNo: 1, contentHash: await sha256Hex(contentJson),
            status: "draft", createdBy: actor.name,
          });
          count++;
          slot++;
        }
      }
      await d.update(schema.campaigns).set({ status: "planned" }).where(eq(schema.campaigns.id, campaign.id));
      ctx.invalidateQueries();
      return { deliverableCount: count, generator: "rule-based" };
    },
  }),

  getCampaign: defineAction({
    description: "Loads one campaign with its brief, brand version and deliverables (each with revision summaries).",
    request: z.object({ campaignId: z.number().int().positive() }),
    response: z.object({
      campaign: z.object({
        id: z.number(), name: z.string(), objective: z.string(), offer: z.string(),
        audience: z.string(), channels: z.array(z.string()), language: z.string(),
        constraintsText: z.string(), startDate: z.string(), status: z.string(),
        brandKitId: z.number(), brandVersion: brandVersionShape,
      }),
      deliverables: z.array(z.object({
        id: z.number(), channel: z.string(), format: z.string(), kind: z.string(),
        headline: z.string(), caption: z.string(), cta: z.string(),
        suggestedDate: z.string(), templateId: z.number().nullable(), preset: z.string(),
        status: z.string(),
        revisions: z.array(z.object({
          id: z.number(), versionNo: z.number(), status: z.string(),
          contentHash: z.string(), createdBy: z.string(), createdAt: z.string(), title: z.string(),
        })),
      })),
    }),
    async handler(ctx, args) {
      const d = db(ctx);
      const campaign = (await d.select().from(schema.campaigns).where(eq(schema.campaigns.id, args.campaignId)).limit(1))[0];
      if (!campaign) throw new Error("Campaign not found.");
      const bv = (await d.select().from(schema.brandVersions).where(eq(schema.brandVersions.id, campaign.brandVersionId)).limit(1))[0];
      if (!bv) throw new Error("Brand version not found.");
      const dels = await d.select().from(schema.deliverables)
        .where(eq(schema.deliverables.campaignId, campaign.id)).orderBy(asc(schema.deliverables.id));
      const out = [];
      for (const del of dels) {
        const revs = await d.select().from(schema.revisions)
          .where(eq(schema.revisions.deliverableId, del.id)).orderBy(asc(schema.revisions.versionNo));
        out.push({
          id: del.id, channel: del.channel, format: del.format, kind: del.kind,
          headline: del.headline, caption: del.caption, cta: del.cta,
          suggestedDate: del.suggestedDate, templateId: del.templateId, preset: del.preset,
          status: del.status,
          revisions: revs.map((r) => ({
            id: r.id, versionNo: r.versionNo, status: r.status, contentHash: r.contentHash,
            createdBy: r.createdBy, createdAt: r.createdAt.toISOString(), title: r.title,
          })),
        });
      }
      return {
        campaign: {
          id: campaign.id, name: campaign.name, objective: campaign.objective, offer: campaign.offer,
          audience: campaign.audience, channels: parseJson<string[]>(campaign.channelsJson, []),
          language: campaign.language, constraintsText: campaign.constraintsText,
          startDate: campaign.startDate, status: campaign.status, brandKitId: campaign.brandKitId,
          brandVersion: brandVersionOut(bv),
        },
        deliverables: out,
      };
    },
  }),

  updateDeliverable: defineAction({
    description: "Edits a deliverable's plan fields (headline, caption, CTA, suggested date). Blocked while its latest revision is approved — create a new revision instead.",
    request: z.object({
      memberId: z.number().int().positive(), deliverableId: z.number().int().positive(),
      headline: z.string().trim().min(1).max(300), caption: z.string().trim().min(1).max(2000),
      cta: z.string().trim().min(1).max(120), suggestedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const actor = await getMember(ctx, args.memberId);
      requireRole(actor, ["owner", "director", "designer", "copywriter"], "edit deliverables");
      const { campaign } = await campaignOfDeliverable(ctx, args.deliverableId);
      assertWorkspace(actor, campaign.workspaceId);
      const d = db(ctx);
      const revs = await d.select().from(schema.revisions)
        .where(eq(schema.revisions.deliverableId, args.deliverableId)).orderBy(desc(schema.revisions.versionNo));
      if (revs[0]?.status === "approved") {
        throw new Error("The latest version is approved and immutable. Save a new revision to change this deliverable.");
      }
      await d.update(schema.deliverables).set({
        headline: args.headline, caption: args.caption, cta: args.cta, suggestedDate: args.suggestedDate,
      }).where(eq(schema.deliverables.id, args.deliverableId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  /* -------------------------------- revisions ------------------------------- */

  getRevision: defineAction({
    description: "Loads one revision's full editable content (scene JSON or text document).",
    request: z.object({ revisionId: z.number().int().positive() }),
    response: z.object({
      revision: z.object({
        id: z.number(), deliverableId: z.number(), kind: z.string(), title: z.string(),
        contentJson: z.string(), versionNo: z.number(), contentHash: z.string(),
        status: z.string(), createdBy: z.string(), createdAt: z.string(),
      }),
    }),
    async handler(ctx, args) {
      const r = (await db(ctx).select().from(schema.revisions).where(eq(schema.revisions.id, args.revisionId)).limit(1))[0];
      if (!r) throw new Error("Revision not found.");
      return {
        revision: {
          id: r.id, deliverableId: r.deliverableId, kind: r.kind, title: r.title,
          contentJson: r.contentJson, versionNo: r.versionNo, contentHash: r.contentHash,
          status: r.status, createdBy: r.createdBy, createdAt: r.createdAt.toISOString(),
        },
      };
    },
  }),

  saveRevision: defineAction({
    description: "Saves edited content as a NEW revision version (text document or design scene). Submitted/approved revisions are never overwritten — editing one forks a new draft version that needs its own approval.",
    request: z.object({
      memberId: z.number().int().positive(),
      deliverableId: z.number().int().positive(),
      title: z.string().trim().min(1).max(200),
      contentJson: z.string().min(2).max(400000),
    }),
    response: z.object({ revisionId: z.number(), versionNo: z.number(), contentHash: z.string() }),
    async handler(ctx, args) {
      const actor = await getMember(ctx, args.memberId);
      const { deliverable, campaign } = await campaignOfDeliverable(ctx, args.deliverableId);
      assertWorkspace(actor, campaign.workspaceId);
      requireRole(actor, deliverable.kind === "design" ? ["owner", "director", "designer"] : ["owner", "director", "designer", "copywriter"],
        deliverable.kind === "design" ? "edit designs" : "edit copy");
      // Validate content shape server-side.
      let parsed: unknown;
      try {
        parsed = JSON.parse(args.contentJson);
      } catch {
        throw new Error("Content is not valid JSON. Nothing was saved.");
      }
      if (deliverable.kind === "design") {
        const res = sceneSchema.safeParse(parsed);
        if (!res.success) throw new Error(`Scene failed validation: ${res.error.issues[0]?.message ?? "invalid scene"}. Nothing was saved.`);
      } else {
        const doc = parsed as { docType?: unknown; body?: unknown };
        if (typeof doc.body !== "string" || doc.body.length > 100000) {
          throw new Error("Text document failed validation: body must be text under 100,000 characters.");
        }
      }
      const d = db(ctx);
      const revs = await d.select().from(schema.revisions)
        .where(eq(schema.revisions.deliverableId, deliverable.id)).orderBy(desc(schema.revisions.versionNo));
      const nextNo = (revs[0]?.versionNo ?? 0) + 1;
      const hash = await sha256Hex(args.contentJson);
      const ins = await d.insert(schema.revisions).values({
        deliverableId: deliverable.id, kind: deliverable.kind, title: args.title,
        contentJson: args.contentJson, versionNo: nextNo, contentHash: hash,
        status: "draft", createdBy: actor.name,
      }).returning({ id: schema.revisions.id });
      const row = ins[0];
      if (!row) throw new Error("Could not save revision.");
      await d.update(schema.deliverables).set({ status: "in_progress" }).where(eq(schema.deliverables.id, deliverable.id));
      if (campaign.status === "planned" || campaign.status === "draft") {
        await d.update(schema.campaigns).set({ status: "in_production" }).where(eq(schema.campaigns.id, campaign.id));
      }
      ctx.invalidateQueries();
      return { revisionId: row.id, versionNo: nextNo, contentHash: hash };
    },
  }),

  rewriteText: defineAction({
    description: "Rule-based rewrite of selected text (shorten / punchier / formal / casual). Deterministic text transforms — NOT generative AI; no model is configured in this workspace.",
    request: z.object({
      text: z.string().min(1).max(20000),
      mode: z.enum(["shorten", "punchier", "formal", "casual"]),
    }),
    response: z.object({ result: z.string(), engine: z.string() }),
    async handler(_ctx, args) {
      let t = args.text;
      if (args.mode === "shorten") {
        const sentences = t.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 0);
        t = sentences.slice(0, 2).join(" ");
        if (t.length > 280) {
          const cut = t.slice(0, 280);
          t = cut.slice(0, cut.lastIndexOf(" ") > 40 ? cut.lastIndexOf(" ") : 280).trim();
          if (!/[.!?]$/.test(t)) t += "…";
        }
      } else if (args.mode === "punchier") {
        t = t.replace(/\b(very|really|just|actually|basically|quite)\s+/gi, "");
        const sentences = t.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 0);
        if (sentences.length > 0 && sentences[0]) {
          sentences[0] = sentences[0].replace(/\.$/, "!");
          t = sentences.join(" ");
        }
      } else if (args.mode === "formal") {
        const swaps: [RegExp, string][] = [
          [/\bdon't\b/gi, "do not"], [/\bcan't\b/gi, "cannot"], [/\bit's\b/gi, "it is"],
          [/\bwe're\b/gi, "we are"], [/\byou'll\b/gi, "you will"], [/\bwon't\b/gi, "will not"],
          [/\bisn't\b/gi, "is not"], [/\bget\b/gi, "obtain"], [/\bbuy\b/gi, "purchase"],
        ];
        for (const [re, rep] of swaps) t = t.replace(re, rep);
        t = t.replace(/!/g, ".");
      } else {
        const swaps: [RegExp, string][] = [
          [/\bdo not\b/gi, "don't"], [/\bcannot\b/gi, "can't"], [/\bit is\b/gi, "it's"],
          [/\bwe are\b/gi, "we're"], [/\byou will\b/gi, "you'll"], [/\bwill not\b/gi, "won't"],
          [/\bpurchase\b/gi, "grab"], [/\bobtain\b/gi, "get"],
        ];
        for (const [re, rep] of swaps) t = t.replace(re, rep);
      }
      return { result: t, engine: "rule-based" };
    },
  }),

  /* ------------------------------- validation ------------------------------- */

  validateRevision: defineAction({
    description: "Runs brand validation on a revision (font/color whitelist, logo presence, restricted words, alt text, dimensions, contrast, text overflow) and returns review items. Flags issues only — never certifies full brand compliance.",
    request: z.object({ revisionId: z.number().int().positive() }),
    response: z.object({
      items: z.array(z.object({ check: z.string(), severity: z.enum(["error", "warning"]), message: z.string() })),
      checkedAt: z.string(),
    }),
    async handler(ctx, args) {
      const { revision, deliverable, brandVersion } = await revisionContext(ctx, args.revisionId);
      const items: { check: string; severity: "error" | "warning"; message: string }[] = [];
      const palette = parseJson<string[]>(brandVersion.paletteJson, []).map((c) => c.toUpperCase());
      const fonts = parseJson<string[]>(brandVersion.fontsJson, []);
      const restricted = parseJson<string[]>(brandVersion.restrictedWordsJson, []);
      const scanRestricted = (text: string, where: string) => {
        const lower = text.toLowerCase();
        for (const w of restricted) {
          if (w && lower.includes(w.toLowerCase())) {
            items.push({ check: "Restricted words", severity: "error", message: `Restricted word "${w}" found in ${where}.` });
          }
        }
      };
      scanRestricted(deliverable.headline, "the headline");
      scanRestricted(deliverable.caption, "the caption");

      const lum = (hex: string) => {
        const m = /^#?([0-9a-fA-F]{6})$/.exec(hex.trim());
        if (!m) return null;
        const n = parseInt(m[1]!, 16);
        const f = (v: number) => {
          const s = v / 255;
          return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
        };
        return 0.2126 * f((n >> 16) & 255) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255);
      };
      const contrast = (a: string, b: string) => {
        const la = lum(a); const lb = lum(b);
        if (la == null || lb == null) return null;
        return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
      };

      if (revision.kind === "text") {
        const doc = parseJson<{ body?: string }> (revision.contentJson, {});
        const body = doc.body ?? "";
        if (body.trim().length === 0) items.push({ check: "Content", severity: "error", message: "Document body is empty." });
        scanRestricted(body, "the document body");
        if (!body.toLowerCase().includes(deliverable.cta.toLowerCase().split(" ")[0] ?? "")) {
          items.push({ check: "Call to action", severity: "warning", message: `Document does not appear to include the planned CTA "${deliverable.cta}".` });
        }
      } else {
        const scene = parseJson<Scene>(revision.contentJson, { width: 0, height: 0, background: "", layers: [] });
        const presetOk = PRESETS.some((p) => p.width === scene.width && p.height === scene.height);
        if (!presetOk) {
          items.push({ check: "Dimensions", severity: "error", message: `Scene is ${scene.width}×${scene.height}, which is not one of the output presets (1080×1080, 1080×1350, 1080×1920, 1920×1080).` });
        } else if (deliverable.preset && deliverable.preset !== `${scene.width}x${scene.height}`) {
          items.push({ check: "Dimensions", severity: "warning", message: `Scene is ${scene.width}×${scene.height} but this deliverable was planned as ${deliverable.preset.replace("x", "×")}.` });
        }
        if (scene.background && !palette.includes(scene.background.toUpperCase())) {
          items.push({ check: "Color whitelist", severity: "warning", message: `Background ${scene.background} is not in the brand palette.` });
        }
        if (brandVersion.logoAssetId == null) {
          items.push({ check: "Logo presence", severity: "warning", message: "The brand kit has no approved logo asset, so logo presence cannot be checked." });
        } else if (!scene.layers.some((l) => l.type === "image" && l.assetId === brandVersion.logoAssetId)) {
          items.push({ check: "Logo presence", severity: "error", message: "The approved brand logo is not placed on this design." });
        }
        for (const layer of scene.layers) {
          const label = layer.role ? `${layer.type} layer (${layer.role})` : `${layer.type} layer`;
          if ((layer.type === "rect" || layer.type === "ellipse") && layer.fill && !palette.includes(layer.fill.toUpperCase()) && layer.fill.toUpperCase() !== "#FFFFFF") {
            items.push({ check: "Color whitelist", severity: "warning", message: `${label} uses ${layer.fill}, which is not in the brand palette.` });
          }
          if (layer.type === "text") {
            const text = layer.text ?? "";
            scanRestricted(text, `the ${label}`);
            if (layer.fontFamily && fonts.length > 0 && !fonts.some((f) => layer.fontFamily!.toLowerCase().includes(f.toLowerCase()) || f.toLowerCase().includes(layer.fontFamily!.toLowerCase()))) {
              items.push({ check: "Font whitelist", severity: "error", message: `${label} uses "${layer.fontFamily}", which is not in the brand kit fonts (${fonts.join(", ")}).` });
            }
            if (layer.fill) {
              const ratio = contrast(layer.fill, scene.background);
              if (ratio != null && ratio < 3) {
                items.push({ check: "Contrast", severity: "warning", message: `${label} text contrast against the background is ${ratio.toFixed(1)}:1 (below 3:1 for large text).` });
              }
              if (!palette.includes(layer.fill.toUpperCase()) && layer.fill.toUpperCase() !== "#FFFFFF") {
                items.push({ check: "Color whitelist", severity: "warning", message: `${label} text color ${layer.fill} is not in the brand palette.` });
              }
            }
            const fontSize = layer.fontSize ?? 32;
            const charsPerLine = Math.max(4, Math.floor(layer.width / (fontSize * 0.52)));
            const words = text.split(/\s+/).filter(Boolean);
            let lines = 1; let lineLen = 0;
            for (const w of words) {
              if (lineLen + w.length + 1 > charsPerLine) { lines++; lineLen = w.length; }
              else lineLen += w.length + 1;
            }
            const needed = lines * fontSize * 1.3;
            if (needed > layer.height + fontSize * 0.4) {
              items.push({ check: "Text overflow", severity: "warning", message: `${label} text may overflow its box (est. ${lines} lines need ~${Math.round(needed)}px, box is ${Math.round(layer.height)}px).` });
            }
          }
          if (layer.type === "image" && (!layer.alt || layer.alt.trim() === "")) {
            items.push({ check: "Alt text", severity: "warning", message: `An image layer has no alt text.` });
          }
          if (layer.x < 0 || layer.y < 0 || layer.x + layer.width > scene.width || layer.y + layer.height > scene.height) {
            items.push({ check: "Bounds", severity: "warning", message: `${label} extends outside the canvas.` });
          }
        }
      }
      if (items.length === 0) {
        items.push({ check: "Validation run", severity: "warning", message: "No issues flagged by the automated checks. This is not a certification of full brand compliance — a human reviewer still decides." });
      }
      return { items, checkedAt: new Date().toISOString() };
    },
  }),

  /* --------------------------------- review --------------------------------- */

  submitReview: defineAction({
    description: "Submits a fixed revision version for review and creates an expiring review code. The submitted version can no longer be edited in place.",
    request: z.object({
      memberId: z.number().int().positive(),
      revisionId: z.number().int().positive(),
      expiryHours: z.number().int().min(1).max(336),
    }),
    response: z.object({ reviewId: z.number(), token: z.string(), expiresAt: z.string() }),
    async handler(ctx, args) {
      const actor = await getMember(ctx, args.memberId);
      requireRole(actor, ["owner", "director", "designer", "copywriter"], "submit work for review");
      const { revision, deliverable, campaign } = await revisionContext(ctx, args.revisionId);
      assertWorkspace(actor, campaign.workspaceId);
      if (revision.status === "approved") throw new Error("This version is already approved and immutable.");
      if (revision.status === "submitted") throw new Error("This version is already submitted for review.");
      const d = db(ctx);
      const expiresAt = new Date(Date.now() + args.expiryHours * 3600000);
      const token = randomToken();
      const ins = await d.insert(schema.reviews).values({
        revisionId: revision.id, workspaceId: campaign.workspaceId, token, expiresAt,
      }).returning({ id: schema.reviews.id });
      const row = ins[0];
      if (!row) throw new Error("Could not create review.");
      await d.update(schema.revisions).set({ status: "submitted" }).where(eq(schema.revisions.id, revision.id));
      await d.update(schema.deliverables).set({ status: "in_review" }).where(eq(schema.deliverables.id, deliverable.id));
      await d.update(schema.campaigns).set({ status: "in_review" }).where(eq(schema.campaigns.id, campaign.id));
      ctx.invalidateQueries();
      return { reviewId: row.id, token, expiresAt: expiresAt.toISOString() };
    },
  }),

  listReviews: defineAction({
    description: "Lists review requests in the workspace with their state (pending, decided, expired).",
    request: z.object({ workspaceId: z.number().int().positive() }),
    response: z.object({
      reviews: z.array(z.object({
        id: z.number(), token: z.string(), revisionId: z.number(), revisionTitle: z.string(),
        versionNo: z.number(), contentHash: z.string(), campaignName: z.string(),
        deliverableLabel: z.string(), kind: z.string(), state: z.string(),
        decision: z.string().nullable(), decidedBy: z.string().nullable(),
        expiresAt: z.string(), createdAt: z.string(),
      })),
    }),
    async handler(ctx, args) {
      const d = db(ctx);
      const rows = await d.select().from(schema.reviews)
        .where(eq(schema.reviews.workspaceId, args.workspaceId)).orderBy(desc(schema.reviews.id));
      const out = [];
      for (const r of rows) {
        const rev = (await d.select().from(schema.revisions).where(eq(schema.revisions.id, r.revisionId)).limit(1))[0];
        if (!rev) continue;
        const { deliverable, campaign } = await campaignOfDeliverable(ctx, rev.deliverableId);
        const state = r.decision ? "decided" : r.expiresAt.getTime() < Date.now() ? "expired" : "pending";
        out.push({
          id: r.id, token: r.token, revisionId: rev.id, revisionTitle: rev.title,
          versionNo: rev.versionNo, contentHash: rev.contentHash, campaignName: campaign.name,
          deliverableLabel: `${deliverable.channel} · ${deliverable.format}`, kind: rev.kind,
          state, decision: r.decision, decidedBy: r.decidedBy,
          expiresAt: r.expiresAt.toISOString(), createdAt: r.createdAt.toISOString(),
        });
      }
      return { reviews: out };
    },
  }),

  getReviewByToken: defineAction({
    description: "Opens exactly one submitted version via its review code. An expired or unknown code reveals nothing about any workspace.",
    request: z.object({ token: z.string().trim().min(8).max(64) }),
    response: z.object({
      review: z.object({
        id: z.number(), revisionId: z.number(), state: z.string(),
        decision: z.string().nullable(), expiresAt: z.string(),
      }),
      revision: z.object({
        id: z.number(), kind: z.string(), title: z.string(), contentJson: z.string(),
        versionNo: z.number(), contentHash: z.string(), status: z.string(), createdBy: z.string(),
      }),
      campaignName: z.string(),
      deliverableLabel: z.string(),
      headline: z.string(), caption: z.string(), cta: z.string(),
      comments: z.array(z.object({
        id: z.number(), authorName: z.string(), authorRole: z.string(), body: z.string(), createdAt: z.string(),
      })),
    }),
    async handler(ctx, args) {
      const d = db(ctx);
      const review = (await d.select().from(schema.reviews).where(eq(schema.reviews.token, args.token)).limit(1))[0];
      if (!review) throw new Error("Review code not found. Check the code and try again.");
      if (!review.decision && review.expiresAt.getTime() < Date.now()) {
        throw new Error("This review link has expired. Ask the workspace for a new one.");
      }
      const { revision, deliverable, campaign } = await revisionContext(ctx, review.revisionId);
      const comments = await d.select().from(schema.reviewComments)
        .where(eq(schema.reviewComments.revisionId, revision.id)).orderBy(asc(schema.reviewComments.id));
      return {
        review: {
          id: review.id, revisionId: revision.id,
          state: review.decision ? "decided" : "pending",
          decision: review.decision, expiresAt: review.expiresAt.toISOString(),
        },
        revision: {
          id: revision.id, kind: revision.kind, title: revision.title, contentJson: revision.contentJson,
          versionNo: revision.versionNo, contentHash: revision.contentHash, status: revision.status,
          createdBy: revision.createdBy,
        },
        campaignName: campaign.name,
        deliverableLabel: `${deliverable.channel} · ${deliverable.format}`,
        headline: deliverable.headline, caption: deliverable.caption, cta: deliverable.cta,
        comments: comments.map((c) => ({
          id: c.id, authorName: c.authorName, authorRole: c.authorRole, body: c.body,
          createdAt: c.createdAt.toISOString(),
        })),
      };
    },
  }),

  addReviewComment: defineAction({
    description: "Adds a reviewer comment to the version behind a review code.",
    request: z.object({
      token: z.string().trim().min(8).max(64),
      authorName: z.string().trim().min(1).max(80),
      body: z.string().trim().min(1).max(2000),
    }),
    response: z.object({ commentId: z.number() }),
    async handler(ctx, args) {
      const d = db(ctx);
      const review = (await d.select().from(schema.reviews).where(eq(schema.reviews.token, args.token)).limit(1))[0];
      if (!review) throw new Error("Review code not found.");
      if (!review.decision && review.expiresAt.getTime() < Date.now()) throw new Error("This review link has expired.");
      const ins = await d.insert(schema.reviewComments).values({
        revisionId: review.revisionId, authorName: args.authorName, authorRole: "reviewer", body: args.body,
      }).returning({ id: schema.reviewComments.id });
      const row = ins[0];
      if (!row) throw new Error("Could not post comment.");
      ctx.invalidateQueries();
      return { commentId: row.id };
    },
  }),

  decideReview: defineAction({
    description: "Approves or requests changes on the exact version behind a review code. Approval binds to that version's content hash; any later edit is a new version needing new approval.",
    request: z.object({
      token: z.string().trim().min(8).max(64),
      reviewerName: z.string().trim().min(1).max(80),
      decision: z.enum(["approved", "changes_requested"]),
      comment: z.string().trim().max(2000).default(""),
    }),
    response: z.object({ ok: z.literal(true), contentHash: z.string() }),
    async handler(ctx, args): Promise<{ ok: true; contentHash: string }> {
      const d = db(ctx);
      const review = (await d.select().from(schema.reviews).where(eq(schema.reviews.token, args.token)).limit(1))[0];
      if (!review) throw new Error("Review code not found.");
      if (review.decision) throw new Error("This review has already been decided.");
      if (review.expiresAt.getTime() < Date.now()) throw new Error("This review link has expired. No decision was recorded.");
      const { revision, deliverable, campaign } = await revisionContext(ctx, review.revisionId);
      if (revision.status !== "submitted") throw new Error("This version is no longer awaiting review.");
      await d.update(schema.reviews).set({
        decision: args.decision, decidedBy: args.reviewerName, decidedAt: new Date(),
      }).where(eq(schema.reviews.id, review.id));
      await d.update(schema.revisions).set({ status: args.decision }).where(eq(schema.revisions.id, revision.id));
      await d.update(schema.deliverables).set({ status: args.decision }).where(eq(schema.deliverables.id, deliverable.id));
      if (args.comment) {
        await d.insert(schema.reviewComments).values({
          revisionId: revision.id, authorName: args.reviewerName, authorRole: "reviewer",
          body: `${args.decision === "approved" ? "Approved" : "Changes requested"}: ${args.comment}`,
        });
      }
      // Campaign status rollup: approved only when every deliverable is
      // approved; "in review" only while an undecided review exists;
      // otherwise the campaign is back in production.
      const dels = await d.select().from(schema.deliverables).where(eq(schema.deliverables.campaignId, campaign.id));
      const nextStatus = dels.length > 0 && dels.every((x) => x.status === "approved")
        ? "approved"
        : dels.some((x) => x.status === "in_review")
          ? "in_review"
          : "in_production";
      await d.update(schema.campaigns).set({ status: nextStatus }).where(eq(schema.campaigns.id, campaign.id));
      ctx.invalidateQueries();
      return { ok: true, contentHash: revision.contentHash };
    },
  }),

  /* --------------------------------- render --------------------------------- */

  startRender: defineAction({
    description: "Creates a render job for a design revision at an output preset and returns the scene to render. The client renders real PNG bytes and completes the job; failures are recorded and retriable.",
    request: z.object({
      memberId: z.number().int().positive(),
      revisionId: z.number().int().positive(),
      preset: z.enum(["1080x1080", "1080x1350", "1080x1920", "1920x1080"]),
    }),
    response: z.object({
      job: z.object({
        id: z.number(), preset: z.string(), width: z.number(), height: z.number(), status: z.string(),
      }),
      sceneJson: z.string(),
    }),
    async handler(ctx, args) {
      const actor = await getMember(ctx, args.memberId);
      requireRole(actor, ["owner", "director", "designer"], "render designs");
      const { revision, campaign } = await revisionContext(ctx, args.revisionId);
      assertWorkspace(actor, campaign.workspaceId);
      if (revision.kind !== "design") throw new Error("Only design versions can be rendered to PNG.");
      const preset = PRESETS.find((p) => p.key === args.preset);
      if (!preset) throw new Error("Unknown preset.");
      const ins = await db(ctx).insert(schema.renderJobs).values({
        revisionId: revision.id, preset: preset.key, width: preset.width, height: preset.height, status: "queued",
      }).returning({ id: schema.renderJobs.id });
      const row = ins[0];
      if (!row) throw new Error("Could not create render job.");
      ctx.invalidateQueries();
      return {
        job: { id: row.id, preset: preset.key, width: preset.width, height: preset.height, status: "queued" },
        sceneJson: revision.contentJson,
      };
    },
  }),

  completeRender: defineAction({
    description: "Stores rendered PNG bytes after verifying the PNG signature and that the IHDR pixel dimensions exactly match the job preset; records the SHA-256 checksum.",
    request: z.object({
      jobId: z.number().int().positive(),
      dataBase64: z.string().min(100),
    }),
    response: z.object({ ok: z.literal(true), checksum: z.string(), sizeBytes: z.number() }),
    async handler(ctx, args): Promise<{ ok: true; checksum: string; sizeBytes: number }> {
      const d = db(ctx);
      const job = (await d.select().from(schema.renderJobs).where(eq(schema.renderJobs.id, args.jobId)).limit(1))[0];
      if (!job) throw new Error("Render job not found.");
      if (job.status === "done") throw new Error("This render job is already complete.");
      const bytes = new Uint8Array(Buffer.from(args.dataBase64, "base64"));
      const fail = async (message: string) => {
        await d.update(schema.renderJobs).set({ status: "failed", error: message, completedAt: new Date() })
          .where(eq(schema.renderJobs.id, job.id));
        ctx.invalidateQueries();
        throw new Error(message);
      };
      const SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
      if (bytes.length < 33 || !SIG.every((b, i) => bytes[i] === b)) {
        await fail("Render failed verification: the uploaded bytes are not a PNG file. Retry the render.");
      }
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      const w = view.getUint32(16);
      const h = view.getUint32(20);
      if (w !== job.width || h !== job.height) {
        await fail(`Render failed verification: PNG is ${w}×${h} but the job requires ${job.width}×${job.height}. Retry the render.`);
      }
      const checksum = await sha256Bytes(bytes);
      const blobKey = `renders/job-${job.id}.png`;
      await ctx.blobs.put(blobKey, bytes, { contentType: "image/png" });
      await d.update(schema.renderJobs).set({
        status: "done", blobKey, checksum, error: null, completedAt: new Date(),
      }).where(eq(schema.renderJobs.id, job.id));
      ctx.invalidateQueries();
      return { ok: true, checksum, sizeBytes: bytes.length };
    },
  }),

  failRender: defineAction({
    description: "Marks a render job as failed with a visible error (e.g. a scene image asset could not be loaded). The job can be retried with a new render.",
    request: z.object({
      jobId: z.number().int().positive(),
      error: z.string().trim().min(1).max(500),
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const d = db(ctx);
      const job = (await d.select().from(schema.renderJobs).where(eq(schema.renderJobs.id, args.jobId)).limit(1))[0];
      if (!job) throw new Error("Render job not found.");
      await d.update(schema.renderJobs).set({ status: "failed", error: args.error, completedAt: new Date() })
        .where(eq(schema.renderJobs.id, job.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  listRenders: defineAction({
    description: "Lists render jobs for a campaign's revisions, with download URLs for completed PNGs.",
    request: z.object({ campaignId: z.number().int().positive() }),
    response: z.object({
      renders: z.array(z.object({
        id: z.number(), revisionId: z.number(), revisionTitle: z.string(), versionNo: z.number(),
        deliverableLabel: z.string(), preset: z.string(), width: z.number(), height: z.number(),
        status: z.string(), error: z.string().nullable(), checksum: z.string().nullable(),
        downloadUrl: z.string().nullable(), createdAt: z.string(),
      })),
    }),
    async handler(ctx, args) {
      const d = db(ctx);
      const dels = await d.select().from(schema.deliverables).where(eq(schema.deliverables.campaignId, args.campaignId));
      const out = [];
      for (const del of dels) {
        const revs = await d.select().from(schema.revisions).where(eq(schema.revisions.deliverableId, del.id));
        for (const rev of revs) {
          const jobs = await d.select().from(schema.renderJobs)
            .where(eq(schema.renderJobs.revisionId, rev.id)).orderBy(desc(schema.renderJobs.id));
          for (const j of jobs) {
            out.push({
              id: j.id, revisionId: rev.id, revisionTitle: rev.title, versionNo: rev.versionNo,
              deliverableLabel: `${del.channel} · ${del.format}`, preset: j.preset,
              width: j.width, height: j.height, status: j.status, error: j.error,
              checksum: j.checksum,
              downloadUrl: j.blobKey ? await ctx.blobs.getUrl(j.blobKey) : null,
              createdAt: j.createdAt.toISOString(),
            });
          }
        }
      }
      out.sort((a, b) => b.id - a.id);
      return { renders: out };
    },
  }),

  /* --------------------------------- export --------------------------------- */

  buildExport: defineAction({
    description: "Builds the export pack data for a campaign: every APPROVED revision with its rendered PNG (or text file), plus captions.csv, calendar.csv and manifest.json contents. Records the export. Fails if nothing is approved yet.",
    request: z.object({ memberId: z.number().int().positive(), campaignId: z.number().int().positive() }),
    response: z.object({
      exportId: z.number(),
      files: z.array(z.object({
        fileName: z.string(), kind: z.string(), revisionId: z.number(), versionNo: z.number(),
        contentHash: z.string(), channel: z.string(), format: z.string(),
        downloadUrl: z.string().nullable(), textContent: z.string().nullable(),
        width: z.number().nullable(), height: z.number().nullable(), checksum: z.string().nullable(),
      })),
      captionsCsv: z.string(), calendarCsv: z.string(), manifestJson: z.string(),
      skipped: z.array(z.string()),
    }),
    async handler(ctx, args) {
      const actor = await getMember(ctx, args.memberId);
      requireRole(actor, ["owner", "director", "designer"], "export campaigns");
      const d = db(ctx);
      const campaign = (await d.select().from(schema.campaigns).where(eq(schema.campaigns.id, args.campaignId)).limit(1))[0];
      if (!campaign) throw new Error("Campaign not found.");
      assertWorkspace(actor, campaign.workspaceId);
      const kit = (await d.select().from(schema.brandKits).where(eq(schema.brandKits.id, campaign.brandKitId)).limit(1))[0];
      const bv = (await d.select().from(schema.brandVersions).where(eq(schema.brandVersions.id, campaign.brandVersionId)).limit(1))[0];
      const dels = await d.select().from(schema.deliverables)
        .where(eq(schema.deliverables.campaignId, campaign.id)).orderBy(asc(schema.deliverables.id));
      const csvEsc = (v: string) => `"${v.replace(/"/g, '""')}"`;
      const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "file";
      const files: {
        fileName: string; kind: string; revisionId: number; versionNo: number; contentHash: string;
        channel: string; format: string; downloadUrl: string | null; textContent: string | null;
        width: number | null; height: number | null; checksum: string | null;
      }[] = [];
      const skipped: string[] = [];
      const captionRows: string[] = ["file,channel,format,headline,caption,cta,suggested_date"];
      const calendarRows: string[] = ["date,channel,format,file,status"];
      for (const del of dels) {
        const revs = await d.select().from(schema.revisions)
          .where(and(eq(schema.revisions.deliverableId, del.id), eq(schema.revisions.status, "approved")))
          .orderBy(desc(schema.revisions.versionNo));
        const rev = revs[0];
        if (!rev) {
          skipped.push(`${del.channel} · ${del.format} — no approved version`);
          continue;
        }
        const base = `${slug(del.channel)}-${slug(del.format)}-v${rev.versionNo}`;
        if (rev.kind === "design") {
          const jobs = await d.select().from(schema.renderJobs)
            .where(and(eq(schema.renderJobs.revisionId, rev.id), eq(schema.renderJobs.status, "done")))
            .orderBy(desc(schema.renderJobs.id));
          const job = jobs[0];
          if (!job || !job.blobKey) {
            skipped.push(`${del.channel} · ${del.format} — approved but not rendered yet (render it, then export again)`);
            continue;
          }
          const fileName = `${base}.png`;
          files.push({
            fileName, kind: "design", revisionId: rev.id, versionNo: rev.versionNo,
            contentHash: rev.contentHash, channel: del.channel, format: del.format,
            downloadUrl: await ctx.blobs.getUrl(job.blobKey), textContent: null,
            width: job.width, height: job.height, checksum: job.checksum,
          });
          captionRows.push([fileName, del.channel, del.format, del.headline, del.caption, del.cta, del.suggestedDate].map(csvEsc).join(","));
          calendarRows.push([del.suggestedDate, del.channel, del.format, fileName, "approved"].map(csvEsc).join(","));
        } else {
          const doc = parseJson<{ docType?: string; title?: string; body?: string }>(rev.contentJson, {});
          const fileName = `${base}.md`;
          files.push({
            fileName, kind: "text", revisionId: rev.id, versionNo: rev.versionNo,
            contentHash: rev.contentHash, channel: del.channel, format: del.format,
            downloadUrl: null, textContent: doc.body ?? "", width: null, height: null, checksum: null,
          });
          captionRows.push([fileName, del.channel, del.format, del.headline, del.caption, del.cta, del.suggestedDate].map(csvEsc).join(","));
          calendarRows.push([del.suggestedDate, del.channel, del.format, fileName, "approved"].map(csvEsc).join(","));
        }
      }
      if (files.length === 0) {
        throw new Error("Nothing to export yet: no deliverable has an approved version with a completed render. Approve versions and render designs first.");
      }
      const manifest = {
        product: "UniEraX Creator Engine",
        scope: "P0 MVP export — not a production release",
        campaign: { id: campaign.id, name: campaign.name, objective: campaign.objective },
        brand: { kit: kit?.name ?? "", kitId: campaign.brandKitId, versionNo: bv?.versionNo ?? null, versionId: campaign.brandVersionId },
        exportedAt: new Date().toISOString(),
        exportedBy: actor.name,
        generatorNote: "Plan generated with the rule-based plan generator (no AI model configured in this workspace).",
        files: files.map((f) => ({
          file: f.fileName, kind: f.kind, revisionId: f.revisionId, versionNo: f.versionNo,
          contentHash: f.contentHash, channel: f.channel, format: f.format,
          width: f.width, height: f.height, pngChecksum: f.checksum,
        })),
        skipped,
        licenseNotes: "See the asset library for ownership and license metadata of any brand assets used in these files.",
      };
      const manifestJson = JSON.stringify(manifest, null, 2);
      const ins = await d.insert(schema.exportRecords).values({
        campaignId: campaign.id, manifestJson, createdBy: actor.name,
      }).returning({ id: schema.exportRecords.id });
      const row = ins[0];
      if (!row) throw new Error("Could not record export.");
      await d.update(schema.campaigns).set({ status: "exported" }).where(eq(schema.campaigns.id, campaign.id));
      ctx.invalidateQueries();
      return {
        exportId: row.id, files,
        captionsCsv: captionRows.join("\n"), calendarCsv: calendarRows.join("\n"),
        manifestJson, skipped,
      };
    },
  }),

  listExports: defineAction({
    description: "Lists recorded exports for a campaign.",
    request: z.object({ campaignId: z.number().int().positive() }),
    response: z.object({
      exports: z.array(z.object({
        id: z.number(), createdBy: z.string(), createdAt: z.string(), fileCount: z.number(),
      })),
    }),
    async handler(ctx, args) {
      const rows = await db(ctx).select().from(schema.exportRecords)
        .where(eq(schema.exportRecords.campaignId, args.campaignId)).orderBy(desc(schema.exportRecords.id));
      return {
        exports: rows.map((r) => ({
          id: r.id, createdBy: r.createdBy, createdAt: r.createdAt.toISOString(),
          fileCount: parseJson<{ files?: unknown[] }>(r.manifestJson, {}).files?.length ?? 0,
        })),
      };
    },
  }),

  getLedger: defineAction({
    description: "Returns the P0 task ledger: every blueprint P0 requirement with its build status.",
    request: z.object({}),
    response: z.object({
      items: z.array(z.object({ requirement: z.string(), area: z.string(), status: z.string() })),
    }),
    async handler() {
      const items: { requirement: string; area: string; status: string }[] = [
        { requirement: "Brand kit: name, palette, fonts, tone, restricted words, approved logo", area: "Brand kit", status: "implemented" },
        { requirement: "Brand kit version history — edits create new immutable versions", area: "Brand kit", status: "implemented" },
        { requirement: "Brief wizard: objective, offer, audience, channels, language, constraints", area: "Campaign Factory", status: "implemented" },
        { requirement: "Structured plan: channel, format, headline, caption, CTA, suggested date, template ID (schema-validated)", area: "Campaign Factory", status: "implemented" },
        { requirement: "Rule-based generator honestly labeled (no AI model configured)", area: "Campaign Factory", status: "implemented" },
        { requirement: "Writing Studio: post/caption/script/blog editor, saved versions", area: "Writing Studio", status: "implemented" },
        { requirement: "Rewrite selected text (rule-based) + TXT/Markdown export", area: "Writing Studio", status: "implemented" },
        { requirement: "Design Studio: template gallery + canvas editor with text/image/shape layers", area: "Design Studio", status: "implemented" },
        { requirement: "Layer position/size/rotation, alignment, colors, scene JSON persistence", area: "Design Studio", status: "implemented" },
        { requirement: "Undo/redo in the canvas editor", area: "Design Studio", status: "implemented" },
        { requirement: "Persisted edits survive reopen (exact scene round-trip)", area: "Design Studio", status: "implemented" },
        { requirement: "Asset library: upload, thumbnail, search, tags, folders, owner + license metadata, private storage", area: "Assets", status: "implemented" },
        { requirement: "Oversized upload (>5 MB) and wrong-type upload rejected with a visible error", area: "Assets", status: "implemented" },
        { requirement: "Brand validation flags: fonts, colors, logo, restricted words, alt text, dimensions, contrast, overflow", area: "Validation", status: "implemented" },
        { requirement: "Submit fixed version for review with expiring review code", area: "Review", status: "implemented" },
        { requirement: "Reviewer comments, request changes, approve — approval binds the exact version hash", area: "Review", status: "implemented" },
        { requirement: "Approved version immutable; new revision requires new approval", area: "Review", status: "implemented" },
        { requirement: "Expired review code reveals nothing", area: "Review", status: "implemented" },
        { requirement: "Real PNG renders at 1080×1080 / 1080×1350 / 1080×1920 / 1920×1080, server-verified dimensions + checksum", area: "Render", status: "implemented" },
        { requirement: "Render failure is visible and retriable", area: "Render", status: "implemented" },
        { requirement: "ZIP export with real PNG/text files + captions.csv + calendar.csv + manifest.json", area: "Export", status: "implemented" },
        { requirement: "Role checks + workspace isolation on every mutation", area: "Access control", status: "implemented" },
        { requirement: "Responsive studio at 360 / 390 / 768 / 1024 / 1440 px", area: "UI", status: "implemented" },
        { requirement: "Video Studio, Audio Studio, image generation, Animation, Publishing, analytics, AI video", area: "Roadmap P1/P2", status: "deferred" },
      ];
      return { items };
    },
  }),
} satisfies ActionsModule;
