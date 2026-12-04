import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { api, type ApiResponse } from "./api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { DesignStudio } from "./DesignStudio";
import { WritingStudio } from "./WritingStudio";
import { AssetsPanel, ApprovalsPanel, ExportsPanel } from "./Panels";
import { Badge, Btn, Card, EmptyState, ErrorNote, Field, statusTone } from "./ui";

const FIELDS = actionFields<typeof Actions>();

type Bootstrap = ApiResponse<typeof api, "getBootstrap">;
type Member = Bootstrap["members"][number];

type View = "dashboard" | "brands" | "campaigns" | "assets" | "approvals" | "exports" | "roadmap" | "ledger";

const NAV: { key: View; label: string }[] = [
  { key: "dashboard", label: "Dashboard" },
  { key: "brands", label: "Brand Kits" },
  { key: "campaigns", label: "Campaigns" },
  { key: "assets", label: "Assets" },
  { key: "approvals", label: "Approvals" },
  { key: "exports", label: "Exports" },
  { key: "roadmap", label: "Roadmap" },
  { key: "ledger", label: "P0 Ledger" },
];

const ROLE_LABELS: Record<string, string> = {
  owner: "Workspace owner",
  director: "Creative director",
  designer: "Designer / editor",
  copywriter: "Copywriter",
  reviewer: "Reviewer / client",
};

export function App() {
  const bootstrap = useQuery({ queryKey: ["bootstrap"], queryFn: () => api.getBootstrap({}) });
  const [view, setView] = useState<View>("dashboard");
  const [memberId, setMemberId] = useState<number>(() => {
    const saved = Number(localStorage.getItem("ce-member") ?? "");
    return Number.isFinite(saved) && saved > 0 ? saved : 0;
  });
  const [openCampaignId, setOpenCampaignId] = useState<number | null>(null);
  const [reviewCode, setReviewCode] = useState<string>("");

  const members = bootstrap.data?.members ?? [];
  const member: Member | undefined = members.find((m) => m.id === memberId) ?? members[0];
  useEffect(() => {
    if (member && member.id !== memberId) setMemberId(member.id);
    if (member) localStorage.setItem("ce-member", String(member.id));
  }, [member, memberId]);

  const workspaceId = bootstrap.data?.workspace.id ?? 0;
  const assetsQuery = useQuery({
    queryKey: ["assets", workspaceId],
    queryFn: () => api.listAssets({ workspaceId, query: "" }),
    enabled: workspaceId > 0,
  });
  const assets = useMemo(() => assetsQuery.data?.assets ?? [], [assetsQuery.data]);

  if (bootstrap.isPending) {
    return <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-[var(--dim)]">Loading your studio workspace…</div>;
  }
  if (bootstrap.error || !bootstrap.data || !member) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <ErrorNote message="The workspace could not be loaded. Reload to try again." />
      </div>
    );
  }

  const goCampaigns = (campaignId?: number) => {
    setOpenCampaignId(campaignId ?? null);
    setView("campaigns");
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[rgba(255,255,255,0.88)] shadow-[0_4px_24px_rgba(13,20,32,0.05)] backdrop-blur-md pt-safe">
        <div aria-hidden className="h-[3px] w-full bg-[linear-gradient(90deg,var(--accent-bright),var(--gold))]" />
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 lg:px-8">
          <span className="font-display text-base font-extrabold tracking-tight">{bootstrap.data.workspace.name}</span>
          <span aria-hidden className="hidden h-5 w-px bg-[var(--border)] sm:block" />
          <Badge tone="warn">P0 MVP — pilot build, not production</Badge>
          <span className="ml-auto flex items-center gap-2">
            <label htmlFor="member-switch" className="!mb-0 hidden sm:block">Acting as</label>
            <select
              id="member-switch"
              aria-label="Acting member and role"
              value={member.id}
              onChange={(e) => setMemberId(Number(e.target.value))}
              className="!w-auto"
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>{m.name} — {ROLE_LABELS[m.role] ?? m.role}</option>
              ))}
            </select>
          </span>
        </div>
        <nav aria-label="Studio sections" className="mx-auto flex max-w-[1440px] gap-1 overflow-x-auto px-4 pb-2.5 lg:px-8">
          {NAV.map((n) => (
            <button
              key={n.key}
              type="button"
              onClick={() => setView(n.key)}
              aria-current={view === n.key ? "page" : undefined}
              className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition-all duration-150 ${view === n.key ? "bg-[var(--accent)] font-semibold text-white shadow-[0_4px_14px_rgba(0,126,166,0.3)]" : "text-[var(--dim)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"}`}
            >
              {n.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="ce-rise mx-auto max-w-[1440px] px-4 py-6 pb-12 lg:px-8">
        {view === "dashboard" ? (
          <Dashboard
            bootstrap={bootstrap.data}
            member={member}
            onNavigate={setView}
            onOpenCampaign={goCampaigns}
          />
        ) : null}
        {view === "brands" ? (
          <BrandKits workspaceId={workspaceId} member={member} assets={assets} />
        ) : null}
        {view === "campaigns" ? (
          <Campaigns
            workspaceId={workspaceId}
            member={member}
            assets={assets}
            templates={bootstrap.data.templates}
            openCampaignId={openCampaignId}
            setOpenCampaignId={setOpenCampaignId}
          />
        ) : null}
        {view === "assets" ? <AssetsPanel workspaceId={workspaceId} member={member} /> : null}
        {view === "approvals" ? (
          <ApprovalsPanel workspaceId={workspaceId} assets={assets} initialCode={reviewCode} onConsumeCode={() => setReviewCode("")} />
        ) : null}
        {view === "exports" ? <ExportsPanel workspaceId={workspaceId} member={member} /> : null}
        {view === "roadmap" ? <Roadmap /> : null}
        {view === "ledger" ? <Ledger /> : null}
      </main>
    </div>
  );
}

/* -------------------------------- Dashboard --------------------------------- */

function Dashboard({
  bootstrap, member, onNavigate, onOpenCampaign,
}: {
  bootstrap: Bootstrap;
  member: Member;
  onNavigate: (v: View) => void;
  onOpenCampaign: (id: number) => void;
}) {
  const queryClient = useQueryClient();
  const campaigns = useQuery({
    queryKey: ["campaigns", bootstrap.workspace.id],
    queryFn: () => api.listCampaigns({ workspaceId: bootstrap.workspace.id }),
  });
  const reviews = useQuery({
    queryKey: ["reviews", bootstrap.workspace.id],
    queryFn: () => api.listReviews({ workspaceId: bootstrap.workspace.id }),
  });
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberRole, setNewMemberRole] = useState("designer");
  const [memberErr, setMemberErr] = useState<string | null>(null);

  const addMember = useMutation({
    mutationFn: () => api.addMember({ memberId: member.id, name: newMemberName, role: newMemberRole as "designer" }),
    onSuccess: () => {
      setNewMemberName("");
      void queryClient.invalidateQueries({ queryKey: ["bootstrap"] });
    },
    onError: (e) => setMemberErr(e instanceof Error ? e.message : "Could not add member."),
  });

  const c = bootstrap.counts;
  const stats: { label: string; value: number; view: View }[] = [
    { label: "Brand kits", value: c.brandKits, view: "brands" },
    { label: "Campaigns", value: c.campaigns, view: "campaigns" },
    { label: "Assets", value: c.assets, view: "assets" },
    { label: "In review", value: c.inReview, view: "approvals" },
    { label: "Approved versions", value: c.approved, view: "approvals" },
    { label: "PNG renders done", value: c.rendersDone, view: "exports" },
  ];
  const pending = (reviews.data?.reviews ?? []).filter((r) => r.state === "pending");
  const recent = (campaigns.data?.campaigns ?? []).slice(0, 5);
  const isEmpty = c.brandKits === 0 && c.campaigns === 0 && c.assets === 0;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {stats.map((s) => (
          <button key={s.label} type="button" onClick={() => onNavigate(s.view)}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-left shadow-[0_8px_22px_rgba(13,20,32,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-[0_14px_30px_rgba(0,126,166,0.14)]">
            <span className="font-display block text-3xl font-extrabold tracking-tight">{s.value}</span>
            <span className="text-sm text-[var(--dim)]">{s.label}</span>
          </button>
        ))}
      </div>

      {isEmpty ? (
        <EmptyState
          title="Start your first campaign pack"
          body="The pipeline is: brand kit → campaign brief → structured plan → write & design → review & approve → render PNGs → export ZIP. Create a brand kit first — everything else binds to it."
        >
          <Btn variant="primary" onClick={() => onNavigate("brands")}>Create a brand kit</Btn>
          <Btn variant="soft" onClick={() => onNavigate("assets")}>Upload brand assets</Btn>
        </EmptyState>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold">Recent campaigns</h3>
            <Btn variant="ghost" onClick={() => onNavigate("campaigns")}>All campaigns →</Btn>
          </div>
          {recent.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--dim)]">No campaigns yet.</p>
          ) : (
            <ul className="mt-2 divide-y divide-[var(--border)]">
              {recent.map((camp) => (
                <li key={camp.id} className="flex flex-wrap items-center gap-2 py-2.5">
                  <button type="button" className="font-medium hover:text-[var(--accent-2)]" onClick={() => onOpenCampaign(camp.id)}>
                    {camp.name}
                  </button>
                  <Badge tone={statusTone(camp.status)}>{camp.status.replace("_", " ")}</Badge>
                  <span className="text-sm text-[var(--dim)]">{camp.approvedCount}/{camp.deliverableCount} deliverables approved</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold">Approvals due</h3>
            <Btn variant="ghost" onClick={() => onNavigate("approvals")}>Open approvals →</Btn>
          </div>
          {pending.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--dim)]">Nothing waiting for review.</p>
          ) : (
            <ul className="mt-2 divide-y divide-[var(--border)]">
              {pending.map((r) => (
                <li key={r.id} className="py-2.5">
                  <p className="text-sm font-medium">{r.revisionTitle} <span className="text-[var(--dim)]">· v{r.versionNo}</span></p>
                  <p className="text-sm text-[var(--dim)]">{r.campaignName} · expires {new Date(r.expiresAt).toLocaleString()}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card>
        <h3 className="font-display text-base font-bold">Team &amp; roles</h3>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Every mutation checks the acting member's role on the server. Switch members in the header to work as a different role.
        </p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {bootstrap.members.map((m) => (
            <li key={m.id}><Badge tone={m.id === member.id ? "violet" : "dim"}>{m.name} — {ROLE_LABELS[m.role] ?? m.role}</Badge></li>
          ))}
        </ul>
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_220px_auto] sm:items-end">
          <Field label="New member name">
            <input {...FIELDS.addMember.name} aria-label="New member name" value={newMemberName} onChange={(e) => setNewMemberName(e.target.value)} placeholder="e.g. Ayesha (designer)" />
          </Field>
          <Field label="Role">
            <select aria-label="New member role" value={newMemberRole} onChange={(e) => setNewMemberRole(e.target.value)}>
              {Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </Field>
          <Btn variant="primary" onClick={() => { setMemberErr(null); if (newMemberName.trim()) addMember.mutate(); else setMemberErr("Enter a name first."); }}
            disabled={member.role !== "owner" || addMember.isPending}
            disabledReason={member.role !== "owner" ? "Only the workspace owner manages members" : undefined}>
            Add member
          </Btn>
        </div>
        <div className="mt-2"><ErrorNote message={memberErr} /></div>
      </Card>
    </div>
  );
}

/* -------------------------------- Brand kits -------------------------------- */

const FONT_CHOICES = ["Plus Jakarta Sans", "Inter", "Georgia", "Arial", "Helvetica", "Verdana", "Courier New", "Times New Roman"];

interface BrandFormState {
  name: string;
  palette: string[];
  fonts: string[];
  tone: string;
  restricted: string;
  logoAssetId: number | null;
  notes: string;
}

function BrandForm({
  initial, assets, submitLabel, onSubmit, pending,
}: {
  initial: BrandFormState;
  assets: ApiResponse<typeof api, "listAssets">["assets"];
  submitLabel: string;
  onSubmit: (s: BrandFormState) => void;
  pending: boolean;
}) {
  const [state, setState] = useState<BrandFormState>(initial);
  const [customFont, setCustomFont] = useState("");
  const [formErr, setFormErr] = useState<string | null>(null);
  const toggleFont = (f: string) =>
    setState((s) => ({ ...s, fonts: s.fonts.includes(f) ? s.fonts.filter((x) => x !== f) : [...s.fonts, f] }));
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!state.name.trim()) { setFormErr("Give the brand kit a name."); return; }
        if (state.fonts.length === 0) { setFormErr("Pick at least one approved font."); return; }
        if (!state.tone.trim()) { setFormErr("Describe the brand tone."); return; }
        setFormErr(null);
        onSubmit(state);
      }}
      className="space-y-3"
    >
      <Field label="Brand name">
        <input {...FIELDS.createBrandKit.name} aria-label="Brand name" value={state.name} onChange={(e) => setState({ ...state, name: e.target.value })} placeholder="e.g. Zee Collection" />
      </Field>
      <div>
        <label>Color palette (approved colors)</label>
        <div className="flex flex-wrap items-center gap-2">
          {state.palette.map((color, i) => (
            <span key={i} className="flex items-center gap-1">
              <input type="color" aria-label={`Palette color ${i + 1}`} value={color}
                onChange={(e) => setState({ ...state, palette: state.palette.map((c, j) => (j === i ? e.target.value : c)) })}
                className="!w-11 p-0.5" />
              <button type="button" aria-label={`Remove palette color ${i + 1}`} disabled={state.palette.length <= 1}
                className="min-h-9 rounded px-1.5 text-[var(--dim)] disabled:opacity-40"
                onClick={() => setState({ ...state, palette: state.palette.filter((_, j) => j !== i) })}>×</button>
            </span>
          ))}
          <Btn variant="soft" onClick={() => setState({ ...state, palette: [...state.palette, "#00D9FF"] })} disabled={state.palette.length >= 12}
            disabledReason={state.palette.length >= 12 ? "12 colors max" : undefined}>+ Color</Btn>
        </div>
        <p className="mt-1 font-mono2 text-xs text-[var(--dim)]">{state.palette.join("  ")}</p>
      </div>
      <div>
        <label>Approved fonts</label>
        <div className="flex flex-wrap gap-1.5">
          {FONT_CHOICES.map((f) => (
            <button key={f} type="button" aria-pressed={state.fonts.includes(f)} onClick={() => toggleFont(f)}
              className={`min-h-9 rounded-full px-3.5 text-sm font-medium transition-all duration-150 ${state.fonts.includes(f) ? "bg-[var(--accent)] font-semibold text-white shadow-[0_4px_12px_rgba(0,126,166,0.3)]" : "bg-[var(--surface-2)] text-[var(--dim)] hover:text-[var(--text)]"}`}>
              {f}
            </button>
          ))}
        </div>
        <span className="mt-2 flex gap-2">
          <input aria-label="Custom font name" value={customFont} onChange={(e) => setCustomFont(e.target.value)} placeholder="Add another font name" />
          <Btn variant="soft" onClick={() => { if (customFont.trim()) { toggleFont(customFont.trim()); setCustomFont(""); } }}>Add font</Btn>
        </span>
      </div>
      <Field label="Tone guidelines">
        <textarea {...FIELDS.createBrandKit.tone} aria-label="Tone guidelines" rows={2} value={state.tone} onChange={(e) => setState({ ...state, tone: e.target.value })}
          placeholder="e.g. Warm, confident, plain-spoken. Short sentences. No hype words." />
      </Field>
      <Field label="Restricted words (comma separated)" hint="Validation flags these anywhere they appear in copy or designs.">
        <input aria-label="Restricted words" value={state.restricted} onChange={(e) => setState({ ...state, restricted: e.target.value })} placeholder="e.g. cheapest, guaranteed, #1" />
      </Field>
      <Field label="Approved logo asset" hint="Designs for campaigns on this kit are checked for this logo's presence.">
        <select aria-label="Approved logo asset" value={state.logoAssetId ?? ""} onChange={(e) => setState({ ...state, logoAssetId: e.target.value ? Number(e.target.value) : null })}>
          <option value="">— none yet —</option>
          {assets.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.folder})</option>)}
        </select>
      </Field>
      <Field label="Version notes">
        <input {...FIELDS.createBrandKit.notes} aria-label="Version notes" value={state.notes} onChange={(e) => setState({ ...state, notes: e.target.value })} placeholder="What changed in this version?" />
      </Field>
      <ErrorNote message={formErr} />
      <Btn variant="primary" type="submit" disabled={pending}>{pending ? "Saving…" : submitLabel}</Btn>
    </form>
  );
}

function BrandKits({ workspaceId, member, assets }: {
  workspaceId: number;
  member: Member;
  assets: ApiResponse<typeof api, "listAssets">["assets"];
}) {
  const queryClient = useQueryClient();
  const kits = useQuery({ queryKey: ["brandKits", workspaceId], queryFn: () => api.listBrandKits({ workspaceId }) });
  const [showCreate, setShowCreate] = useState(false);
  const [editingKitId, setEditingKitId] = useState<number | null>(null);
  const [historyKitId, setHistoryKitId] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const canEdit = ["owner", "director"].includes(member.role);

  const toArgs = (s: BrandFormState) => ({
    palette: s.palette, fonts: s.fonts, tone: s.tone,
    restrictedWords: s.restricted.split(",").map((w) => w.trim()).filter(Boolean),
    logoAssetId: s.logoAssetId, notes: s.notes,
  });
  const createMutation = useMutation({
    mutationFn: (s: BrandFormState) => api.createBrandKit({ memberId: member.id, name: s.name, ...toArgs(s) }),
    onSuccess: () => {
      setShowCreate(false);
      void queryClient.invalidateQueries({ queryKey: ["brandKits"] });
      void queryClient.invalidateQueries({ queryKey: ["bootstrap"] });
    },
    onError: (e) => setErr(e instanceof Error ? e.message : "Could not create brand kit."),
  });
  const updateMutation = useMutation({
    mutationFn: (s: BrandFormState) => api.updateBrandKit({ memberId: member.id, brandKitId: editingKitId!, ...toArgs(s) }),
    onSuccess: () => {
      setEditingKitId(null);
      void queryClient.invalidateQueries({ queryKey: ["brandKits"] });
    },
    onError: (e) => setErr(e instanceof Error ? e.message : "Could not save brand version."),
  });

  const emptyForm: BrandFormState = {
    name: "", palette: ["#00D9FF", "#D4AF37", "#080A0F", "#FFFFFF"], fonts: ["Plus Jakarta Sans", "Inter"],
    tone: "", restricted: "", logoAssetId: null, notes: "",
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="font-display text-xl font-bold">Brand kits</h2>
        <Btn variant="primary" onClick={() => setShowCreate((v) => !v)} disabled={!canEdit}
          disabledReason={!canEdit ? `Role "${member.role}" cannot create brand kits` : undefined}>
          {showCreate ? "Close" : "New brand kit"}
        </Btn>
      </div>
      <ErrorNote message={err} />
      {showCreate ? (
        <Card>
          <BrandForm initial={emptyForm} assets={assets} submitLabel="Create brand kit" pending={createMutation.isPending}
            onSubmit={(s) => { setErr(null); createMutation.mutate(s); }} />
        </Card>
      ) : null}
      {kits.isPending ? <p className="text-sm text-[var(--dim)]">Loading brand kits…</p> : null}
      {kits.data && kits.data.kits.length === 0 && !showCreate ? (
        <EmptyState title="No brand kits yet" body="A brand kit holds the approved palette, fonts, tone, restricted words and logo that every campaign is validated against." />
      ) : null}
      {(kits.data?.kits ?? []).map((kit) => (
        <Card key={kit.id}>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-base font-bold">{kit.name}</h3>
            <Badge tone="violet">v{kit.latest.versionNo} current</Badge>
            {kit.latest.logoAssetId != null ? <Badge tone="ok">Logo set</Badge> : <Badge tone="warn">No approved logo</Badge>}
            <span className="ml-auto flex gap-1">
              <Btn variant="ghost" onClick={() => setHistoryKitId(historyKitId === kit.id ? null : kit.id)}>
                {historyKitId === kit.id ? "Hide history" : `History (${kit.versions.length})`}
              </Btn>
              <Btn variant="soft" onClick={() => setEditingKitId(editingKitId === kit.id ? null : kit.id)} disabled={!canEdit}
                disabledReason={!canEdit ? "Owner/director only" : undefined}>Edit → new version</Btn>
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-1.5" aria-label="Palette">
            {kit.latest.palette.map((c) => (
              <span key={c} className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-2)] py-1 pl-1.5 pr-2.5 text-xs">
                <span className="h-4 w-4 rounded-full border border-[var(--border)]" style={{ background: c }} />
                <span className="font-mono2">{c}</span>
              </span>
            ))}
          </div>
          <p className="mt-2 text-sm"><span className="text-[var(--dim)]">Fonts:</span> {kit.latest.fonts.join(", ")}</p>
          <p className="mt-1 text-sm"><span className="text-[var(--dim)]">Tone:</span> {kit.latest.tone}</p>
          <p className="mt-1 text-sm"><span className="text-[var(--dim)]">Restricted:</span> {kit.latest.restrictedWords.length ? kit.latest.restrictedWords.join(", ") : "none"}</p>
          {historyKitId === kit.id ? (
            <ul className="mt-3 space-y-1.5 border-t border-[var(--border)] pt-3">
              {kit.versions.map((v) => (
                <li key={v.id} className="rounded-lg bg-[var(--surface-2)] px-3 py-2 text-sm">
                  <strong>v{v.versionNo}</strong> · by {v.createdBy} · {new Date(v.createdAt).toLocaleString()}
                  {v.notes ? <span className="text-[var(--dim)]"> — {v.notes}</span> : null}
                  <span className="block font-mono2 text-xs text-[var(--dim)]">{v.palette.join(" ")} · {v.fonts.join(", ")}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {editingKitId === kit.id ? (
            <div className="mt-4 border-t border-[var(--border)] pt-4">
              <BrandForm
                initial={{
                  name: kit.name, palette: kit.latest.palette, fonts: kit.latest.fonts, tone: kit.latest.tone,
                  restricted: kit.latest.restrictedWords.join(", "), logoAssetId: kit.latest.logoAssetId, notes: "",
                }}
                assets={assets} submitLabel={`Save as version ${kit.latest.versionNo + 1}`} pending={updateMutation.isPending}
                onSubmit={(s) => { setErr(null); updateMutation.mutate(s); }}
              />
            </div>
          ) : null}
        </Card>
      ))}
    </div>
  );
}

/* -------------------------------- Campaigns --------------------------------- */

const CHANNELS = ["Instagram", "Facebook", "LinkedIn", "X", "TikTok", "YouTube", "Blog", "Email"];
const OBJECTIVES = ["Product launch", "Brand awareness", "Sales / conversions", "Lead generation", "Community engagement", "App downloads"];

function Campaigns({ workspaceId, member, assets, templates, openCampaignId, setOpenCampaignId }: {
  workspaceId: number;
  member: Member;
  assets: ApiResponse<typeof api, "listAssets">["assets"];
  templates: Bootstrap["templates"];
  openCampaignId: number | null;
  setOpenCampaignId: (id: number | null) => void;
}) {
  const campaigns = useQuery({ queryKey: ["campaigns", workspaceId], queryFn: () => api.listCampaigns({ workspaceId }) });
  const [showWizard, setShowWizard] = useState(false);
  const [studio, setStudio] = useState<{ deliverableId: number; kind: string } | null>(null);

  const detail = useQuery({
    queryKey: ["campaign", openCampaignId],
    queryFn: () => api.getCampaign({ campaignId: openCampaignId! }),
    enabled: openCampaignId != null,
  });

  if (openCampaignId != null) {
    if (detail.isPending) return <p className="text-sm text-[var(--dim)]">Loading campaign…</p>;
    if (detail.error || !detail.data) {
      return (
        <div>
          <Btn variant="ghost" onClick={() => setOpenCampaignId(null)}>← All campaigns</Btn>
          <div className="mt-3"><ErrorNote message="This campaign could not be loaded." /></div>
        </div>
      );
    }
    const studioDeliverable = studio ? detail.data.deliverables.find((d) => d.id === studio.deliverableId) : undefined;
    if (studio && studioDeliverable) {
      const common = {
        memberId: member.id, memberRole: member.role, campaign: detail.data.campaign,
        deliverable: studioDeliverable, onBack: () => setStudio(null),
      };
      return studioDeliverable.kind === "design"
        ? <DesignStudio {...common} assets={assets} templates={templates} />
        : <WritingStudio {...common} />;
    }
    return (
      <CampaignDetail
        workspaceId={workspaceId}
        member={member}
        detail={detail.data}
        onBack={() => setOpenCampaignId(null)}
        onOpenStudio={(deliverableId, kind) => setStudio({ deliverableId, kind })}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="font-display text-xl font-bold">Campaigns</h2>
        <Btn variant="primary" onClick={() => setShowWizard((v) => !v)}>{showWizard ? "Close wizard" : "New campaign brief"}</Btn>
      </div>
      {showWizard ? <BriefWizard workspaceId={workspaceId} member={member} onDone={(id) => { setShowWizard(false); setOpenCampaignId(id); }} /> : null}
      {campaigns.isPending ? <p className="text-sm text-[var(--dim)]">Loading campaigns…</p> : null}
      {campaigns.data && campaigns.data.campaigns.length === 0 && !showWizard ? (
        <EmptyState title="No campaigns yet" body="Run the brief wizard: pick a brand kit, state the objective, offer and audience, choose channels — then generate a structured plan." />
      ) : null}
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {(campaigns.data?.campaigns ?? []).map((camp) => (
          <Card key={camp.id} className="flex flex-col">
            <div className="flex items-start gap-2">
              <h3 className="font-display text-base font-bold">{camp.name}</h3>
              <span className="ml-auto"><Badge tone={statusTone(camp.status)}>{camp.status.replace("_", " ")}</Badge></span>
            </div>
            <p className="mt-1 text-sm text-[var(--dim)]">{camp.objective} · {camp.offer}</p>
            <p className="mt-1 text-sm text-[var(--dim)]">For: {camp.audience}</p>
            <div className="mt-2 flex flex-wrap gap-1">
              {camp.channels.map((ch) => <Badge key={ch} tone="dim">{ch}</Badge>)}
            </div>
            <p className="mt-2 font-mono2 text-xs text-[var(--dim)]">Starts {camp.startDate} · brand v{camp.brandVersionNo} · {camp.approvedCount}/{camp.deliverableCount} approved</p>
            <div className="mt-3">
              <Btn variant="soft" onClick={() => setOpenCampaignId(camp.id)}>Open campaign →</Btn>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function BriefWizard({ workspaceId, member, onDone }: {
  workspaceId: number;
  member: Member;
  onDone: (campaignId: number) => void;
}) {
  const queryClient = useQueryClient();
  const kits = useQuery({ queryKey: ["brandKits", workspaceId], queryFn: () => api.listBrandKits({ workspaceId }) });
  const [step, setStep] = useState(1);
  const [err, setErr] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [brandKitId, setBrandKitId] = useState<number | null>(null);
  const [objective, setObjective] = useState(OBJECTIVES[0]!);
  const [offer, setOffer] = useState("");
  const [audience, setAudience] = useState("");
  const [channels, setChannels] = useState<string[]>(["Instagram"]);
  const [language, setLanguage] = useState("English");
  const [constraints, setConstraints] = useState("");
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));

  const create = useMutation({
    mutationFn: () => api.createCampaign({
      memberId: member.id, brandKitId: brandKitId!, name, objective, offer, audience,
      channels, language, constraintsText: constraints, startDate,
    }),
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      void queryClient.invalidateQueries({ queryKey: ["bootstrap"] });
      onDone(res.campaignId);
    },
    onError: (e) => setErr(e instanceof Error ? e.message : "Could not create the campaign."),
  });

  const kitOptions = kits.data?.kits ?? [];
  const effectiveKitId = brandKitId ?? kitOptions[0]?.id ?? null;
  const canCreate = ["owner", "director", "designer"].includes(member.role);

  return (
    <Card>
      <div className="flex items-center gap-2">
        <h3 className="font-display text-base font-bold">Campaign brief wizard</h3>
        <Badge tone="violet">Step {step} of 3</Badge>
      </div>
      <ErrorNote message={err} />
      {step === 1 ? (
        <div className="mt-3 space-y-3">
          <Field label="Campaign name">
            <input {...FIELDS.createCampaign.name} aria-label="Campaign name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Winter Launch 2026" />
          </Field>
          <Field label="Brand kit" hint="The campaign binds to the kit's current version; later brand edits create new versions and do not silently change this campaign.">
            <select aria-label="Brand kit" value={effectiveKitId ?? ""} onChange={(e) => setBrandKitId(Number(e.target.value))}>
              {kitOptions.map((k) => <option key={k.id} value={k.id}>{k.name} (v{k.latest.versionNo})</option>)}
            </select>
          </Field>
          {kitOptions.length === 0 ? <p className="text-sm text-[var(--warn)]">Create a brand kit first — a campaign cannot start without one.</p> : null}
          <Field label="Objective">
            <select aria-label="Campaign objective" value={objective} onChange={(e) => setObjective(e.target.value)}>
              {OBJECTIVES.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </Field>
          <Btn variant="primary" onClick={() => {
            if (!name.trim()) { setErr("Give the campaign a name."); return; }
            if (effectiveKitId == null) { setErr("Pick a brand kit (create one first if the list is empty)."); return; }
            setBrandKitId(effectiveKitId);
            setErr(null);
            setStep(2);
          }}>Continue →</Btn>
        </div>
      ) : null}
      {step === 2 ? (
        <div className="mt-3 space-y-3">
          <Field label="Offer — what exactly is being promoted?">
            <textarea {...FIELDS.createCampaign.offer} aria-label="Offer" rows={2} value={offer} onChange={(e) => setOffer(e.target.value)} placeholder="e.g. Handwoven winter shawl collection, 20 designs" />
          </Field>
          <Field label="Audience — who is it for?">
            <textarea {...FIELDS.createCampaign.audience} aria-label="Audience" rows={2} value={audience} onChange={(e) => setAudience(e.target.value)} placeholder="e.g. Women 25–45 in Pakistan who buy occasion wear online" />
          </Field>
          <Field label="Constraints (optional)" hint="Anything the plan must respect — claims to avoid, dates, mandatory mentions.">
            <textarea {...FIELDS.createCampaign.constraintsText} aria-label="Constraints" rows={2} value={constraints} onChange={(e) => setConstraints(e.target.value)} />
          </Field>
          <span className="flex gap-2">
            <Btn variant="soft" onClick={() => setStep(1)}>← Back</Btn>
            <Btn variant="primary" onClick={() => {
              if (!offer.trim()) { setErr("State the offer — the plan is generated from it."); return; }
              if (!audience.trim()) { setErr("State the audience."); return; }
              setErr(null);
              setStep(3);
            }}>Continue →</Btn>
          </span>
        </div>
      ) : null}
      {step === 3 ? (
        <div className="mt-3 space-y-3">
          <div>
            <label>Channels</label>
            <div className="flex flex-wrap gap-1.5">
              {CHANNELS.map((ch) => (
                <button key={ch} type="button" aria-pressed={channels.includes(ch)}
                  onClick={() => setChannels((cs) => (cs.includes(ch) ? cs.filter((x) => x !== ch) : [...cs, ch]))}
                  className={`min-h-9 rounded-full px-3.5 text-sm font-medium transition-all duration-150 ${channels.includes(ch) ? "bg-[var(--accent)] font-semibold text-white shadow-[0_4px_12px_rgba(0,126,166,0.3)]" : "bg-[var(--surface-2)] text-[var(--dim)] hover:text-[var(--text)]"}`}>
                  {ch}
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Content language">
              <select aria-label="Content language" value={language} onChange={(e) => setLanguage(e.target.value)}>
                {["English", "Urdu", "Roman Urdu", "Arabic", "Hindi", "Spanish", "French"].map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </Field>
            <Field label="First suggested date">
              <input type="date" aria-label="Campaign start date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </Field>
          </div>
          <span className="flex flex-wrap gap-2">
            <Btn variant="soft" onClick={() => setStep(2)}>← Back</Btn>
            <Btn variant="primary" onClick={() => {
              if (channels.length === 0) { setErr("Pick at least one channel."); return; }
              setErr(null);
              create.mutate();
            }} disabled={!canCreate || create.isPending}
              disabledReason={!canCreate ? `Role "${member.role}" cannot create campaigns` : undefined}>
              {create.isPending ? "Creating…" : "Create campaign"}
            </Btn>
          </span>
          <p className="text-xs text-[var(--dim)]">After creating, open the campaign and run the plan generator — it is rule-based (clearly labeled in the app) because no AI model is configured in this workspace.</p>
        </div>
      ) : null}
    </Card>
  );
}

function CampaignDetail({ workspaceId: _workspaceId, member, detail, onBack, onOpenStudio }: {
  workspaceId: number;
  member: Member;
  detail: ApiResponse<typeof api, "getCampaign">;
  onBack: () => void;
  onOpenStudio: (deliverableId: number, kind: string) => void;
}) {
  const queryClient = useQueryClient();
  const { campaign, deliverables } = detail;
  const [err, setErr] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ headline: "", caption: "", cta: "", suggestedDate: "" });

  const generate = useMutation({
    mutationFn: () => api.generatePlan({ memberId: member.id, campaignId: campaign.id }),
    onSuccess: (res) => {
      setNotice(`Plan generated: ${res.deliverableCount} deliverables with a first editable version each (rule-based generator — not generative AI).`);
      void queryClient.invalidateQueries({ queryKey: ["campaign", campaign.id] });
      void queryClient.invalidateQueries({ queryKey: ["bootstrap"] });
    },
    onError: (e) => setErr(e instanceof Error ? e.message : "Plan generation failed."),
  });
  const updateDel = useMutation({
    mutationFn: () => api.updateDeliverable({ memberId: member.id, deliverableId: editingId!, ...editForm }),
    onSuccess: () => {
      setEditingId(null);
      void queryClient.invalidateQueries({ queryKey: ["campaign", campaign.id] });
    },
    onError: (e) => setErr(e instanceof Error ? e.message : "Could not update the deliverable."),
  });

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <Btn variant="ghost" onClick={onBack}>← All campaigns</Btn>
        <h2 className="font-display text-xl font-bold">{campaign.name}</h2>
        <Badge tone={statusTone(campaign.status)}>{campaign.status.replace("_", " ")}</Badge>
      </div>
      <Card className="mt-3">
        <div className="grid gap-2 text-sm sm:grid-cols-2">
          <p><span className="text-[var(--dim)]">Objective:</span> {campaign.objective}</p>
          <p><span className="text-[var(--dim)]">Offer:</span> {campaign.offer}</p>
          <p><span className="text-[var(--dim)]">Audience:</span> {campaign.audience}</p>
          <p><span className="text-[var(--dim)]">Language:</span> {campaign.language} · <span className="text-[var(--dim)]">Starts:</span> {campaign.startDate}</p>
          <p><span className="text-[var(--dim)]">Channels:</span> {campaign.channels.join(", ")}</p>
          <p><span className="text-[var(--dim)]">Brand:</span> kit #{campaign.brandKitId} · version {campaign.brandVersion.versionNo}</p>
          {campaign.constraintsText ? <p className="sm:col-span-2"><span className="text-[var(--dim)]">Constraints:</span> {campaign.constraintsText}</p> : null}
        </div>
      </Card>
      <div className="mt-3 space-y-2">
        <ErrorNote message={err} />
        {notice ? <p className="rounded-[10px] border border-[rgba(21,128,61,0.4)] bg-[rgba(21,128,61,0.07)] px-3.5 py-2.5 text-sm font-medium text-[var(--ok)]">{notice}</p> : null}
      </div>

      {deliverables.length === 0 ? (
        <Card className="mt-4">
          <h3 className="font-display text-base font-bold">Campaign plan</h3>
          <p className="mt-1 max-w-2xl text-sm text-[var(--dim)]">
            Generate the structured plan: one deliverable set per channel — each with channel, format, headline, caption, CTA,
            suggested date and template — plus a first editable writing/design version for each.
          </p>
          <p className="mt-2 flex items-center gap-2 text-sm">
            <Badge tone="ai">Rule-based generator</Badge>
            <span className="text-[var(--dim)]">No AI model is configured in this workspace, so the plan is built from your brief + brand kit by deterministic templates. It is never presented as generative AI.</span>
          </p>
          <div className="mt-3">
            <Btn variant="ai" onClick={() => { setErr(null); generate.mutate(); }} disabled={generate.isPending}>
              {generate.isPending ? "Generating…" : "Generate campaign plan"}
            </Btn>
          </div>
        </Card>
      ) : (
        <div className="mt-4 space-y-3">
          <h3 className="font-display text-base font-bold">Deliverables ({deliverables.length})</h3>
          {deliverables.map((d) => {
            const latest = d.revisions[d.revisions.length - 1];
            return (
              <Card key={d.id}>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display font-bold">{d.channel} · {d.format}</p>
                  <Badge tone={d.kind === "design" ? "violet" : "dim"}>{d.kind === "design" ? `Design · ${d.preset.replace("x", "×")}` : "Text"}</Badge>
                  <Badge tone={statusTone(d.status)}>{d.status.replace("_", " ")}</Badge>
                  <span className="font-mono2 text-xs text-[var(--dim)]">{d.suggestedDate}{d.templateId ? ` · template #${d.templateId}` : ""}</span>
                  <span className="ml-auto flex gap-1.5">
                    <Btn variant="ghost" onClick={() => {
                      setEditingId(editingId === d.id ? null : d.id);
                      setEditForm({ headline: d.headline, caption: d.caption, cta: d.cta, suggestedDate: d.suggestedDate });
                    }}>Edit plan fields</Btn>
                    <Btn variant="primary" onClick={() => onOpenStudio(d.id, d.kind)}>
                      {d.kind === "design" ? "Open Design Studio" : "Open Writing Studio"}
                    </Btn>
                  </span>
                </div>
                <p className="mt-2 text-sm"><strong>{d.headline}</strong></p>
                <p className="mt-0.5 text-sm text-[var(--dim)]">{d.caption}</p>
                <p className="mt-0.5 text-sm"><span className="text-[var(--dim)]">CTA:</span> {d.cta}</p>
                {latest ? (
                  <p className="mt-1 font-mono2 text-xs text-[var(--dim)]">
                    Latest: v{latest.versionNo} · {latest.status} · hash {latest.contentHash.slice(0, 10)}… · by {latest.createdBy}
                  </p>
                ) : null}
                {editingId === d.id ? (
                  <div className="mt-3 grid gap-3 border-t border-[var(--border)] pt-3 sm:grid-cols-2">
                    <Field label="Headline">
                      <input {...FIELDS.updateDeliverable.headline} aria-label="Deliverable headline" value={editForm.headline} onChange={(e) => setEditForm({ ...editForm, headline: e.target.value })} />
                    </Field>
                    <Field label="CTA">
                      <input {...FIELDS.updateDeliverable.cta} aria-label="Deliverable CTA" value={editForm.cta} onChange={(e) => setEditForm({ ...editForm, cta: e.target.value })} />
                    </Field>
                    <Field label="Caption">
                      <textarea {...FIELDS.updateDeliverable.caption} aria-label="Deliverable caption" rows={2} value={editForm.caption} onChange={(e) => setEditForm({ ...editForm, caption: e.target.value })} />
                    </Field>
                    <Field label="Suggested date">
                      <input type="date" aria-label="Deliverable suggested date" value={editForm.suggestedDate} onChange={(e) => setEditForm({ ...editForm, suggestedDate: e.target.value })} />
                    </Field>
                    <span>
                      <Btn variant="primary" onClick={() => { setErr(null); updateDel.mutate(); }} disabled={updateDel.isPending}>
                        {updateDel.isPending ? "Saving…" : "Save plan fields"}
                      </Btn>
                    </span>
                  </div>
                ) : null}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* --------------------------------- Roadmap ---------------------------------- */

function Roadmap() {
  const items: { name: string; phase: string; note: string }[] = [
    { name: "Video Studio", phase: "P1–P2", note: "Multi-track timeline, trim/split, captions, queued MP4 render via FFmpeg workers." },
    { name: "Audio Studio", phase: "P1–P2", note: "Waveform editing, voiceover recording, licensed TTS, WAV/MP3 export." },
    { name: "AI image generation", phase: "P1", note: "Optional local/provider model with prompt history, seed/model metadata and rights review. Not faked in P0." },
    { name: "Animation Studio", phase: "P2", note: "Keyframes, easing, animated text and reusable intro/outro." },
    { name: "Publishing Studio", phase: "P1", note: "Content calendar, account authorization, scheduling and provider status. P0 delivery is manual via ZIP export." },
    { name: "Creator analytics", phase: "P2", note: "Authorized account metrics only — no invented analytics." },
    { name: "AI video", phase: "P2", note: "Text-to-video adapter with resource limits and human approval." },
  ];
  return (
    <div className="space-y-4">
      <h2 className="font-display text-xl font-bold">Roadmap — not in this P0 build</h2>
      <p className="max-w-2xl text-sm text-[var(--dim)]">
        These studios are part of the Creator Engine blueprint but deliberately not built in P0. They are shown here so the
        scope is honest — none of them is a working feature today, and nothing in this app pretends otherwise.
      </p>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <Card key={item.name}>
            <div className="flex items-center gap-2">
              <h3 className="font-display font-bold">{item.name}</h3>
              <Badge tone="warn">{item.phase} · Roadmap</Badge>
            </div>
            <p className="mt-1.5 text-sm text-[var(--dim)]">{item.note}</p>
            <div className="mt-3">
              <Btn variant="soft" disabled disabledReason="Roadmap item — scheduled after the P0 brief-to-export pipeline passes its gates.">
                Open {item.name}
              </Btn>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------- Ledger ---------------------------------- */

function Ledger() {
  const ledger = useQuery({ queryKey: ["ledger"], queryFn: () => api.getLedger({}) });
  return (
    <div className="space-y-4">
      <h2 className="font-display text-xl font-bold">P0 task ledger</h2>
      <p className="max-w-2xl text-sm text-[var(--dim)]">
        Every P0 requirement from the blueprint (pp.16–23) mapped to its build status. “Implemented” means the feature is
        built and wired to real data; deferred items are the P1/P2 roadmap.
      </p>
      {ledger.isPending ? <p className="text-sm text-[var(--dim)]">Loading ledger…</p> : null}
      <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_10px_28px_rgba(13,20,32,0.06)]">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead>
            <tr className="bg-[var(--surface-2)] text-[var(--dim)]">
              <th className="px-3 py-2 font-semibold">Requirement</th>
              <th className="px-3 py-2 font-semibold">Area</th>
              <th className="px-3 py-2 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {(ledger.data?.items ?? []).map((item, i) => (
              <tr key={i} className="border-t border-[var(--border)]">
                <td className="px-3 py-2">{item.requirement}</td>
                <td className="px-3 py-2 text-[var(--dim)]">{item.area}</td>
                <td className="px-3 py-2">
                  <Badge tone={item.status === "implemented" || item.status === "tested" ? "ok" : item.status === "deferred" ? "warn" : "dim"}>
                    {item.status}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
