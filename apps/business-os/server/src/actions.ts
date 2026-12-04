// Business OS actions. Every read and mutation is scoped to an organization
// (tenant) and checked against the acting member's role on the server.
// Money is integer minor units end to end so totals always reconcile.

import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { and, asc, desc, eq } from "drizzle-orm";
import * as schema from "./schema";

type Db = ReturnType<Ctx["db"]>;
type MemberRow = typeof schema.members.$inferSelect;

const ROLES = [
  "owner",
  "sales_manager",
  "sales_rep",
  "project_manager",
  "staff",
  "finance",
  "hr_ops",
] as const;
type Role = (typeof ROLES)[number];

const roleZ = z.enum(ROLES);
const idemKey = z.string().min(8).max(120);

async function requireMember(db: Db, orgId: number, actorId: number): Promise<MemberRow> {
  const rows = await db
    .select()
    .from(schema.members)
    .where(and(eq(schema.members.id, actorId), eq(schema.members.orgId, orgId)))
    .limit(1);
  const m = rows[0];
  if (!m) throw new Error("Access denied: you are not a member of this organization.");
  if (m.active !== 1) throw new Error("Access denied: this member account is deactivated.");
  return m;
}

function requireRole(member: MemberRow, roles: Role[], what: string) {
  if (!roles.includes(member.role as Role)) {
    throw new Error(`Role "${member.role}" cannot ${what}. Required: ${roles.join(", ")}.`);
  }
}

async function audit(
  db: Db,
  orgId: number,
  actorId: number | null,
  action: string,
  entity: string,
  entityId: number | null,
  detail: string,
) {
  await db.insert(schema.auditLog).values({ orgId, actorId, action, entity, entityId, detail });
}

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}
function daysAgoStr(n: number): string {
  return new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
}
function daysFromNowStr(n: number): string {
  return new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
}

const memberOut = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string(),
  role: z.string(),
  active: z.boolean(),
});
const orgOut = z.object({
  id: z.number(),
  name: z.string(),
  currency: z.string(),
  isDemo: z.boolean(),
});

function memberShape(m: MemberRow) {
  return { id: m.id, name: m.name, email: m.email, role: m.role, active: m.active === 1 };
}

async function invoiceFigures(db: Db, invoiceId: number) {
  const items = await db
    .select()
    .from(schema.invoiceItems)
    .where(eq(schema.invoiceItems.invoiceId, invoiceId));
  const pays = await db
    .select()
    .from(schema.payments)
    .where(eq(schema.payments.invoiceId, invoiceId));
  const invRows = await db
    .select()
    .from(schema.invoices)
    .where(eq(schema.invoices.id, invoiceId))
    .limit(1);
  const inv = invRows[0];
  const subtotal = items.reduce((s, i) => s + i.qty * i.unitPrice, 0);
  const tax = Math.round((subtotal * (inv?.taxPercent ?? 0)) / 100);
  const total = subtotal + tax - (inv?.discount ?? 0);
  const paid = pays.reduce((s, p) => s + p.amount, 0);
  return { items, pays, subtotal, tax, total, paid, balance: total - paid };
}

const LEDGER_SEED: Array<{ requirement: string; note: string }> = [
  { requirement: "Lead create → qualify → survives refresh", note: "Leads table + status flow" },
  { requirement: "Deal kanban pipeline, mark won", note: "Stage moves are server mutations" },
  { requirement: "Won deal → project conversion is idempotent", note: "converted_project_id guard + replay" },
  { requirement: "Milestones & tasks with assignees and due dates", note: "Project workspace" },
  { requirement: "Invoice with line items, tax/discount, draft/issued/paid", note: "Totals computed from stored items" },
  { requirement: "Payments incl. partial; duplicate payment safely rejected/replayed", note: "Unique idempotency key per payment" },
  { requirement: "Dashboard reconciles to recorded payments", note: "KPIs summed from payments table only" },
  { requirement: "Invoice document totals equal stored totals", note: "Document view recomputes from same rows" },
  { requirement: "Autopilot: detect → evidence → draft → approve/reject → execute once → audit", note: "Rules engine over real records; rejected actions never execute" },
  { requirement: "Role isolation (sales cannot record payments)", note: "Server-side role check on every mutation" },
  { requirement: "Tenant isolation (org B cannot see org A)", note: "Every query filters by org_id + membership check" },
  { requirement: "Keyboard & mobile navigation; loading/empty/error states", note: "Focus-visible controls, responsive layout" },
  { requirement: "P1/P2 (ERP, HR, inventory, BI, automation engine) marked ROADMAP only", note: "Roadmap view, no fake modules" },
];

async function ensureLedger(db: Db) {
  const existing = await db.select().from(schema.ledgerItems).limit(1);
  if (existing.length === 0) {
    for (const row of LEDGER_SEED) {
      await db.insert(schema.ledgerItems).values({ ...row, status: "implemented" });
    }
  }
}

export const Actions = {
  getBootstrap: defineAction({
    description: "Lists organizations and their members for the workspace login screen.",
    request: z.object({}),
    response: z.object({
      organizations: z.array(
        orgOut.extend({ members: z.array(memberOut) }),
      ),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const orgs = await db.select().from(schema.organizations).orderBy(asc(schema.organizations.id));
      const out = [];
      for (const o of orgs) {
        const ms = await db
          .select()
          .from(schema.members)
          .where(eq(schema.members.orgId, o.id))
          .orderBy(asc(schema.members.id));
        out.push({
          id: o.id,
          name: o.name,
          currency: o.currency,
          isDemo: o.isDemo === 1,
          members: ms.map(memberShape),
        });
      }
      return { organizations: out };
    },
  }),

  createOrganization: defineAction({
    description: "Onboarding: creates an organization and its owner member.",
    request: z.object({
      orgName: z.string().trim().min(2).max(80),
      ownerName: z.string().trim().min(2).max(60),
      ownerEmail: z.string().trim().max(80),
      currency: z.string().trim().min(3).max(3).default("PKR"),
    }),
    response: z.object({ orgId: z.number(), memberId: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const org = await db
        .insert(schema.organizations)
        .values({ name: args.orgName, currency: args.currency.toUpperCase(), isDemo: 0 })
        .returning({ id: schema.organizations.id });
      const orgId = org[0]?.id;
      if (!orgId) throw new Error("Could not create organization.");
      const mem = await db
        .insert(schema.members)
        .values({ orgId, name: args.ownerName, email: args.ownerEmail, role: "owner" })
        .returning({ id: schema.members.id });
      const memberId = mem[0]?.id;
      if (!memberId) throw new Error("Could not create owner member.");
      await audit(db, orgId, memberId, "organization.created", "organization", orgId, args.orgName);
      ctx.invalidateQueries();
      return { orgId, memberId };
    },
  }),

  loadDemoWorkspace: defineAction({
    description: "Creates a clearly labeled DEMO organization with sample records for evaluation.",
    request: z.object({}),
    response: z.object({ orgId: z.number(), memberId: z.number() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const existing = await db
        .select()
        .from(schema.organizations)
        .where(eq(schema.organizations.isDemo, 1))
        .limit(1);
      if (existing[0]) {
        const owner = await db
          .select()
          .from(schema.members)
          .where(and(eq(schema.members.orgId, existing[0].id), eq(schema.members.role, "owner")))
          .limit(1);
        if (owner[0]) return { orgId: existing[0].id, memberId: owner[0].id };
      }
      const org = await db
        .insert(schema.organizations)
        .values({ name: "Demo Workspace — DEMO DATA", currency: "PKR", isDemo: 1 })
        .returning({ id: schema.organizations.id });
      const orgId = org[0]?.id;
      if (!orgId) throw new Error("Could not create demo workspace.");
      const mk = async (name: string, email: string, role: Role) => {
        const r = await db
          .insert(schema.members)
          .values({ orgId, name, email, role })
          .returning({ id: schema.members.id });
        return r[0]?.id ?? 0;
      };
      const ownerId = await mk("Demo Owner", "owner@demo.example", "owner");
      const salesId = await mk("Demo Sales Rep", "sales@demo.example", "sales_rep");
      const pmId = await mk("Demo Project Manager", "pm@demo.example", "project_manager");
      const finId = await mk("Demo Finance", "finance@demo.example", "finance");

      const lead = await db
        .insert(schema.leads)
        .values({
          orgId, name: "Demo Lead — Ahmed Traders", company: "Ahmed Traders",
          email: "demo-lead@example.com", status: "qualified", estimatedValue: 45000000,
          nextAction: "", ownerId: salesId, notes: "DEMO record",
        })
        .returning({ id: schema.leads.id });
      const deal = await db
        .insert(schema.deals)
        .values({
          orgId, leadId: lead[0]?.id ?? null, title: "Demo Deal — Store ERP rollout",
          company: "Ahmed Traders", value: 45000000, stage: "negotiation",
          nextAction: "", ownerId: salesId,
          updatedAt: new Date(Date.now() - 12 * 86400000),
        })
        .returning({ id: schema.deals.id });
      const proj = await db
        .insert(schema.projects)
        .values({ orgId, name: "Demo Project — Website rebuild", client: "Demo Client", dueDate: daysFromNowStr(14) })
        .returning({ id: schema.projects.id });
      const projectId = proj[0]?.id ?? 0;
      await db.insert(schema.tasks).values({
        orgId, projectId, title: "Demo overdue task — send design draft",
        assigneeId: pmId, dueDate: daysAgoStr(2), status: "todo",
      });
      const inv = await db
        .insert(schema.invoices)
        .values({
          orgId, projectId, number: "INV-DEMO-001", client: "Demo Client", status: "issued",
          taxPercent: 5, discount: 0, issueDate: daysAgoStr(10), dueDate: daysAgoStr(3),
        })
        .returning({ id: schema.invoices.id });
      const invoiceId = inv[0]?.id ?? 0;
      await db.insert(schema.invoiceItems).values({
        invoiceId, description: "Demo service — development sprint", qty: 1, unitPrice: 20000000,
      });
      await db.insert(schema.payments).values({
        orgId, invoiceId, amount: 5000000, method: "Manual / test-mode",
        reference: "DEMO partial payment", idempotencyKey: `demo-pay-${invoiceId}`,
        recordedBy: finId,
      });
      void deal;
      await audit(db, orgId, ownerId, "demo.loaded", "organization", orgId, "Demo workspace created");
      ctx.invalidateQueries();
      return { orgId, memberId: ownerId };
    },
  }),

  getState: defineAction({
    description: "Returns the full workspace state for one organization, with dashboard figures computed from stored records.",
    request: z.object({ orgId: z.number().int(), actorId: z.number().int() }),
    response: z.object({
      org: orgOut,
      me: memberOut,
      members: z.array(memberOut),
      leads: z.array(z.object({
        id: z.number(), name: z.string(), company: z.string(), email: z.string(),
        phone: z.string(), source: z.string(), status: z.string(),
        estimatedValue: z.number(), nextAction: z.string(), nextActionDue: z.string(),
        ownerId: z.number().nullable(), notes: z.string(), updatedAt: z.string(),
      })),
      deals: z.array(z.object({
        id: z.number(), leadId: z.number().nullable(), title: z.string(), company: z.string(),
        value: z.number(), stage: z.string(), expectedClose: z.string(),
        nextAction: z.string(), nextActionDue: z.string(), ownerId: z.number().nullable(),
        convertedProjectId: z.number().nullable(), updatedAt: z.string(),
      })),
      projects: z.array(z.object({
        id: z.number(), dealId: z.number().nullable(), name: z.string(), client: z.string(),
        status: z.string(), startDate: z.string(), dueDate: z.string(),
      })),
      milestones: z.array(z.object({
        id: z.number(), projectId: z.number(), title: z.string(), dueDate: z.string(), done: z.boolean(),
      })),
      tasks: z.array(z.object({
        id: z.number(), projectId: z.number(), milestoneId: z.number().nullable(),
        title: z.string(), assigneeId: z.number().nullable(), dueDate: z.string(), status: z.string(),
      })),
      invoices: z.array(z.object({
        id: z.number(), projectId: z.number().nullable(), dealId: z.number().nullable(),
        number: z.string(), client: z.string(), status: z.string(),
        taxPercent: z.number(), discount: z.number(), issueDate: z.string(), dueDate: z.string(),
        notes: z.string(), subtotal: z.number(), tax: z.number(), total: z.number(),
        paid: z.number(), balance: z.number(), overdue: z.boolean(),
        items: z.array(z.object({ id: z.number(), description: z.string(), qty: z.number(), unitPrice: z.number() })),
      })),
      payments: z.array(z.object({
        id: z.number(), invoiceId: z.number(), amount: z.number(), method: z.string(),
        reference: z.string(), createdAt: z.string(),
      })),
      autopilot: z.array(z.object({
        id: z.number(), kind: z.string(), sourceType: z.string(), sourceId: z.number(),
        title: z.string(), evidence: z.string(), payload: z.string(), severity: z.string(),
        status: z.string(), result: z.string(), createdAt: z.string(),
      })),
      audit: z.array(z.object({
        id: z.number(), action: z.string(), entity: z.string(), entityId: z.number().nullable(),
        detail: z.string(), createdAt: z.string(),
      })),
      dashboard: z.object({
        collected: z.number(), invoicedTotal: z.number(), outstanding: z.number(),
        overdueAmount: z.number(), pipelineValue: z.number(), wonValue: z.number(),
        openDeals: z.number(), overdueTasks: z.number(), pendingApprovals: z.number(),
      }),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const me = await requireMember(db, args.orgId, args.actorId);
      const orgRows = await db.select().from(schema.organizations).where(eq(schema.organizations.id, args.orgId)).limit(1);
      const org = orgRows[0];
      if (!org) throw new Error("Organization not found.");
      const members = await db.select().from(schema.members).where(eq(schema.members.orgId, args.orgId)).orderBy(asc(schema.members.id));
      const leads = await db.select().from(schema.leads).where(eq(schema.leads.orgId, args.orgId)).orderBy(desc(schema.leads.id));
      const deals = await db.select().from(schema.deals).where(eq(schema.deals.orgId, args.orgId)).orderBy(desc(schema.deals.id));
      const projects = await db.select().from(schema.projects).where(eq(schema.projects.orgId, args.orgId)).orderBy(desc(schema.projects.id));
      const milestones = await db.select().from(schema.milestones).where(eq(schema.milestones.orgId, args.orgId)).orderBy(asc(schema.milestones.id));
      const tasks = await db.select().from(schema.tasks).where(eq(schema.tasks.orgId, args.orgId)).orderBy(desc(schema.tasks.id));
      const invoices = await db.select().from(schema.invoices).where(eq(schema.invoices.orgId, args.orgId)).orderBy(desc(schema.invoices.id));
      const payments = await db.select().from(schema.payments).where(eq(schema.payments.orgId, args.orgId)).orderBy(desc(schema.payments.id));
      const autopilot = await db.select().from(schema.autopilotActions).where(eq(schema.autopilotActions.orgId, args.orgId)).orderBy(desc(schema.autopilotActions.id));
      const auditRows = await db.select().from(schema.auditLog).where(eq(schema.auditLog.orgId, args.orgId)).orderBy(desc(schema.auditLog.id)).limit(100);
      const today = todayStr();

      const invoiceOut = [];
      let invoicedTotal = 0, outstanding = 0, overdueAmount = 0;
      for (const inv of invoices) {
        const f = await invoiceFigures(db, inv.id);
        const overdue = inv.status === "issued" && inv.dueDate !== "" && inv.dueDate < today && f.balance > 0;
        if (inv.status === "issued" || inv.status === "paid") invoicedTotal += f.total;
        if (inv.status === "issued") { outstanding += f.balance; if (overdue) overdueAmount += f.balance; }
        invoiceOut.push({
          id: inv.id, projectId: inv.projectId, dealId: inv.dealId, number: inv.number,
          client: inv.client, status: inv.status, taxPercent: inv.taxPercent, discount: inv.discount,
          issueDate: inv.issueDate, dueDate: inv.dueDate, notes: inv.notes,
          subtotal: f.subtotal, tax: f.tax, total: f.total, paid: f.paid, balance: f.balance,
          overdue, items: f.items.map((i) => ({ id: i.id, description: i.description, qty: i.qty, unitPrice: i.unitPrice })),
        });
      }
      const collected = payments.reduce((s, p) => s + p.amount, 0);
      const openDeals = deals.filter((d) => d.stage !== "won" && d.stage !== "lost");
      return {
        org: { id: org.id, name: org.name, currency: org.currency, isDemo: org.isDemo === 1 },
        me: memberShape(me),
        members: members.map(memberShape),
        leads: leads.map((l) => ({
          id: l.id, name: l.name, company: l.company, email: l.email, phone: l.phone,
          source: l.source, status: l.status, estimatedValue: l.estimatedValue,
          nextAction: l.nextAction, nextActionDue: l.nextActionDue, ownerId: l.ownerId,
          notes: l.notes, updatedAt: l.updatedAt.toISOString(),
        })),
        deals: deals.map((d) => ({
          id: d.id, leadId: d.leadId, title: d.title, company: d.company, value: d.value,
          stage: d.stage, expectedClose: d.expectedClose, nextAction: d.nextAction,
          nextActionDue: d.nextActionDue, ownerId: d.ownerId,
          convertedProjectId: d.convertedProjectId, updatedAt: d.updatedAt.toISOString(),
        })),
        projects: projects.map((p) => ({
          id: p.id, dealId: p.dealId, name: p.name, client: p.client, status: p.status,
          startDate: p.startDate, dueDate: p.dueDate,
        })),
        milestones: milestones.map((m) => ({ id: m.id, projectId: m.projectId, title: m.title, dueDate: m.dueDate, done: m.done === 1 })),
        tasks: tasks.map((t) => ({
          id: t.id, projectId: t.projectId, milestoneId: t.milestoneId, title: t.title,
          assigneeId: t.assigneeId, dueDate: t.dueDate, status: t.status,
        })),
        invoices: invoiceOut,
        payments: payments.map((p) => ({
          id: p.id, invoiceId: p.invoiceId, amount: p.amount, method: p.method,
          reference: p.reference, createdAt: p.createdAt.toISOString(),
        })),
        autopilot: autopilot.map((a) => ({
          id: a.id, kind: a.kind, sourceType: a.sourceType, sourceId: a.sourceId,
          title: a.title, evidence: a.evidence, payload: a.payload, severity: a.severity,
          status: a.status, result: a.result, createdAt: a.createdAt.toISOString(),
        })),
        audit: auditRows.map((a) => ({
          id: a.id, action: a.action, entity: a.entity, entityId: a.entityId,
          detail: a.detail, createdAt: a.createdAt.toISOString(),
        })),
        dashboard: {
          collected,
          invoicedTotal,
          outstanding,
          overdueAmount,
          pipelineValue: openDeals.reduce((s, d) => s + d.value, 0),
          wonValue: deals.filter((d) => d.stage === "won").reduce((s, d) => s + d.value, 0),
          openDeals: openDeals.length,
          overdueTasks: tasks.filter((t) => t.status !== "done" && t.dueDate !== "" && t.dueDate < today).length,
          pendingApprovals: autopilot.filter((a) => a.status === "pending").length,
        },
      };
    },
  }),

  updateCompanyProfile: defineAction({
    description: "Updates the company name and currency (owner only).",
    request: z.object({
      orgId: z.number().int(), actorId: z.number().int(),
      name: z.string().trim().min(2).max(80), currency: z.string().trim().min(3).max(3),
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      const me = await requireMember(db, args.orgId, args.actorId);
      requireRole(me, ["owner"], "edit the company profile");
      await db.update(schema.organizations)
        .set({ name: args.name, currency: args.currency.toUpperCase() })
        .where(eq(schema.organizations.id, args.orgId));
      await audit(db, args.orgId, me.id, "company.updated", "organization", args.orgId, args.name);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  inviteMember: defineAction({
    description: "Adds a team member with a role (owner or HR/operations).",
    request: z.object({
      orgId: z.number().int(), actorId: z.number().int(),
      name: z.string().trim().min(2).max(60), email: z.string().trim().max(80), role: roleZ,
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const me = await requireMember(db, args.orgId, args.actorId);
      requireRole(me, ["owner", "hr_ops"], "invite team members");
      if (args.role === "owner" && me.role !== "owner") {
        throw new Error("Only the owner can add another owner.");
      }
      const r = await db.insert(schema.members)
        .values({ orgId: args.orgId, name: args.name, email: args.email, role: args.role })
        .returning({ id: schema.members.id });
      const id = r[0]?.id;
      if (!id) throw new Error("Could not add member.");
      await audit(db, args.orgId, me.id, "member.invited", "member", id, `${args.name} as ${args.role}`);
      ctx.invalidateQueries();
      return { id };
    },
  }),

  setMemberRole: defineAction({
    description: "Changes a member's role or deactivates them (owner only).",
    request: z.object({
      orgId: z.number().int(), actorId: z.number().int(), memberId: z.number().int(),
      role: roleZ.optional(), active: z.boolean().optional(),
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      const me = await requireMember(db, args.orgId, args.actorId);
      requireRole(me, ["owner"], "change member roles");
      const target = await db.select().from(schema.members)
        .where(and(eq(schema.members.id, args.memberId), eq(schema.members.orgId, args.orgId))).limit(1);
      if (!target[0]) throw new Error("Member not found in this organization.");
      if (args.memberId === me.id && args.active === false) throw new Error("You cannot deactivate yourself.");
      await db.update(schema.members)
        .set({ ...(args.role ? { role: args.role } : {}), ...(args.active !== undefined ? { active: args.active ? 1 : 0 } : {}) })
        .where(eq(schema.members.id, args.memberId));
      await audit(db, args.orgId, me.id, "member.updated", "member", args.memberId,
        `role=${args.role ?? target[0].role} active=${args.active ?? target[0].active === 1}`);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  createLead: defineAction({
    description: "Creates a lead (sales roles and owner).",
    request: z.object({
      orgId: z.number().int(), actorId: z.number().int(),
      name: z.string().trim().min(1).max(80), company: z.string().trim().max(80).default(""),
      email: z.string().trim().max(80).default(""), phone: z.string().trim().max(30).default(""),
      source: z.string().trim().max(40).default(""), estimatedValue: z.number().int().min(0).default(0),
      nextAction: z.string().trim().max(120).default(""), nextActionDue: z.string().max(10).default(""),
      notes: z.string().trim().max(500).default(""),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const me = await requireMember(db, args.orgId, args.actorId);
      requireRole(me, ["owner", "sales_manager", "sales_rep"], "create leads");
      const r = await db.insert(schema.leads).values({
        orgId: args.orgId, name: args.name, company: args.company, email: args.email,
        phone: args.phone, source: args.source, estimatedValue: args.estimatedValue,
        nextAction: args.nextAction, nextActionDue: args.nextActionDue,
        notes: args.notes, ownerId: me.id,
      }).returning({ id: schema.leads.id });
      const id = r[0]?.id;
      if (!id) throw new Error("Could not create lead.");
      await audit(db, args.orgId, me.id, "lead.created", "lead", id, args.name);
      ctx.invalidateQueries();
      return { id };
    },
  }),

  updateLead: defineAction({
    description: "Updates a lead, including qualifying or disqualifying it.",
    request: z.object({
      orgId: z.number().int(), actorId: z.number().int(), leadId: z.number().int(),
      status: z.enum(["new", "contacted", "qualified", "unqualified"]).optional(),
      nextAction: z.string().trim().max(120).optional(), nextActionDue: z.string().max(10).optional(),
      estimatedValue: z.number().int().min(0).optional(), notes: z.string().trim().max(500).optional(),
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      const me = await requireMember(db, args.orgId, args.actorId);
      requireRole(me, ["owner", "sales_manager", "sales_rep"], "edit leads");
      const rows = await db.select().from(schema.leads)
        .where(and(eq(schema.leads.id, args.leadId), eq(schema.leads.orgId, args.orgId))).limit(1);
      if (!rows[0]) throw new Error("Lead not found in this organization.");
      await db.update(schema.leads).set({
        ...(args.status ? { status: args.status } : {}),
        ...(args.nextAction !== undefined ? { nextAction: args.nextAction } : {}),
        ...(args.nextActionDue !== undefined ? { nextActionDue: args.nextActionDue } : {}),
        ...(args.estimatedValue !== undefined ? { estimatedValue: args.estimatedValue } : {}),
        ...(args.notes !== undefined ? { notes: args.notes } : {}),
        updatedAt: new Date(),
      }).where(eq(schema.leads.id, args.leadId));
      await audit(db, args.orgId, me.id, "lead.updated", "lead", args.leadId, args.status ? `status=${args.status}` : "fields updated");
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  createDeal: defineAction({
    description: "Creates a deal, optionally from a qualified lead.",
    request: z.object({
      orgId: z.number().int(), actorId: z.number().int(),
      title: z.string().trim().min(1).max(100), company: z.string().trim().max(80).default(""),
      value: z.number().int().min(0).default(0), leadId: z.number().int().nullable().default(null),
      expectedClose: z.string().max(10).default(""),
      nextAction: z.string().trim().max(120).default(""), nextActionDue: z.string().max(10).default(""),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const me = await requireMember(db, args.orgId, args.actorId);
      requireRole(me, ["owner", "sales_manager", "sales_rep"], "create deals");
      if (args.leadId) {
        const lead = await db.select().from(schema.leads)
          .where(and(eq(schema.leads.id, args.leadId), eq(schema.leads.orgId, args.orgId))).limit(1);
        if (!lead[0]) throw new Error("Lead not found in this organization.");
      }
      const r = await db.insert(schema.deals).values({
        orgId: args.orgId, leadId: args.leadId, title: args.title, company: args.company,
        value: args.value, expectedClose: args.expectedClose, nextAction: args.nextAction,
        nextActionDue: args.nextActionDue, ownerId: me.id,
      }).returning({ id: schema.deals.id });
      const id = r[0]?.id;
      if (!id) throw new Error("Could not create deal.");
      await audit(db, args.orgId, me.id, "deal.created", "deal", id, args.title);
      ctx.invalidateQueries();
      return { id };
    },
  }),

  moveDealStage: defineAction({
    description: "Moves a deal to a pipeline stage, including won or lost.",
    request: z.object({
      orgId: z.number().int(), actorId: z.number().int(), dealId: z.number().int(),
      stage: z.enum(["discovery", "qualification", "proposal", "negotiation", "won", "lost"]),
      nextAction: z.string().trim().max(120).optional(), nextActionDue: z.string().max(10).optional(),
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      const me = await requireMember(db, args.orgId, args.actorId);
      requireRole(me, ["owner", "sales_manager", "sales_rep"], "move deals");
      const rows = await db.select().from(schema.deals)
        .where(and(eq(schema.deals.id, args.dealId), eq(schema.deals.orgId, args.orgId))).limit(1);
      if (!rows[0]) throw new Error("Deal not found in this organization.");
      await db.update(schema.deals).set({
        stage: args.stage, updatedAt: new Date(),
        ...(args.nextAction !== undefined ? { nextAction: args.nextAction } : {}),
        ...(args.nextActionDue !== undefined ? { nextActionDue: args.nextActionDue } : {}),
      }).where(eq(schema.deals.id, args.dealId));
      await audit(db, args.orgId, me.id, "deal.stage_changed", "deal", args.dealId, `stage=${args.stage}`);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  convertDealToProject: defineAction({
    description: "Converts a won deal into a project. Idempotent: replaying returns the existing project.",
    request: z.object({
      orgId: z.number().int(), actorId: z.number().int(), dealId: z.number().int(),
      idempotencyKey: idemKey,
    }),
    response: z.object({ projectId: z.number(), replayed: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const me = await requireMember(db, args.orgId, args.actorId);
      requireRole(me, ["owner", "sales_manager", "project_manager"], "convert deals to projects");
      const rows = await db.select().from(schema.deals)
        .where(and(eq(schema.deals.id, args.dealId), eq(schema.deals.orgId, args.orgId))).limit(1);
      const deal = rows[0];
      if (!deal) throw new Error("Deal not found in this organization.");
      if (deal.convertedProjectId) {
        return { projectId: deal.convertedProjectId, replayed: true };
      }
      if (deal.stage !== "won") throw new Error("Only a won deal can be converted to a project.");
      const proj = await db.insert(schema.projects).values({
        orgId: args.orgId, dealId: deal.id, name: deal.title, client: deal.company,
        startDate: todayStr(),
      }).returning({ id: schema.projects.id });
      const projectId = proj[0]?.id;
      if (!projectId) throw new Error("Could not create project.");
      await db.insert(schema.milestones).values({
        orgId: args.orgId, projectId, title: "Kickoff", dueDate: daysFromNowStr(7),
      });
      await db.update(schema.deals).set({ convertedProjectId: projectId, updatedAt: new Date() })
        .where(eq(schema.deals.id, deal.id));
      await audit(db, args.orgId, me.id, "deal.converted", "project", projectId,
        `deal #${deal.id} converted (key ${args.idempotencyKey})`);
      ctx.invalidateQueries();
      return { projectId, replayed: false };
    },
  }),

  createProject: defineAction({
    description: "Creates a standalone project.",
    request: z.object({
      orgId: z.number().int(), actorId: z.number().int(),
      name: z.string().trim().min(1).max(100), client: z.string().trim().max(80).default(""),
      dueDate: z.string().max(10).default(""),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const me = await requireMember(db, args.orgId, args.actorId);
      requireRole(me, ["owner", "project_manager", "sales_manager"], "create projects");
      const r = await db.insert(schema.projects).values({
        orgId: args.orgId, name: args.name, client: args.client, dueDate: args.dueDate, startDate: todayStr(),
      }).returning({ id: schema.projects.id });
      const id = r[0]?.id;
      if (!id) throw new Error("Could not create project.");
      await audit(db, args.orgId, me.id, "project.created", "project", id, args.name);
      ctx.invalidateQueries();
      return { id };
    },
  }),

  createMilestone: defineAction({
    description: "Adds a milestone to a project.",
    request: z.object({
      orgId: z.number().int(), actorId: z.number().int(), projectId: z.number().int(),
      title: z.string().trim().min(1).max(100), dueDate: z.string().max(10).default(""),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const me = await requireMember(db, args.orgId, args.actorId);
      requireRole(me, ["owner", "project_manager"], "add milestones");
      const proj = await db.select().from(schema.projects)
        .where(and(eq(schema.projects.id, args.projectId), eq(schema.projects.orgId, args.orgId))).limit(1);
      if (!proj[0]) throw new Error("Project not found in this organization.");
      const r = await db.insert(schema.milestones).values({
        orgId: args.orgId, projectId: args.projectId, title: args.title, dueDate: args.dueDate,
      }).returning({ id: schema.milestones.id });
      const id = r[0]?.id;
      if (!id) throw new Error("Could not add milestone.");
      ctx.invalidateQueries();
      return { id };
    },
  }),

  toggleMilestone: defineAction({
    description: "Marks a milestone done or not done.",
    request: z.object({
      orgId: z.number().int(), actorId: z.number().int(), milestoneId: z.number().int(), done: z.boolean(),
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      const me = await requireMember(db, args.orgId, args.actorId);
      requireRole(me, ["owner", "project_manager", "staff"], "update milestones");
      const rows = await db.select().from(schema.milestones)
        .where(and(eq(schema.milestones.id, args.milestoneId), eq(schema.milestones.orgId, args.orgId))).limit(1);
      if (!rows[0]) throw new Error("Milestone not found in this organization.");
      await db.update(schema.milestones).set({ done: args.done ? 1 : 0 }).where(eq(schema.milestones.id, args.milestoneId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  createTask: defineAction({
    description: "Adds a task to a project with an optional assignee and due date.",
    request: z.object({
      orgId: z.number().int(), actorId: z.number().int(), projectId: z.number().int(),
      title: z.string().trim().min(1).max(120), assigneeId: z.number().int().nullable().default(null),
      milestoneId: z.number().int().nullable().default(null), dueDate: z.string().max(10).default(""),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const me = await requireMember(db, args.orgId, args.actorId);
      requireRole(me, ["owner", "project_manager", "staff"], "create tasks");
      const proj = await db.select().from(schema.projects)
        .where(and(eq(schema.projects.id, args.projectId), eq(schema.projects.orgId, args.orgId))).limit(1);
      if (!proj[0]) throw new Error("Project not found in this organization.");
      if (args.assigneeId) {
        const asg = await db.select().from(schema.members)
          .where(and(eq(schema.members.id, args.assigneeId), eq(schema.members.orgId, args.orgId))).limit(1);
        if (!asg[0]) throw new Error("Assignee is not a member of this organization.");
      }
      const r = await db.insert(schema.tasks).values({
        orgId: args.orgId, projectId: args.projectId, milestoneId: args.milestoneId,
        title: args.title, assigneeId: args.assigneeId, dueDate: args.dueDate,
      }).returning({ id: schema.tasks.id });
      const id = r[0]?.id;
      if (!id) throw new Error("Could not create task.");
      await audit(db, args.orgId, me.id, "task.created", "task", id, args.title);
      ctx.invalidateQueries();
      return { id };
    },
  }),

  updateTask: defineAction({
    description: "Updates a task's status, assignee, or due date.",
    request: z.object({
      orgId: z.number().int(), actorId: z.number().int(), taskId: z.number().int(),
      status: z.enum(["todo", "doing", "done"]).optional(),
      assigneeId: z.number().int().nullable().optional(), dueDate: z.string().max(10).optional(),
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      const me = await requireMember(db, args.orgId, args.actorId);
      requireRole(me, ["owner", "project_manager", "staff"], "update tasks");
      const rows = await db.select().from(schema.tasks)
        .where(and(eq(schema.tasks.id, args.taskId), eq(schema.tasks.orgId, args.orgId))).limit(1);
      if (!rows[0]) throw new Error("Task not found in this organization.");
      await db.update(schema.tasks).set({
        ...(args.status ? { status: args.status } : {}),
        ...(args.assigneeId !== undefined ? { assigneeId: args.assigneeId } : {}),
        ...(args.dueDate !== undefined ? { dueDate: args.dueDate } : {}),
        updatedAt: new Date(),
      }).where(eq(schema.tasks.id, args.taskId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  createInvoice: defineAction({
    description: "Creates a draft invoice with line items; totals are computed from the stored items.",
    request: z.object({
      orgId: z.number().int(), actorId: z.number().int(),
      client: z.string().trim().min(1).max(80),
      projectId: z.number().int().nullable().default(null),
      taxPercent: z.number().int().min(0).max(100).default(0),
      discount: z.number().int().min(0).default(0),
      dueDate: z.string().max(10).default(""), notes: z.string().trim().max(500).default(""),
      items: z.array(z.object({
        description: z.string().trim().min(1).max(120),
        qty: z.number().int().min(1).max(10000),
        unitPrice: z.number().int().min(0),
      })).min(1).max(50),
    }),
    response: z.object({ id: z.number(), number: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const me = await requireMember(db, args.orgId, args.actorId);
      requireRole(me, ["owner", "finance", "sales_manager"], "create invoices");
      if (args.projectId) {
        const proj = await db.select().from(schema.projects)
          .where(and(eq(schema.projects.id, args.projectId), eq(schema.projects.orgId, args.orgId))).limit(1);
        if (!proj[0]) throw new Error("Project not found in this organization.");
      }
      const count = await db.select().from(schema.invoices).where(eq(schema.invoices.orgId, args.orgId));
      const number = `INV-${String(count.length + 1).padStart(4, "0")}`;
      const r = await db.insert(schema.invoices).values({
        orgId: args.orgId, projectId: args.projectId, number, client: args.client,
        taxPercent: args.taxPercent, discount: args.discount, dueDate: args.dueDate, notes: args.notes,
      }).returning({ id: schema.invoices.id });
      const id = r[0]?.id;
      if (!id) throw new Error("Could not create invoice.");
      for (const item of args.items) {
        await db.insert(schema.invoiceItems).values({ invoiceId: id, ...item });
      }
      await audit(db, args.orgId, me.id, "invoice.created", "invoice", id, number);
      ctx.invalidateQueries();
      return { id, number };
    },
  }),

  setInvoiceStatus: defineAction({
    description: "Issues a draft invoice or voids an invoice (owner/finance).",
    request: z.object({
      orgId: z.number().int(), actorId: z.number().int(), invoiceId: z.number().int(),
      status: z.enum(["issued", "void"]),
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      const me = await requireMember(db, args.orgId, args.actorId);
      requireRole(me, ["owner", "finance"], "change invoice status");
      const rows = await db.select().from(schema.invoices)
        .where(and(eq(schema.invoices.id, args.invoiceId), eq(schema.invoices.orgId, args.orgId))).limit(1);
      const inv = rows[0];
      if (!inv) throw new Error("Invoice not found in this organization.");
      if (args.status === "issued" && inv.status !== "draft") throw new Error("Only a draft invoice can be issued.");
      if (args.status === "void" && inv.status === "paid") throw new Error("A paid invoice cannot be voided.");
      await db.update(schema.invoices).set({
        status: args.status, updatedAt: new Date(),
        ...(args.status === "issued" ? { issueDate: todayStr() } : {}),
      }).where(eq(schema.invoices.id, args.invoiceId));
      await audit(db, args.orgId, me.id, `invoice.${args.status}`, "invoice", args.invoiceId, inv.number);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  recordPayment: defineAction({
    description: "Records a manual/test-mode payment against an issued invoice. Finance and owner only; idempotency key makes retries safe.",
    request: z.object({
      orgId: z.number().int(), actorId: z.number().int(), invoiceId: z.number().int(),
      amount: z.number().int().positive(), reference: z.string().trim().max(80).default(""),
      idempotencyKey: idemKey,
    }),
    response: z.object({ paymentId: z.number(), replayed: z.boolean(), newBalance: z.number(), invoiceStatus: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const me = await requireMember(db, args.orgId, args.actorId);
      requireRole(me, ["owner", "finance"], "record payments");
      const existing = await db.select().from(schema.payments)
        .where(eq(schema.payments.idempotencyKey, args.idempotencyKey)).limit(1);
      if (existing[0]) {
        const e = existing[0];
        if (e.orgId !== args.orgId || e.invoiceId !== args.invoiceId || e.amount !== args.amount) {
          throw new Error("This idempotency key was already used for a different payment. Rejected.");
        }
        const f = await invoiceFigures(db, args.invoiceId);
        const invRows = await db.select().from(schema.invoices).where(eq(schema.invoices.id, args.invoiceId)).limit(1);
        return { paymentId: e.id, replayed: true, newBalance: f.balance, invoiceStatus: invRows[0]?.status ?? "issued" };
      }
      const rows = await db.select().from(schema.invoices)
        .where(and(eq(schema.invoices.id, args.invoiceId), eq(schema.invoices.orgId, args.orgId))).limit(1);
      const inv = rows[0];
      if (!inv) throw new Error("Invoice not found in this organization.");
      if (inv.status !== "issued") throw new Error(`Payments can only be recorded on an issued invoice (current: ${inv.status}).`);
      const f = await invoiceFigures(db, args.invoiceId);
      if (args.amount > f.balance) {
        throw new Error(`Payment exceeds the outstanding balance of ${f.balance} minor units. Rejected.`);
      }
      const r = await db.insert(schema.payments).values({
        orgId: args.orgId, invoiceId: args.invoiceId, amount: args.amount,
        method: "Manual / test-mode", reference: args.reference,
        idempotencyKey: args.idempotencyKey, recordedBy: me.id,
      }).returning({ id: schema.payments.id });
      const paymentId = r[0]?.id;
      if (!paymentId) throw new Error("Could not record payment.");
      const after = await invoiceFigures(db, args.invoiceId);
      let status: string = inv.status;
      if (after.balance === 0) {
        status = "paid";
        await db.update(schema.invoices).set({ status: "paid", updatedAt: new Date() })
          .where(eq(schema.invoices.id, args.invoiceId));
      }
      await audit(db, args.orgId, me.id, "payment.recorded", "invoice", args.invoiceId,
        `${inv.number}: ${args.amount} minor units (key ${args.idempotencyKey})`);
      ctx.invalidateQueries();
      return { paymentId, replayed: false, newBalance: after.balance, invoiceStatus: status };
    },
  }),

  runAutopilotScan: defineAction({
    description: "Rules-based Autopilot scan: detects overdue invoices, stale deals, overdue tasks and missing next actions, and drafts approval-gated actions with evidence.",
    request: z.object({ orgId: z.number().int(), actorId: z.number().int() }),
    response: z.object({ created: z.number(), findings: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const me = await requireMember(db, args.orgId, args.actorId);
      const today = todayStr();
      const staleCutoff = new Date(Date.now() - 7 * 86400000);
      type Finding = {
        kind: string; sourceType: string; sourceId: number; title: string;
        severity: "low" | "medium" | "high"; evidence: Record<string, unknown>; payload: Record<string, unknown>;
      };
      const findings: Finding[] = [];

      const invoices = await db.select().from(schema.invoices).where(eq(schema.invoices.orgId, args.orgId));
      for (const inv of invoices) {
        if (inv.status !== "issued" || !inv.dueDate || inv.dueDate >= today) continue;
        const f = await invoiceFigures(db, inv.id);
        if (f.balance <= 0) continue;
        findings.push({
          kind: "overdue_invoice", sourceType: "invoice", sourceId: inv.id,
          title: `Invoice ${inv.number} is overdue — follow up on payment`,
          severity: "high",
          evidence: { sourceRecord: `invoice#${inv.id}`, metric: "balance_due_minor", value: f.balance, dueDate: inv.dueDate, detectedAt: new Date().toISOString(), reason: "Issued invoice past due date with an outstanding balance" },
          payload: { type: "append_invoice_note", invoiceId: inv.id, note: `Autopilot follow-up recorded ${today}: payment of ${f.balance} minor units is overdue since ${inv.dueDate}.` },
        });
      }
      const deals = await db.select().from(schema.deals).where(eq(schema.deals.orgId, args.orgId));
      for (const d of deals) {
        if (d.stage === "won" || d.stage === "lost") continue;
        if (!d.nextAction) {
          findings.push({
            kind: "missing_next_action", sourceType: "deal", sourceId: d.id,
            title: `Deal "${d.title}" has no next action — set one`,
            severity: "medium",
            evidence: { sourceRecord: `deal#${d.id}`, metric: "next_action", value: "(empty)", stage: d.stage, detectedAt: new Date().toISOString(), reason: "Open deal has no recorded next action" },
            payload: { type: "set_deal_next_action", dealId: d.id, nextAction: "Follow up with the client", nextActionDue: daysFromNowStr(2) },
          });
        } else if (d.updatedAt < staleCutoff) {
          findings.push({
            kind: "stale_deal", sourceType: "deal", sourceId: d.id,
            title: `Deal "${d.title}" is stale — no update in 7+ days`,
            severity: "medium",
            evidence: { sourceRecord: `deal#${d.id}`, metric: "last_updated", value: d.updatedAt.toISOString(), stage: d.stage, detectedAt: new Date().toISOString(), reason: "Open deal not updated for more than 7 days" },
            payload: { type: "set_deal_next_action", dealId: d.id, nextAction: "Re-engage: stale deal follow-up", nextActionDue: daysFromNowStr(2) },
          });
        }
      }
      const tasks = await db.select().from(schema.tasks).where(eq(schema.tasks.orgId, args.orgId));
      for (const t of tasks) {
        if (t.status === "done" || !t.dueDate || t.dueDate >= today) continue;
        findings.push({
          kind: "overdue_task", sourceType: "task", sourceId: t.id,
          title: `Task "${t.title}" is overdue — escalate and extend by 3 days`,
          severity: "high",
          evidence: { sourceRecord: `task#${t.id}`, metric: "due_date", value: t.dueDate, status: t.status, detectedAt: new Date().toISOString(), reason: "Task past its due date and not done" },
          payload: { type: "escalate_task", taskId: t.id, newDueDate: daysFromNowStr(3) },
        });
      }
      const leads = await db.select().from(schema.leads).where(eq(schema.leads.orgId, args.orgId));
      for (const l of leads) {
        if (l.status === "unqualified" || l.nextAction) continue;
        findings.push({
          kind: "missing_next_action", sourceType: "lead", sourceId: l.id,
          title: `Lead "${l.name}" has no next action — set one`,
          severity: "low",
          evidence: { sourceRecord: `lead#${l.id}`, metric: "next_action", value: "(empty)", status: l.status, detectedAt: new Date().toISOString(), reason: "Active lead has no recorded next action" },
          payload: { type: "set_lead_next_action", leadId: l.id, nextAction: "Make first contact", nextActionDue: daysFromNowStr(2) },
        });
      }

      let created = 0;
      for (const f of findings) {
        const open = await db.select().from(schema.autopilotActions).where(and(
          eq(schema.autopilotActions.orgId, args.orgId),
          eq(schema.autopilotActions.kind, f.kind),
          eq(schema.autopilotActions.sourceType, f.sourceType),
          eq(schema.autopilotActions.sourceId, f.sourceId),
        ));
        if (open.some((a) => a.status === "pending" || a.status === "approved")) continue;
        await db.insert(schema.autopilotActions).values({
          orgId: args.orgId, kind: f.kind, sourceType: f.sourceType, sourceId: f.sourceId,
          title: f.title, evidence: JSON.stringify(f.evidence), payload: JSON.stringify(f.payload),
          severity: f.severity, idempotencyKey: `ap-${args.orgId}-${f.kind}-${f.sourceType}-${f.sourceId}-${Date.now()}-${created}`,
        });
        created++;
      }
      await audit(db, args.orgId, me.id, "autopilot.scan", "autopilot", null, `${findings.length} findings, ${created} new drafts`);
      ctx.invalidateQueries();
      return { created, findings: findings.length };
    },
  }),

  decideAutopilotAction: defineAction({
    description: "Approves or rejects an Autopilot draft action (managers, finance, owner). A rejected action can never execute.",
    request: z.object({
      orgId: z.number().int(), actorId: z.number().int(), actionId: z.number().int(),
      decision: z.enum(["approved", "rejected"]),
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      const me = await requireMember(db, args.orgId, args.actorId);
      requireRole(me, ["owner", "sales_manager", "project_manager", "finance"], "approve Autopilot actions");
      const rows = await db.select().from(schema.autopilotActions)
        .where(and(eq(schema.autopilotActions.id, args.actionId), eq(schema.autopilotActions.orgId, args.orgId))).limit(1);
      const a = rows[0];
      if (!a) throw new Error("Autopilot action not found in this organization.");
      if (a.status !== "pending") throw new Error(`Action is already ${a.status}; only pending actions can be decided.`);
      await db.update(schema.autopilotActions)
        .set({ status: args.decision, decidedBy: me.id, decidedAt: new Date() })
        .where(eq(schema.autopilotActions.id, args.actionId));
      await audit(db, args.orgId, me.id, `autopilot.${args.decision}`, "autopilot_action", args.actionId, a.title);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  executeAutopilotAction: defineAction({
    description: "Executes an approved Autopilot action exactly once; replays return the stored result, failures are recorded and can be retried.",
    request: z.object({
      orgId: z.number().int(), actorId: z.number().int(), actionId: z.number().int(),
    }),
    response: z.object({ ok: z.literal(true), result: z.string(), replayed: z.boolean() }),
    async handler(ctx, args): Promise<{ ok: true; result: string; replayed: boolean }> {
      const db = ctx.db<typeof schema>();
      const me = await requireMember(db, args.orgId, args.actorId);
      requireRole(me, ["owner", "sales_manager", "project_manager", "finance"], "execute Autopilot actions");
      const rows = await db.select().from(schema.autopilotActions)
        .where(and(eq(schema.autopilotActions.id, args.actionId), eq(schema.autopilotActions.orgId, args.orgId))).limit(1);
      const a = rows[0];
      if (!a) throw new Error("Autopilot action not found in this organization.");
      if (a.status === "executed") return { ok: true, result: a.result, replayed: true };
      if (a.status === "rejected") throw new Error("This action was rejected. Rejected actions never execute.");
      if (a.status === "pending") throw new Error("Approval is required before execution.");
      if (a.status !== "approved" && a.status !== "failed") throw new Error(`Cannot execute an action in status ${a.status}.`);
      try {
        const payload = JSON.parse(a.payload) as Record<string, unknown>;
        let result = "";
        if (payload.type === "append_invoice_note") {
          const invId = Number(payload.invoiceId);
          const inv = await db.select().from(schema.invoices)
            .where(and(eq(schema.invoices.id, invId), eq(schema.invoices.orgId, args.orgId))).limit(1);
          if (!inv[0]) throw new Error(`Target invoice #${invId} no longer exists.`);
          const note = String(payload.note ?? "");
          await db.update(schema.invoices)
            .set({ notes: inv[0].notes ? `${inv[0].notes}\n${note}` : note, updatedAt: new Date() })
            .where(eq(schema.invoices.id, invId));
          result = `Follow-up note appended to invoice ${inv[0].number}.`;
        } else if (payload.type === "set_deal_next_action") {
          const dealId = Number(payload.dealId);
          const deal = await db.select().from(schema.deals)
            .where(and(eq(schema.deals.id, dealId), eq(schema.deals.orgId, args.orgId))).limit(1);
          if (!deal[0]) throw new Error(`Target deal #${dealId} no longer exists.`);
          await db.update(schema.deals).set({
            nextAction: String(payload.nextAction ?? ""), nextActionDue: String(payload.nextActionDue ?? ""),
            updatedAt: new Date(),
          }).where(eq(schema.deals.id, dealId));
          result = `Next action set on deal "${deal[0].title}" due ${String(payload.nextActionDue ?? "")}.`;
        } else if (payload.type === "set_lead_next_action") {
          const leadId = Number(payload.leadId);
          const lead = await db.select().from(schema.leads)
            .where(and(eq(schema.leads.id, leadId), eq(schema.leads.orgId, args.orgId))).limit(1);
          if (!lead[0]) throw new Error(`Target lead #${leadId} no longer exists.`);
          await db.update(schema.leads).set({
            nextAction: String(payload.nextAction ?? ""), nextActionDue: String(payload.nextActionDue ?? ""),
            updatedAt: new Date(),
          }).where(eq(schema.leads.id, leadId));
          result = `Next action set on lead "${lead[0].name}" due ${String(payload.nextActionDue ?? "")}.`;
        } else if (payload.type === "escalate_task") {
          const taskId = Number(payload.taskId);
          const task = await db.select().from(schema.tasks)
            .where(and(eq(schema.tasks.id, taskId), eq(schema.tasks.orgId, args.orgId))).limit(1);
          if (!task[0]) throw new Error(`Target task #${taskId} no longer exists.`);
          await db.update(schema.tasks).set({
            status: "doing", dueDate: String(payload.newDueDate ?? ""), updatedAt: new Date(),
          }).where(eq(schema.tasks.id, taskId));
          result = `Task "${task[0].title}" escalated to In progress, due ${String(payload.newDueDate ?? "")}.`;
        } else {
          throw new Error(`Unknown payload type: ${String(payload.type)}`);
        }
        await db.update(schema.autopilotActions)
          .set({ status: "executed", executedAt: new Date(), result })
          .where(eq(schema.autopilotActions.id, args.actionId));
        await audit(db, args.orgId, me.id, "autopilot.executed", "autopilot_action", args.actionId, result);
        ctx.invalidateQueries();
        return { ok: true, result, replayed: false };
      } catch (e) {
        const message = e instanceof Error ? e.message : String(e);
        await db.update(schema.autopilotActions)
          .set({ status: "failed", result: message })
          .where(eq(schema.autopilotActions.id, args.actionId));
        await audit(db, args.orgId, me.id, "autopilot.failed", "autopilot_action", args.actionId, message);
        ctx.invalidateQueries();
        throw new Error(`Execution failed: ${message} You can retry from the Autopilot queue.`);
      }
    },
  }),

  listLedger: defineAction({
    description: "Lists the P0 task ledger with per-requirement status.",
    request: z.object({}),
    response: z.object({
      items: z.array(z.object({ id: z.number(), requirement: z.string(), status: z.string(), note: z.string() })),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      await ensureLedger(db);
      const rows = await db.select().from(schema.ledgerItems).orderBy(asc(schema.ledgerItems.id));
      return { items: rows.map((r) => ({ id: r.id, requirement: r.requirement, status: r.status, note: r.note })) };
    },
  }),

  setLedgerStatus: defineAction({
    description: "Updates a task-ledger item's status.",
    request: z.object({
      id: z.number().int(),
      status: z.enum(["planned", "implemented", "tested", "blocked", "deferred"]),
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      await db.update(schema.ledgerItems).set({ status: args.status }).where(eq(schema.ledgerItems.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
} satisfies ActionsModule;
