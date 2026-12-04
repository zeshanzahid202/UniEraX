import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { actionFields } from "./fields";
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";
import { StatusBadge, formatDateTime, type Product } from "./shared";
import { Tilt } from "./tilt";
import { AgentsAdmin } from "./agents";
import { ResearchPanelAdmin, ServicesAdmin } from "./admin-services";
import { MeetingBookingForm } from "./bots";

const FIELDS = actionFields<typeof Actions>();

type WaitlistEntry = ApiResponse<typeof api, "adminListWaitlist">["entries"][number];
type Inquiry = ApiResponse<typeof api, "adminListInquiries">["entries"][number];
type ApiConnection = ApiResponse<typeof api, "adminListApiConnections">["connections"][number];
type Announcement = ApiResponse<typeof api, "adminListAnnouncements">["announcements"][number];
type TeamMemberAdmin = ApiResponse<typeof api, "adminListTeam">["members"][number];
type ResearchFieldAdmin = ApiResponse<typeof api, "adminListResearchFields">["fields"][number];

const TABS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "agents", label: "AI Agents · Legacy" },
  { id: "products", label: "Products" },
  { id: "services", label: "Services" },
  { id: "research", label: "Research Fields" },
  { id: "research-panel", label: "Research Panel" },
  { id: "team", label: "Team" },
  { id: "waitlist", label: "Waitlist" },
  { id: "inquiries", label: "Messages" },
  { id: "meetings", label: "Meetings" },
  { id: "apis", label: "API Connections" },
  { id: "updates", label: "Updates & Settings" },
] as const;

type TabId = (typeof TABS)[number]["id"];

function errText(e: unknown): string {
  return e instanceof Error ? e.message : "Something went wrong. Try again.";
}

function notifyError(message: string) {
  window.dispatchEvent(new CustomEvent("admin-error", { detail: message }));
}

function DeleteButton({
  label,
  onDelete,
  pending,
}: {
  label: string;
  onDelete: () => void;
  pending: boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="rounded-lg border border-[rgba(255,120,90,0.4)] px-3 py-1.5 text-xs font-bold text-[#ff9d7a]"
        aria-label={label}
      >
        Delete
      </button>
    );
  }
  return (
    <span className="inline-flex gap-1.5">
      <button
        type="button"
        disabled={pending}
        onClick={onDelete}
        className="rounded-lg bg-[#ff6b4a] px-3 py-1.5 text-xs font-bold text-[#1a0d08]"
        aria-label={`Confirm ${label}`}
      >
        {pending ? "Deleting…" : "Confirm delete"}
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="btn-ghost rounded-lg px-3 py-1.5 text-xs font-bold"
      >
        Cancel
      </button>
    </span>
  );
}

/* ---------------- dashboard ---------------- */

const FOCUS_AREAS: Array<{
  title: string;
  body: string;
  tab: TabId;
  cta: string;
}> = [
  {
    title: "Q-Safe Research",
    body: "The flagship research initiative — fully private, founder-only. Keep its public listing at launch level: status and waitlist sharp, research detail never public.",
    tab: "products",
    cta: "Manage Q-Safe listing →",
  },
  {
    title: "Digital Marketplace",
    body: "The store opens with real products only, one by one. Products you publish here are what the marketplace will sell — nothing goes live before it is ready.",
    tab: "products",
    cta: "Manage products →",
  },
  {
    title: "Client Projects",
    body: "Services fund the ecosystem while products cook. Every project inquiry from the website lands in Messages — answer fast, win the project.",
    tab: "inquiries",
    cta: "Open messages →",
  },
];

function Dashboard({
  onNavigate,
  onOpenBots,
}: {
  onNavigate: (tab: TabId) => void;
  onOpenBots: () => void;
}) {
  const stats = useQuery({
    queryKey: ["admin-stats"],
    queryFn: () => api.getAdminStats({}),
  });
  const wl = useQuery({
    queryKey: ["admin-waitlist"],
    queryFn: () => api.adminListWaitlist({ limit: 200 }),
  });
  const inq = useQuery({
    queryKey: ["admin-inquiries"],
    queryFn: () => api.adminListInquiries({ limit: 200 }),
  });

  const s = stats.data;
  const cards = s
    ? [
        { label: "AIX-650 Bots", value: s.bots_total, sub: `draft registry · ${s.bots_pending_approval} commands awaiting your approval` },
        { label: "AI Agents (legacy)", value: s.agents_total, sub: `superseded roster · ${s.agent_tasks_queued} commands open` },
        { label: "Products", value: s.products_total, sub: `${s.products_live} live` },
        { label: "Research fields", value: s.research_fields_total, sub: `${s.research_active} active` },
        { label: "Team members", value: s.team_total, sub: "solar-system section" },
        { label: "Waitlist signups", value: s.waitlist_total, sub: `${s.waitlist_new} new` },
        { label: "Messages", value: s.inquiries_total, sub: `${s.inquiries_new} unread` },
        { label: "API connections", value: s.apis_total, sub: `${s.apis_connected} connected` },
        { label: "Services", value: s.services_total, sub: "the full public catalog — edit in Services" },
        { label: "Research collaborators", value: s.collaborators_total, sub: "Q-Safe community — Research Panel" },
      ]
    : [];

  return (
    <div>
      {stats.isPending ? (
        <p className="text-sm text-[var(--dim)]">Loading dashboard…</p>
      ) : stats.error ? (
        <p className="text-sm font-semibold text-[#ff9d7a]">{errText(stats.error)}</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {cards.map((c) => (
            <Tilt key={c.label} max={8} className="h-full rounded-2xl">
              <div className="glass h-full rounded-2xl p-4">
                <p className="font-display text-2xl font-bold text-[#ffc300]">{c.value}</p>
                <p className="mt-1 text-sm font-bold">{c.label}</p>
                <p className="text-xs text-[var(--dim)]">{c.sub}</p>
              </div>
            </Tilt>
          ))}
        </div>
      )}

      <div className="mt-7">
        <h3 className="font-display text-3d text-base font-bold">Main focus right now</h3>
        <p className="mt-1 text-sm text-[var(--dim)]">
          The founder's three priorities — Q-Safe, the Marketplace, and winning client projects.
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {FOCUS_AREAS.map((f, i) => (
            <Tilt key={f.title} max={8} className="h-full rounded-3xl">
              <article className={`flex h-full flex-col rounded-3xl p-5 ${i === 0 ? "glass-gold" : "glass"}`}>
                <p className="font-display text-xs font-bold text-[#ffc300]">FOCUS 0{i + 1}</p>
                <h4 className="font-display mt-2 text-sm font-bold">{f.title}</h4>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--dim)]">{f.body}</p>
                <button
                  type="button"
                  onClick={() => onNavigate(f.tab)}
                  className="mt-4 self-start text-sm font-bold text-[#ffc300]"
                >
                  {f.cta}
                </button>
              </article>
            </Tilt>
          ))}
        </div>
      </div>

      <div className="glass mt-6 rounded-3xl p-5">
        <h3 className="font-display text-sm font-bold">Quick actions</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={onOpenBots} className="btn-sig rounded-xl px-4 py-2.5 text-sm">
            Open the Bots Workspace — AIX-650
          </button>
          <button type="button" onClick={() => onNavigate("agents")} className="btn-gold rounded-xl px-4 py-2.5 text-sm">
            Command the agent team (legacy)
          </button>
          <button type="button" onClick={() => onNavigate("products")} className="btn-ghost rounded-xl px-4 py-2.5 text-sm font-bold">
            + Add / launch a product
          </button>
          <button type="button" onClick={() => onNavigate("waitlist")} className="btn-ghost rounded-xl px-4 py-2.5 text-sm font-bold">
            Review waitlist
          </button>
          <button type="button" onClick={() => onNavigate("inquiries")} className="btn-ghost rounded-xl px-4 py-2.5 text-sm font-bold">
            Answer messages
          </button>
          <button type="button" onClick={() => onNavigate("apis")} className="btn-ghost rounded-xl px-4 py-2.5 text-sm font-bold">
            Register an API
          </button>
          <button type="button" onClick={() => onNavigate("updates")} className="btn-ghost rounded-xl px-4 py-2.5 text-sm font-bold">
            Post an update
          </button>
          <button type="button" onClick={() => onNavigate("services")} className="btn-ghost rounded-xl px-4 py-2.5 text-sm font-bold">
            Edit services
          </button>
          <button type="button" onClick={() => onNavigate("research-panel")} className="btn-ghost rounded-xl px-4 py-2.5 text-sm font-bold">
            Research Panel — collaborators
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <div className="glass rounded-3xl p-5">
          <h3 className="font-display text-sm font-bold">Latest waitlist signups</h3>
          {wl.data && wl.data.entries.length > 0 ? (
            <ul className="mt-3 space-y-2.5">
              {wl.data.entries.slice(0, 5).map((e) => (
                <li key={e.id} className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="min-w-0">
                    <span className="font-semibold">{e.name}</span>{" "}
                    <span className="text-[var(--dim)]">· {e.interest}</span>
                  </span>
                  <span className="shrink-0 text-xs text-[var(--dim)]">
                    {formatDateTime(e.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-[var(--dim)]">
              No signups yet — they will appear here as people join.
            </p>
          )}
        </div>
        <div className="glass rounded-3xl p-5">
          <h3 className="font-display text-sm font-bold">Latest messages</h3>
          {inq.data && inq.data.entries.length > 0 ? (
            <ul className="mt-3 space-y-2.5">
              {inq.data.entries.slice(0, 5).map((e) => (
                <li key={e.id} className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate">
                    <span className="font-semibold">{e.name}</span>{" "}
                    <span className="text-[var(--dim)]">
                      · {e.subject || e.message.slice(0, 40)}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-[var(--dim)]">
                    {formatDateTime(e.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-[var(--dim)]">
              No messages yet — contact-form submissions will appear here.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- products ---------------- */

function ProductEditor({
  product,
  onDone,
}: {
  product: Product | null;
  onDone: () => void;
}) {
  const queryClient = useQueryClient();
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [name, setName] = useState(product?.name ?? "");
  const [tagline, setTagline] = useState(product?.tagline ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [category, setCategory] = useState(product?.category ?? "Software");
  const [status, setStatus] = useState<Product["status"]>(product?.status ?? "coming_soon");
  const [audience, setAudience] = useState(product?.audience ?? "");
  const [priceLabel, setPriceLabel] = useState(product?.price_label ?? "");
  const [featuresText, setFeaturesText] = useState((product?.features ?? []).join("\n"));
  const [imageKey, setImageKey] = useState(product?.image_key ?? "");
  const [sortOrder, setSortOrder] = useState(String(product?.sort_order ?? 0));
  const [isPublished, setIsPublished] = useState(product?.is_published ?? true);
  const [error, setError] = useState("");

  const save = useMutation({
    mutationFn: async () =>
      await api.upsertProduct({
        ...(product ? { id: product.id } : {}),
        slug: slug.trim(),
        name: name.trim(),
        tagline: tagline.trim(),
        description: description.trim(),
        category: category.trim() || "Software",
        status,
        audience: audience.trim(),
        price_label: priceLabel.trim(),
        features: featuresText
          .split("\n")
          .map((f) => f.trim())
          .filter(Boolean),
        image_key: imageKey,
        sort_order: Number.parseInt(sortOrder, 10) || 0,
        is_published: isPublished,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      void queryClient.invalidateQueries({ queryKey: ["products"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      onDone();
    },
    onError: (e) => setError(errText(e)),
  });

  function submit(ev: FormEvent) {
    ev.preventDefault();
    if (!slug.trim()) return setError("Slug is required.");
    if (!name.trim()) return setError("Name is required.");
    save.mutate();
  }

  return (
    <form onSubmit={submit} className="glass-gold rounded-3xl p-5" noValidate>
      <h3 className="font-display text-sm font-bold">
        {product ? `Edit — ${product.name}` : "Add a new product"}
      </h3>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="pe-name" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Name</label>
          <input id="pe-name" className="field" value={name} onChange={(e) => setName(e.target.value)} {...FIELDS.upsertProduct.name} />
        </div>
        <div>
          <label htmlFor="pe-slug" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Slug (URL id)</label>
          <input id="pe-slug" className="field" placeholder="my-product" value={slug} onChange={(e) => setSlug(e.target.value)} {...FIELDS.upsertProduct.slug} />
        </div>
        <div>
          <label htmlFor="pe-tagline" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Tagline</label>
          <input id="pe-tagline" className="field" value={tagline} onChange={(e) => setTagline(e.target.value)} {...FIELDS.upsertProduct.tagline} />
        </div>
        <div>
          <label htmlFor="pe-category" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Category</label>
          <input id="pe-category" className="field" value={category} onChange={(e) => setCategory(e.target.value)} {...FIELDS.upsertProduct.category} />
        </div>
        <div>
          <label htmlFor="pe-status" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Status</label>
          <select id="pe-status" className="field" value={status} onChange={(e) => setStatus(e.target.value as Product["status"])} aria-label="Product status">
            <option value="coming_soon">Coming Soon</option>
            <option value="in_development">In Development</option>
            <option value="research">Research</option>
            <option value="live">Live</option>
          </select>
        </div>
        <div>
          <label htmlFor="pe-image" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Visual</label>
          <select id="pe-image" className="field" value={imageKey} onChange={(e) => setImageKey(e.target.value)} aria-label="Product visual">
            <option value="">None</option>
            <option value="business-os">Glass dashboard (Business OS)</option>
            <option value="creator-engine">Glass play prism (Creator Engine)</option>
            <option value="q-safe">Quantum shield (Q-Safe)</option>
            <option value="marketplace">Glass storefront (Marketplace)</option>
          </select>
        </div>
        <div>
          <label htmlFor="pe-audience" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Built for (audience)</label>
          <input id="pe-audience" className="field" value={audience} onChange={(e) => setAudience(e.target.value)} {...FIELDS.upsertProduct.audience} />
        </div>
        <div>
          <label htmlFor="pe-price" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Pricing label (blank = “Announced at launch”)</label>
          <input id="pe-price" className="field" placeholder="e.g. From $19/mo — only when genuinely set" value={priceLabel} onChange={(e) => setPriceLabel(e.target.value)} {...FIELDS.upsertProduct.price_label} />
        </div>
        <div>
          <label htmlFor="pe-sort" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Sort order</label>
          <input id="pe-sort" className="field" inputMode="numeric" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} {...FIELDS.upsertProduct.sort_order} />
        </div>
      </div>
      <div className="mt-3">
        <label htmlFor="pe-desc" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Description</label>
        <textarea id="pe-desc" className="field" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} {...FIELDS.upsertProduct.description} />
      </div>
      <div className="mt-3">
        <label htmlFor="pe-features" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Features — one per line (max 16)</label>
        <textarea id="pe-features" className="field" rows={5} value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} />
      </div>
      <label className="mt-3 flex min-h-9 cursor-pointer items-center gap-2.5 text-sm font-semibold">
        <input
          type="checkbox"
          checked={isPublished}
          onChange={(e) => setIsPublished(e.target.checked)}
          className="h-5 w-5 accent-[#ffc300]"
          aria-label="Published on the public site"
        />
        Published on the public site
      </label>
      {error ? <p role="alert" className="mt-3 text-sm font-semibold text-[#ff9d7a]">{error}</p> : null}
      <div className="mt-4 flex gap-2">
        <button type="submit" disabled={save.isPending} className="btn-gold rounded-xl px-5 py-2.5 text-sm">
          {save.isPending ? "Saving…" : product ? "Save changes" : "Add product"}
        </button>
        <button type="button" onClick={onDone} className="btn-ghost rounded-xl px-5 py-2.5 text-sm font-semibold">
          Cancel
        </button>
      </div>
    </form>
  );
}

function ProductsAdmin() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);
  const list = useQuery({
    queryKey: ["admin-products"],
    queryFn: () => api.adminListProducts({}),
  });

  const del = useMutation({
    mutationFn: async (id: number) => await api.deleteProduct({ id }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      void queryClient.invalidateQueries({ queryKey: ["products"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (e) => notifyError(errText(e)),
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--dim)]">
          Products here appear on the public site instantly. Launch a product by
          setting its status to <strong className="text-[var(--text)]">Live</strong>.
        </p>
        <button
          type="button"
          onClick={() => { setCreating(true); setEditing(null); }}
          className="btn-gold rounded-xl px-4 py-2 text-sm"
        >
          + Add product
        </button>
      </div>

      {(creating || editing) && (
        <div className="mt-4">
          <ProductEditor
            key={editing?.id ?? "new"}
            product={editing}
            onDone={() => { setCreating(false); setEditing(null); }}
          />
        </div>
      )}

      {list.isPending ? (
        <p className="mt-5 text-sm text-[var(--dim)]">Loading products…</p>
      ) : list.error ? (
        <p className="mt-5 text-sm font-semibold text-[#ff9d7a]">{errText(list.error)}</p>
      ) : (
        <div className="mt-5 space-y-3">
          {list.data.products.map((p) => (
            <article key={p.id} className="glass flex flex-wrap items-center gap-3 rounded-2xl p-4">
              <div className="min-w-0 flex-1 basis-56">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-sm font-bold">{p.name}</h3>
                  <StatusBadge status={p.status} />
                  {!p.is_published ? (
                    <span className="rounded-full border border-[rgba(255,255,255,0.25)] px-2 py-0.5 text-[11px] font-bold text-[var(--dim)]">
                      Hidden
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 truncate text-xs text-[var(--dim)]">
                  /{p.slug} · {p.category} · {p.waitlist_count} on waitlist
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => { setEditing(p); setCreating(false); }}
                  className="btn-ghost rounded-lg px-3.5 py-1.5 text-xs font-bold"
                  aria-label={`Edit ${p.name}`}
                >
                  Edit
                </button>
                <DeleteButton
                  label={`Delete ${p.name}`}
                  pending={del.isPending}
                  onDelete={() => del.mutate(p.id)}
                />
              </div>
            </article>
          ))}
          {list.data.products.length === 0 ? (
            <p className="text-sm text-[var(--dim)]">No products yet. Add the first one.</p>
          ) : null}
        </div>
      )}
    </div>
  );
}

/* ---------------- waitlist ---------------- */

function WaitlistAdmin() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("all");
  const list = useQuery({
    queryKey: ["admin-waitlist"],
    queryFn: () => api.adminListWaitlist({ limit: 500 }),
  });

  const setStatus = useMutation({
    mutationFn: async (args: { id: number; status: WaitlistEntry["status"] }) =>
      await api.setWaitlistStatus(args),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-waitlist"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      void queryClient.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (e) => notifyError(errText(e)),
  });
  const del = useMutation({
    mutationFn: async (id: number) => await api.deleteWaitlistEntry({ id }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-waitlist"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (e) => notifyError(errText(e)),
  });

  const entries = list.data?.entries ?? [];
  const interests = ["all", ...Array.from(new Set(entries.map((e) => e.interest)))];
  const shown = filter === "all" ? entries : entries.filter((e) => e.interest === filter);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="wl-filter" className="text-sm font-semibold text-[var(--dim)]">
          Filter by interest
        </label>
        <select
          id="wl-filter"
          className="field w-auto"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label="Filter waitlist by interest"
        >
          {interests.map((i) => (
            <option key={i} value={i}>
              {i === "all" ? "All signups" : i}
            </option>
          ))}
        </select>
        <span className="text-sm text-[var(--dim)]">{shown.length} shown</span>
      </div>

      {list.isPending ? (
        <p className="mt-5 text-sm text-[var(--dim)]">Loading waitlist…</p>
      ) : list.error ? (
        <p className="mt-5 text-sm font-semibold text-[#ff9d7a]">{errText(list.error)}</p>
      ) : shown.length === 0 ? (
        <div className="glass mt-5 rounded-3xl p-8 text-center">
          <p className="font-display text-sm font-bold">No signups here yet</p>
          <p className="mt-2 text-sm text-[var(--dim)]">
            When someone joins from the website, they appear in this list.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {shown.map((e) => (
            <article key={e.id} className="glass rounded-2xl p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-bold">{e.name}</p>
                  <p className="text-sm text-[#ffc300]">{e.email}</p>
                  <p className="mt-0.5 text-xs text-[var(--dim)]">
                    Interested in: <strong className="text-[var(--text)]">{e.interest}</strong> ·{" "}
                    {formatDateTime(e.created_at)}
                  </p>
                  {e.note ? (
                    <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">“{e.note}”</p>
                  ) : null}
                </div>
                <div className="flex items-center gap-2">
                  <select
                    className="field w-auto py-1.5 text-xs"
                    value={e.status}
                    onChange={(ev) =>
                      setStatus.mutate({ id: e.id, status: ev.target.value as WaitlistEntry["status"] })
                    }
                    aria-label={`Status for ${e.name}`}
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="archived">Archived</option>
                  </select>
                  <DeleteButton
                    label={`Delete signup from ${e.name}`}
                    pending={del.isPending}
                    onDelete={() => del.mutate(e.id)}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------- inquiries ---------------- */

function InquiriesAdmin() {
  const queryClient = useQueryClient();
  const list = useQuery({
    queryKey: ["admin-inquiries"],
    queryFn: () => api.adminListInquiries({ limit: 500 }),
  });

  const setStatus = useMutation({
    mutationFn: async (args: { id: number; status: Inquiry["status"] }) =>
      await api.setInquiryStatus(args),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-inquiries"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (e) => notifyError(errText(e)),
  });
  const del = useMutation({
    mutationFn: async (id: number) => await api.deleteInquiry({ id }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-inquiries"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (e) => notifyError(errText(e)),
  });
  const resend = useMutation({
    mutationFn: async (id: number) => await api.resendInquiryEmail({ id }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-inquiries"] });
    },
    onError: (e) => notifyError(errText(e)),
  });

  const entries = list.data?.entries ?? [];

  return (
    <div>
      {list.isPending ? (
        <p className="text-sm text-[var(--dim)]">Loading messages…</p>
      ) : list.error ? (
        <p className="text-sm font-semibold text-[#ff9d7a]">{errText(list.error)}</p>
      ) : entries.length === 0 ? (
        <div className="glass rounded-3xl p-8 text-center">
          <p className="font-display text-sm font-bold">No messages yet</p>
          <p className="mt-2 text-sm text-[var(--dim)]">
            Contact-form submissions from the website will appear here — and
            every one is also emailed straight to zeshanzahid202@gmail.com.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map((e) => (
            <article key={e.id} className="glass rounded-2xl p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1 basis-64">
                  <p className="font-bold">
                    {e.name}{" "}
                    <span className="text-sm font-semibold text-[#ffc300]">{e.email}</span>
                  </p>
                  {e.subject ? (
                    <p className="mt-0.5 text-sm font-semibold">{e.subject}</p>
                  ) : null}
                  <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-wrap text-[var(--dim)]">
                    {e.message}
                  </p>
                  <p className="mt-2 text-xs text-[var(--dim)]">{formatDateTime(e.created_at)}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {e.email_status === "sent" ? (
                      <span className="rounded-full border border-[rgba(0,217,255,0.5)] bg-[rgba(0,217,255,0.08)] px-2.5 py-1 text-[11px] font-bold text-[var(--signature)]">
                        ✉ Emailed to zeshanzahid202@gmail.com
                        {e.emailed_at ? ` · ${formatDateTime(e.emailed_at)}` : ""}
                      </span>
                    ) : e.email_status === "queued" ? (
                      <span className="rounded-full border border-[rgba(255,195,0,0.45)] bg-[rgba(255,195,0,0.08)] px-2.5 py-1 text-[11px] font-bold text-[#ffc300]">
                        Email queued — being sent to your inbox…
                      </span>
                    ) : (
                      <>
                        <span className="rounded-full border border-[rgba(255,138,112,0.6)] bg-[rgba(255,110,80,0.08)] px-2.5 py-1 text-[11px] font-bold text-[#ffab97]">
                          {e.email_status === "failed"
                            ? "Email delivery failed"
                            : "Not emailed — saved before email delivery was connected"}
                        </span>
                        <button
                          type="button"
                          disabled={resend.isPending}
                          onClick={() => resend.mutate(e.id)}
                          className="btn-ghost rounded-lg px-3 py-1.5 text-[11px] font-bold"
                          aria-label={`Email this message from ${e.name} to zeshanzahid202@gmail.com`}
                        >
                          {resend.isPending ? "Sending…" : "Email it to my inbox"}
                        </button>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    className="field w-auto py-1.5 text-xs"
                    value={e.status}
                    onChange={(ev) =>
                      setStatus.mutate({ id: e.id, status: ev.target.value as Inquiry["status"] })
                    }
                    aria-label={`Status for message from ${e.name}`}
                  >
                    <option value="new">New</option>
                    <option value="replied">Replied</option>
                    <option value="closed">Closed</option>
                  </select>
                  <DeleteButton
                    label={`Delete message from ${e.name}`}
                    pending={del.isPending}
                    onDelete={() => del.mutate(e.id)}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------- meetings ----------------
   Meeting bookings are inquiries with subject "Meeting — <topic>",
   saved by the bookMeeting action and emailed to the founder's inbox
   through the same delivery flow as the contact form. This tab is the
   founder's view of them (they also appear in Messages), plus the
   booking form itself so he can book on someone's behalf. A booking is
   a REQUEST — the founder confirms the final time by email; no
   calendar invite or call is created by this page. */

function MeetingsAdmin() {
  const inquiries = useQuery({
    queryKey: ["admin-inquiries"],
    queryFn: () => api.adminListInquiries({}),
  });
  const meetings = (inquiries.data?.entries ?? []).filter((e) =>
    e.subject.startsWith("Meeting —"),
  );

  return (
    <div className="grid gap-4">
      <div className="glass-gold rounded-3xl p-5 sm:p-6">
        <p className="deck-kicker">Meetings · Founder only</p>
        <h2 className="font-display text-3d mt-2 text-lg font-bold sm:text-xl">
          Book a meeting — <span className="sig-text">and every booking lands here</span>
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--dim)]">
          Booking a meeting saves it as a message and emails it straight
          to your inbox (zeshanzahid202@gmail.com) through the same
          delivery flow as the contact form. Bookings also appear under
          Messages. A booking is a request — you confirm the final time
          by email; this page creates no calendar invite and places no
          call.
        </p>
      </div>

      <MeetingBookingForm />

      <div className="glass rounded-3xl p-5 sm:p-6">
        <h3 className="font-display text-base font-bold">
          Meeting requests {meetings.length > 0 ? `· ${meetings.length}` : ""}
        </h3>
        {inquiries.isPending ? (
          <p className="mt-3 text-sm text-[var(--dim)]">Loading meeting requests…</p>
        ) : inquiries.error ? (
          <p role="alert" className="mt-3 text-sm font-semibold text-[#ff9d7a]">
            {inquiries.error instanceof Error
              ? inquiries.error.message
              : "Meeting requests couldn't load. Try again."}
          </p>
        ) : meetings.length === 0 ? (
          <p className="mt-3 text-sm text-[var(--dim)]">
            No meeting has been booked yet. Bookings made here or in the
            Bots Workspace → Meet &amp; Call appear in this list.
          </p>
        ) : (
          <div className="mt-4 grid gap-3">
            {meetings.map((e) => (
              <article
                key={e.id}
                className="rounded-2xl border border-[rgba(255,255,255,0.09)] bg-[rgba(255,255,255,0.03)] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-display text-sm font-bold">
                      {e.subject.replace(/^Meeting — /, "")}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--dim)]">
                      {e.name} · {e.email} · booked {formatDateTime(e.created_at)}
                    </p>
                  </div>
                  {e.email_status === "sent" ? (
                    <span className="rounded-full border border-[rgba(0,217,255,0.5)] bg-[rgba(0,217,255,0.08)] px-2.5 py-1 text-[11px] font-bold text-[var(--signature)]">
                      Emailed to your inbox
                      {e.emailed_at ? ` · ${formatDateTime(e.emailed_at)}` : ""}
                    </span>
                  ) : e.email_status === "queued" ? (
                    <span className="rounded-full border border-[rgba(255,195,0,0.45)] bg-[rgba(255,195,0,0.08)] px-2.5 py-1 text-[11px] font-bold text-[#ffc300]">
                      Email queued — being sent to your inbox…
                    </span>
                  ) : (
                    <span className="rounded-full border border-[rgba(255,138,112,0.6)] bg-[rgba(255,110,80,0.08)] px-2.5 py-1 text-[11px] font-bold text-[#ffab97]">
                      {e.email_status === "failed"
                        ? "Email delivery failed — re-send it from Messages"
                        : "Not emailed — manage it from Messages"}
                    </span>
                  )}
                </div>
                <p className="mt-2.5 text-sm leading-relaxed whitespace-pre-wrap text-[var(--dim)]">
                  {e.message}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- API connections ---------------- */

const API_STATUS_META: Record<ApiConnection["status"], { label: string; classes: string }> = {
  not_connected: {
    label: "Available — not connected",
    classes: "border-[rgba(255,255,255,0.3)] text-[var(--dim)] bg-[rgba(255,255,255,0.05)]",
  },
  planned: {
    label: "Planned",
    classes: "border-[rgba(255,195,0,0.45)] text-[#ffc300] bg-[rgba(255,195,0,0.08)]",
  },
  connected: {
    label: "Connected",
    classes: "border-[rgba(16,185,129,0.5)] text-[#34d399] bg-[rgba(16,185,129,0.08)]",
  },
};

/* The API architecture (founder's rule, finalised 1 Dec 2026): the
   registry holds ONLY UniEraX's own APIs and own local engines —
   built-in, unlimited, zero third-party dependency. No external API is
   used at all (Google/Gemini removed entirely); there is no external
   adapter layer. Capabilities that cannot exist in independent mode are
   labelled as such, with their local alternative in the entry's notes. */
function layerOf(c: ApiConnection): { rank: number; label: string; classes: string } {
  if (c.provider === "UniEraX Own API")
    return { rank: 0, label: "UniEraX Own API", classes: "border-[#ffc300] bg-[#ffc300] text-[#171106]" };
  if (c.provider === "UniEraX Own Engine (local)")
    return { rank: 1, label: "Own Engine — Local", classes: "border-[rgba(31,169,127,0.6)] bg-[rgba(31,169,127,0.12)] text-[var(--signature)]" };
  if (c.provider === "Independent Mode — Not Available")
    return { rank: 2, label: "Not available in independent mode", classes: "border-[rgba(255,138,112,0.6)] bg-[rgba(255,110,80,0.08)] text-[#ffab97]" };
  return { rank: 3, label: "Registered entry", classes: "border-[rgba(255,255,255,0.25)] bg-[rgba(255,255,255,0.04)] text-[var(--dim)]" };
}

function ApiEditor({
  connection,
  onDone,
}: {
  connection: ApiConnection | null;
  onDone: () => void;
}) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(connection?.name ?? "");
  const [provider, setProvider] = useState(connection?.provider ?? "");
  const [purpose, setPurpose] = useState(connection?.purpose ?? "");
  const [baseUrl, setBaseUrl] = useState(connection?.base_url ?? "");
  const [docsUrl, setDocsUrl] = useState(connection?.docs_url ?? "");
  const [status, setStatus] = useState<ApiConnection["status"]>(connection?.status ?? "not_connected");
  const [notes, setNotes] = useState(connection?.notes ?? "");
  const [error, setError] = useState("");

  const save = useMutation({
    mutationFn: async () =>
      await api.upsertApiConnection({
        ...(connection ? { id: connection.id } : {}),
        name: name.trim(),
        provider: provider.trim(),
        purpose: purpose.trim(),
        base_url: baseUrl.trim(),
        docs_url: docsUrl.trim(),
        status,
        notes: notes.trim(),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-apis"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      onDone();
    },
    onError: (e) => setError(errText(e)),
  });

  function submit(ev: FormEvent) {
    ev.preventDefault();
    if (!name.trim()) return setError("Name is required.");
    save.mutate();
  }

  return (
    <form onSubmit={submit} className="glass-gold rounded-3xl p-5" noValidate>
      <h3 className="font-display text-sm font-bold">
        {connection ? `Edit — ${connection.name}` : "Register an API / service"}
      </h3>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="ae-name" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Name</label>
          <input id="ae-name" className="field" placeholder="e.g. Payments" value={name} onChange={(e) => setName(e.target.value)} {...FIELDS.upsertApiConnection.name} />
        </div>
        <div>
          <label htmlFor="ae-provider" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Provider</label>
          <input id="ae-provider" className="field" placeholder="e.g. Stripe, GitHub, OpenAI…" value={provider} onChange={(e) => setProvider(e.target.value)} {...FIELDS.upsertApiConnection.provider} />
        </div>
        <div>
          <label htmlFor="ae-base" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Base URL</label>
          <input id="ae-base" className="field" placeholder="https://api.example.com" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} {...FIELDS.upsertApiConnection.base_url} />
        </div>
        <div>
          <label htmlFor="ae-docs" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Docs URL</label>
          <input id="ae-docs" className="field" placeholder="https://…" value={docsUrl} onChange={(e) => setDocsUrl(e.target.value)} {...FIELDS.upsertApiConnection.docs_url} />
        </div>
        <div>
          <label htmlFor="ae-status" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Status</label>
          <select id="ae-status" className="field" value={status} onChange={(e) => setStatus(e.target.value as ApiConnection["status"])} aria-label="Connection status">
            <option value="not_connected">Not connected</option>
            <option value="planned">Planned</option>
            <option value="connected">Connected</option>
          </select>
        </div>
        <div>
          <label htmlFor="ae-purpose" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Purpose in UniEraX</label>
          <input id="ae-purpose" className="field" placeholder="What will this power?" value={purpose} onChange={(e) => setPurpose(e.target.value)} {...FIELDS.upsertApiConnection.purpose} />
        </div>
      </div>
      <div className="mt-3">
        <label htmlFor="ae-notes" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Notes (setup steps, where the key lives — never the key itself)</label>
        <textarea id="ae-notes" className="field" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} {...FIELDS.upsertApiConnection.notes} />
      </div>
      {error ? <p role="alert" className="mt-3 text-sm font-semibold text-[#ff9d7a]">{error}</p> : null}
      <div className="mt-4 flex gap-2">
        <button type="submit" disabled={save.isPending} className="btn-gold rounded-xl px-5 py-2.5 text-sm">
          {save.isPending ? "Saving…" : connection ? "Save changes" : "Register API"}
        </button>
        <button type="button" onClick={onDone} className="btn-ghost rounded-xl px-5 py-2.5 text-sm font-semibold">
          Cancel
        </button>
      </div>
    </form>
  );
}

function ApisAdmin() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<ApiConnection | null>(null);
  const [creating, setCreating] = useState(false);
  const [apiSearch, setApiSearch] = useState("");
  const list = useQuery({
    queryKey: ["admin-apis"],
    queryFn: () => api.adminListApiConnections({}),
  });

  const del = useMutation({
    mutationFn: async (id: number) => await api.deleteApiConnection({ id }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-apis"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (e) => notifyError(errText(e)),
  });

  return (
    <div>
      <div className="glass rounded-2xl p-4">
        <p className="text-sm leading-relaxed text-[var(--dim)]">
          UniEraX runs on <strong className="text-[var(--text)]">its own APIs and its own local engines only</strong> —
          built-in, always available, unlimited, zero third-party dependency. By the founder's
          decision, <strong className="text-[var(--text)]">no external API is used at all</strong> —
          Google's APIs are not taken, Gemini included; everything is built in-house. Entries stay{" "}
          <strong className="text-[var(--text)]">“Available — not connected”</strong>{" "}
          until genuinely wired — nothing is ever shown as connected before it truly is.{" "}
          <strong className="text-[var(--text)]">Never paste API keys or secrets here</strong>{" "}
          — keys belong in secure environment variables.
        </p>
        {list.data ? (
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <div className="rounded-xl border border-[rgba(255,195,0,0.35)] bg-[rgba(255,195,0,0.05)] px-3.5 py-3">
              <p className="font-display text-xs font-bold text-[#ffc300]">
                LAYER 1 — UniEraX Own APIs & Own Engines · {list.data.connections.filter((c) => layerOf(c).rank <= 1).length} entries
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                Built-in or running on your own machine/repos: agents, task queue, training,
                local LLM (Ollama), local Whisper, local scrapers, SearXNG, local Lighthouse,
                own SMTP/MX verification, ChromaDB. Always available, unlimited, $0 —{" "}
                {list.data.connections.filter((c) => layerOf(c).rank <= 1 && c.status === "connected").length} live in this
                website now, the rest need only their one-time local setup.
              </p>
            </div>
            <div className="rounded-xl border border-[rgba(255,255,255,0.14)] bg-[rgba(255,255,255,0.03)] px-3.5 py-3">
              <p className="font-display text-xs font-bold">
                NO EXTERNAL APIs — Own Stack Only
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                There is no external-adapter layer: Google, Gemini and every other
                third-party API option were removed by the founder's decision — UniEraX
                builds its own instead.{" "}
                {list.data.connections.filter((c) => layerOf(c).rank === 2).length} capabilities are
                honestly marked <em>not available in independent mode</em> (keyword rankings /
                backlink databases, paid SERP fidelity) with their local alternative in the notes.
              </p>
            </div>
          </div>
        ) : null}
        <div className="mt-3">
          <label htmlFor="api-search" className="sr-only">Search the API registry</label>
          <input
            id="api-search"
            className="field"
            placeholder={`Search ${list.data?.connections.length ?? ""} registry entries — name, provider, purpose…`}
            value={apiSearch}
            onChange={(e) => setApiSearch(e.target.value)}
          />
        </div>
      </div>
      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={() => { setCreating(true); setEditing(null); }}
          className="btn-gold rounded-xl px-4 py-2 text-sm"
        >
          + Register API
        </button>
      </div>

      {(creating || editing) && (
        <div className="mt-4">
          <ApiEditor
            key={editing?.id ?? "new"}
            connection={editing}
            onDone={() => { setCreating(false); setEditing(null); }}
          />
        </div>
      )}

      {list.isPending ? (
        <p className="mt-5 text-sm text-[var(--dim)]">Loading connections…</p>
      ) : list.error ? (
        <p className="mt-5 text-sm font-semibold text-[#ff9d7a]">{errText(list.error)}</p>
      ) : list.data.connections.length === 0 ? (
        <div className="glass mt-5 rounded-3xl p-8 text-center">
          <p className="font-display text-sm font-bold">No APIs registered yet</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--dim)]">
            Register the first one — for example a new UniEraX own API or a
            local engine you have set up — with its base URL and docs link, and
            track it from Planned to Connected.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          <p className="text-xs font-semibold text-[var(--dim)]" role="status">
            Showing {list.data.connections.filter((c) => {
              const q = apiSearch.trim().toLowerCase();
              return !q || `${c.name} ${c.provider} ${c.purpose}`.toLowerCase().includes(q);
            }).length} of {list.data.connections.length} entries
          </p>
          {list.data.connections.filter((c) => {
            const q = apiSearch.trim().toLowerCase();
            return !q || `${c.name} ${c.provider} ${c.purpose}`.toLowerCase().includes(q);
          }).sort((a, b) => layerOf(a).rank - layerOf(b).rank || a.name.localeCompare(b.name)).map((c) => {
            const meta = API_STATUS_META[c.status];
            const layer = layerOf(c);
            return (
              <article key={c.id} className="glass rounded-2xl p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1 basis-64">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-sm font-bold">{c.name}</h3>
                      {c.provider ? (
                        <span className="text-xs font-semibold text-[var(--dim)]">{c.provider}</span>
                      ) : null}
                      <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.classes}`}>
                        {meta.label}
                      </span>
                      <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${layer.classes}`}>
                        {layer.label}
                      </span>
                    </div>
                    {c.purpose ? <p className="mt-1 text-sm text-[var(--dim)]">{c.purpose}</p> : null}
                    <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                      {c.base_url ? (
                        <a href={c.base_url} target="_blank" rel="noreferrer" className="font-semibold break-all text-[#ffc300]">
                          {c.base_url}
                        </a>
                      ) : null}
                      {c.docs_url ? (
                        <a href={c.docs_url} target="_blank" rel="noreferrer" className="font-semibold text-[#ffc300]">
                          API docs ↗
                        </a>
                      ) : null}
                    </p>
                    {c.notes ? (
                      <p className="mt-2 text-sm whitespace-pre-wrap text-[var(--dim)]">{c.notes}</p>
                    ) : null}
                    <p className="mt-2 text-xs text-[var(--dim)]">
                      Updated {formatDateTime(c.updated_at)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => { setEditing(c); setCreating(false); }}
                      className="btn-ghost rounded-lg px-3.5 py-1.5 text-xs font-bold"
                      aria-label={`Edit ${c.name}`}
                    >
                      Edit
                    </button>
                    <DeleteButton
                      label={`Delete ${c.name}`}
                      pending={del.isPending}
                      onDelete={() => del.mutate(c.id)}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---------------- research fields ---------------- */

const FIELD_STATUS_LABEL: Record<ResearchFieldAdmin["status"], string> = {
  proposed: "Proposed",
  planned: "Planned",
  active: "Active research",
};

function ResearchAdmin() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<ResearchFieldAdmin | null>(null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [family, setFamily] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<ResearchFieldAdmin["status"]>("proposed");
  const [sortOrder, setSortOrder] = useState("0");
  const [error, setError] = useState("");

  const list = useQuery({
    queryKey: ["admin-research-fields"],
    queryFn: () => api.adminListResearchFields({}),
  });

  const save = useMutation({
    mutationFn: async () =>
      await api.upsertResearchField({
        ...(editing ? { id: editing.id } : {}),
        name: name.trim(),
        family: family.trim(),
        description: description.trim(),
        status,
        sort_order: Number.parseInt(sortOrder, 10) || 0,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-research-fields"] });
      void queryClient.invalidateQueries({ queryKey: ["research-fields"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      setEditing(null);
      setCreating(false);
      setError("");
    },
    onError: (e) => setError(errText(e)),
  });
  const del = useMutation({
    mutationFn: async (id: number) => await api.deleteResearchField({ id }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-research-fields"] });
      void queryClient.invalidateQueries({ queryKey: ["research-fields"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (e) => notifyError(errText(e)),
  });
  const quickStatus = useMutation({
    mutationFn: async (f: ResearchFieldAdmin) =>
      await api.upsertResearchField({
        id: f.id,
        name: f.name,
        family: f.family,
        description: f.description,
        status: f.status,
        sort_order: f.sort_order,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-research-fields"] });
      void queryClient.invalidateQueries({ queryKey: ["research-fields"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (e) => notifyError(errText(e)),
  });

  function startEdit(f: ResearchFieldAdmin) {
    setEditing(f);
    setCreating(false);
    setName(f.name);
    setFamily(f.family);
    setDescription(f.description);
    setStatus(f.status);
    setSortOrder(String(f.sort_order));
    setError("");
  }
  function startCreate() {
    setCreating(true);
    setEditing(null);
    setName("");
    setFamily("");
    setDescription("");
    setStatus("proposed");
    setSortOrder("0");
    setError("");
  }
  function submit(ev: FormEvent) {
    ev.preventDefault();
    if (!name.trim()) return setError("Field name is required.");
    save.mutate();
  }

  const fields = list.data?.fields ?? [];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--dim)]">
          Q-SAFE's research fields — shown live on the Q-SAFE page and in the
          Researcher Panel. Keep statuses honest: <strong className="text-[var(--text)]">Active</strong> only
          when research is genuinely running in that field.
        </p>
        <button type="button" onClick={startCreate} className="btn-gold rounded-xl px-4 py-2 text-sm">
          + Add field
        </button>
      </div>

      {(creating || editing) && (
        <form onSubmit={submit} className="glass-gold mt-4 rounded-3xl p-5" noValidate>
          <h3 className="font-display text-sm font-bold">
            {editing ? `Edit — ${editing.name}` : "Add a research field"}
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="rf-name" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Field name</label>
              <input id="rf-name" className="field" value={name} onChange={(e) => setName(e.target.value)} {...FIELDS.upsertResearchField.name} />
            </div>
            <div>
              <label htmlFor="rf-family" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Family</label>
              <input id="rf-family" className="field" placeholder="Foundations / Cryptography / Engineering…" value={family} onChange={(e) => setFamily(e.target.value)} {...FIELDS.upsertResearchField.family} />
            </div>
            <div>
              <label htmlFor="rf-status" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Status</label>
              <select id="rf-status" className="field" value={status} onChange={(e) => setStatus(e.target.value as ResearchFieldAdmin["status"])} aria-label="Field status">
                <option value="proposed">Proposed</option>
                <option value="planned">Planned</option>
                <option value="active">Active research</option>
              </select>
            </div>
            <div>
              <label htmlFor="rf-sort" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Sort order</label>
              <input id="rf-sort" className="field" inputMode="numeric" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} {...FIELDS.upsertResearchField.sort_order} />
            </div>
          </div>
          <div className="mt-3">
            <label htmlFor="rf-desc" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Description</label>
            <textarea id="rf-desc" className="field" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} {...FIELDS.upsertResearchField.description} />
          </div>
          {error ? <p role="alert" className="mt-3 text-sm font-semibold text-[#ff9d7a]">{error}</p> : null}
          <div className="mt-4 flex gap-2">
            <button type="submit" disabled={save.isPending} className="btn-gold rounded-xl px-5 py-2.5 text-sm">
              {save.isPending ? "Saving…" : editing ? "Save changes" : "Add field"}
            </button>
            <button type="button" onClick={() => { setEditing(null); setCreating(false); }} className="btn-ghost rounded-xl px-5 py-2.5 text-sm font-semibold">
              Cancel
            </button>
          </div>
        </form>
      )}

      {list.isPending ? (
        <p className="mt-5 text-sm text-[var(--dim)]">Loading fields…</p>
      ) : list.error ? (
        <p className="mt-5 text-sm font-semibold text-[#ff9d7a]">{errText(list.error)}</p>
      ) : fields.length === 0 ? (
        <div className="glass mt-5 rounded-3xl p-8 text-center">
          <p className="font-display text-sm font-bold">No research fields yet</p>
          <p className="mt-2 text-sm text-[var(--dim)]">Add the first field — it appears in the Researcher Panel instantly.</p>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {fields.map((f, i) => (
            <article key={f.id} className="glass flex flex-wrap items-center gap-3 rounded-2xl p-4">
              <div className="min-w-0 flex-1 basis-56">
                <p className="font-bold">
                  <span className="font-display mr-2 text-xs text-[#ffc300]">{String(i + 1).padStart(2, "0")}</span>
                  {f.name}
                </p>
                <p className="mt-0.5 truncate text-xs text-[var(--dim)]">
                  {f.family} · {f.description}
                </p>
              </div>
              <select
                className="field w-auto py-1.5 text-xs"
                value={f.status}
                onChange={(ev) =>
                  quickStatus.mutate({ ...f, status: ev.target.value as ResearchFieldAdmin["status"] })
                }
                aria-label={`Status for ${f.name}`}
              >
                <option value="proposed">Proposed</option>
                <option value="planned">Planned</option>
                <option value="active">Active research</option>
              </select>
              <span className="hidden text-xs font-semibold text-[var(--dim)] sm:inline">
                {FIELD_STATUS_LABEL[f.status]}
              </span>
              <div className="flex gap-2">
                <button type="button" onClick={() => startEdit(f)} className="btn-ghost rounded-lg px-3.5 py-1.5 text-xs font-bold" aria-label={`Edit ${f.name}`}>
                  Edit
                </button>
                <DeleteButton label={`Delete ${f.name}`} pending={del.isPending} onDelete={() => del.mutate(f.id)} />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------- team ---------------- */

function TeamAdmin() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<TeamMemberAdmin | null>(null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [role, setRole] = useState("");
  const [division, setDivision] = useState("");
  const [bio, setBio] = useState("");
  const [isFounder, setIsFounder] = useState(false);
  const [sortOrder, setSortOrder] = useState("0");
  const [isPublished, setIsPublished] = useState(true);
  const [error, setError] = useState("");

  const list = useQuery({
    queryKey: ["admin-team"],
    queryFn: () => api.adminListTeam({}),
  });

  const save = useMutation({
    mutationFn: async () =>
      await api.upsertTeamMember({
        ...(editing ? { id: editing.id } : {}),
        slug: slug.trim(),
        name: name.trim(),
        role: role.trim(),
        division: division.trim(),
        bio: bio.trim(),
        is_founder: isFounder,
        sort_order: Number.parseInt(sortOrder, 10) || 0,
        is_published: isPublished,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-team"] });
      void queryClient.invalidateQueries({ queryKey: ["team"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      setEditing(null);
      setCreating(false);
      setError("");
    },
    onError: (e) => setError(errText(e)),
  });
  const del = useMutation({
    mutationFn: async (id: number) => await api.deleteTeamMember({ id }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-team"] });
      void queryClient.invalidateQueries({ queryKey: ["team"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (e) => notifyError(errText(e)),
  });

  function startEdit(m: TeamMemberAdmin) {
    setEditing(m);
    setCreating(false);
    setName(m.name);
    setSlug(m.slug);
    setRole(m.role);
    setDivision(m.division);
    setBio(m.bio);
    setIsFounder(m.is_founder);
    setSortOrder(String(m.sort_order));
    setIsPublished(m.is_published);
    setError("");
  }
  function startCreate() {
    setCreating(true);
    setEditing(null);
    setName("");
    setSlug("");
    setRole("");
    setDivision("");
    setBio("");
    setIsFounder(false);
    setSortOrder("0");
    setIsPublished(true);
    setError("");
  }
  function submit(ev: FormEvent) {
    ev.preventDefault();
    if (!name.trim()) return setError("Name is required.");
    if (!slug.trim()) return setError("Slug is required.");
    if (!role.trim()) return setError("Role is required.");
    save.mutate();
  }

  const members = list.data?.members ?? [];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--dim)]">
          The solar-system team section reads from here. Add a member only when
          they are genuinely on the team — their initial avatar appears on their
          division's orbit; the founder's orbit shows his real photo.
        </p>
        <button type="button" onClick={startCreate} className="btn-gold rounded-xl px-4 py-2 text-sm">
          + Add member
        </button>
      </div>

      {(creating || editing) && (
        <form onSubmit={submit} className="glass-gold mt-4 rounded-3xl p-5" noValidate>
          <h3 className="font-display text-sm font-bold">
            {editing ? `Edit — ${editing.name}` : "Add a team member"}
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="tm-name" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Name</label>
              <input id="tm-name" className="field" value={name} onChange={(e) => setName(e.target.value)} {...FIELDS.upsertTeamMember.name} />
            </div>
            <div>
              <label htmlFor="tm-slug" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Slug (unique id)</label>
              <input id="tm-slug" className="field" placeholder="first-last" value={slug} onChange={(e) => setSlug(e.target.value)} {...FIELDS.upsertTeamMember.slug} />
            </div>
            <div>
              <label htmlFor="tm-role" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Role</label>
              <input id="tm-role" className="field" value={role} onChange={(e) => setRole(e.target.value)} {...FIELDS.upsertTeamMember.role} />
            </div>
            <div>
              <label htmlFor="tm-division" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Division</label>
              <input id="tm-division" className="field" placeholder="UniEraX Digital / AI / Research…" value={division} onChange={(e) => setDivision(e.target.value)} {...FIELDS.upsertTeamMember.division} />
            </div>
            <div>
              <label htmlFor="tm-sort" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Sort order</label>
              <input id="tm-sort" className="field" inputMode="numeric" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} {...FIELDS.upsertTeamMember.sort_order} />
            </div>
          </div>
          <div className="mt-3">
            <label htmlFor="tm-bio" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Bio — their work, in their detail panel</label>
            <textarea id="tm-bio" className="field" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} {...FIELDS.upsertTeamMember.bio} />
          </div>
          <div className="mt-3 flex flex-wrap gap-5">
            <label className="flex min-h-9 cursor-pointer items-center gap-2.5 text-sm font-semibold">
              <input type="checkbox" checked={isFounder} onChange={(e) => setIsFounder(e.target.checked)} className="h-5 w-5 accent-[#ffc300]" aria-label="This member is the founder (the sun)" />
              Founder — the sun at the centre
            </label>
            <label className="flex min-h-9 cursor-pointer items-center gap-2.5 text-sm font-semibold">
              <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} className="h-5 w-5 accent-[#ffc300]" aria-label="Published in the team section" />
              Published in the team section
            </label>
          </div>
          {error ? <p role="alert" className="mt-3 text-sm font-semibold text-[#ff9d7a]">{error}</p> : null}
          <div className="mt-4 flex gap-2">
            <button type="submit" disabled={save.isPending} className="btn-gold rounded-xl px-5 py-2.5 text-sm">
              {save.isPending ? "Saving…" : editing ? "Save changes" : "Add member"}
            </button>
            <button type="button" onClick={() => { setEditing(null); setCreating(false); }} className="btn-ghost rounded-xl px-5 py-2.5 text-sm font-semibold">
              Cancel
            </button>
          </div>
        </form>
      )}

      {list.isPending ? (
        <p className="mt-5 text-sm text-[var(--dim)]">Loading team…</p>
      ) : list.error ? (
        <p className="mt-5 text-sm font-semibold text-[#ff9d7a]">{errText(list.error)}</p>
      ) : members.length === 0 ? (
        <div className="glass mt-5 rounded-3xl p-8 text-center">
          <p className="font-display text-sm font-bold">No team members yet</p>
          <p className="mt-2 text-sm text-[var(--dim)]">Add the founder first — he becomes the sun of the team section.</p>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {members.map((m) => (
            <article key={m.id} className="glass flex flex-wrap items-center gap-3 rounded-2xl p-4">
              <span className="font-display flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[rgba(255,195,0,0.45)] bg-[#171512] text-xs font-bold text-[#ffc300]">
                {m.name.split(" ").map((w) => w[0] ?? "").slice(0, 2).join("")}
              </span>
              <div className="min-w-0 flex-1 basis-52">
                <p className="font-bold">
                  {m.name}{" "}
                  {m.is_founder ? <span className="text-xs font-bold text-[#ffc300]">☀ Founder</span> : null}
                  {!m.is_published ? <span className="text-xs font-semibold text-[var(--dim)]">(hidden)</span> : null}
                </p>
                <p className="mt-0.5 truncate text-xs text-[var(--dim)]">
                  {m.role} · {m.division}
                </p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => startEdit(m)} className="btn-ghost rounded-lg px-3.5 py-1.5 text-xs font-bold" aria-label={`Edit ${m.name}`}>
                  Edit
                </button>
                <DeleteButton label={`Delete ${m.name}`} pending={del.isPending} onDelete={() => del.mutate(m.id)} />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------- updates & settings ---------------- */

function UpdatesAdmin({ currentBar }: { currentBar: string }) {
  const queryClient = useQueryClient();
  const [bar, setBar] = useState(currentBar);
  const [barMsg, setBarMsg] = useState("");
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [published, setPublished] = useState(true);
  const [annError, setAnnError] = useState("");

  const list = useQuery({
    queryKey: ["admin-announcements"],
    queryFn: () => api.adminListAnnouncements({}),
  });

  const saveBar = useMutation({
    mutationFn: async () => {
      // Preserve the website-text fields — updateSettings writes all
      // settings fields together, so carry the current hero text along.
      const info = await api.getSiteInfo({});
      return await api.updateSettings({
        announcement_bar: bar.trim(),
        hero_heading: info.hero_heading,
        hero_sub: info.hero_sub,
        site_tagline: info.site_tagline,
      });
    },
    onSuccess: () => {
      setBarMsg("Announcement bar saved.");
      void queryClient.invalidateQueries({ queryKey: ["site-info"] });
    },
    onError: (e) => setBarMsg(errText(e)),
  });

  const siteInfo = useQuery({
    queryKey: ["site-info"],
    queryFn: () => api.getSiteInfo({}),
  });
  const gate = useQuery({
    queryKey: ["admin-gate"],
    queryFn: () => api.getAdminGate({}),
  });
  const [heroHeading, setHeroHeading] = useState<string | null>(null);
  const [heroSub, setHeroSub] = useState<string | null>(null);
  const [siteTagline, setSiteTagline] = useState<string | null>(null);
  const [textMsg, setTextMsg] = useState("");
  const saveText = useMutation({
    mutationFn: async () =>
      await api.updateSettings({
        announcement_bar: bar.trim(),
        hero_heading: (heroHeading ?? siteInfo.data?.hero_heading ?? "").trim(),
        hero_sub: (heroSub ?? siteInfo.data?.hero_sub ?? "").trim(),
        site_tagline: (siteTagline ?? siteInfo.data?.site_tagline ?? "").trim(),
      }),
    onSuccess: () => {
      setTextMsg("Website text saved — the public site now uses it.");
      void queryClient.invalidateQueries({ queryKey: ["site-info"] });
    },
    onError: (e) => setTextMsg(errText(e)),
  });

  const saveAnn = useMutation({
    mutationFn: async () =>
      await api.upsertAnnouncement({
        ...(editing ? { id: editing.id } : {}),
        title: title.trim(),
        body: body.trim(),
        is_published: published,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-announcements"] });
      void queryClient.invalidateQueries({ queryKey: ["site-info"] });
      setEditing(null);
      setCreating(false);
      setTitle("");
      setBody("");
      setPublished(true);
      setAnnError("");
    },
    onError: (e) => setAnnError(errText(e)),
  });

  const del = useMutation({
    mutationFn: async (id: number) => await api.deleteAnnouncement({ id }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-announcements"] });
      void queryClient.invalidateQueries({ queryKey: ["site-info"] });
    },
    onError: (e) => notifyError(errText(e)),
  });

  function startEdit(a: Announcement) {
    setEditing(a);
    setCreating(false);
    setTitle(a.title);
    setBody(a.body);
    setPublished(a.is_published);
    setAnnError("");
  }

  function submitAnn(ev: FormEvent) {
    ev.preventDefault();
    if (!title.trim()) return setAnnError("Title is required.");
    saveAnn.mutate();
  }

  return (
    <div className="space-y-6">
      <form
        className="glass rounded-3xl p-5"
        onSubmit={(ev) => { ev.preventDefault(); saveBar.mutate(); }}
      >
        <h3 className="font-display text-sm font-bold">Announcement bar</h3>
        <p className="mt-1 text-sm text-[var(--dim)]">
          One short line shown at the very top of the public site. Leave empty to hide it.
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            className="field flex-1"
            value={bar}
            onChange={(e) => setBar(e.target.value)}
            placeholder="e.g. Business OS waitlist is now open"
            aria-label="Announcement bar text"
            {...FIELDS.updateSettings.announcement_bar}
          />
          <button type="submit" disabled={saveBar.isPending} className="btn-gold rounded-xl px-5 py-2.5 text-sm">
            {saveBar.isPending ? "Saving…" : "Save bar"}
          </button>
        </div>
        {barMsg ? <p className="mt-2 text-sm font-semibold text-[#ffc300]">{barMsg}</p> : null}
      </form>

      <form
        className="glass rounded-3xl p-5"
        onSubmit={(ev) => { ev.preventDefault(); saveText.mutate(); }}
      >
        <h3 className="font-display text-sm font-bold">Website text — customize the whole site from here</h3>
        <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
          The hero heading, hero sub-text and the tagline line on the public
          homepage. Leave a field empty to keep the site's built-in wording.
          Everything else is customized in its own tab: Products, Services,
          Team, Research Fields, Research Panel, API Connections and the
          announcement bar above.
        </p>
        <div className="mt-3 space-y-3">
          <div>
            <label htmlFor="wt-tagline" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Tagline line (above the hero heading)</label>
            <input
              id="wt-tagline"
              className="field"
              value={siteTagline ?? siteInfo.data?.site_tagline ?? ""}
              onChange={(e) => setSiteTagline(e.target.value)}
              placeholder="Software Company · Ecosystem · Marketplace"
              {...FIELDS.updateSettings.site_tagline}
            />
          </div>
          <div>
            <label htmlFor="wt-heading" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Hero heading</label>
            <input
              id="wt-heading"
              className="field"
              value={heroHeading ?? siteInfo.data?.hero_heading ?? ""}
              onChange={(e) => setHeroHeading(e.target.value)}
              placeholder="A New Era. Unlimited Possibilities."
              {...FIELDS.updateSettings.hero_heading}
            />
          </div>
          <div>
            <label htmlFor="wt-sub" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Hero sub-text</label>
            <textarea
              id="wt-sub"
              className="field"
              rows={3}
              value={heroSub ?? siteInfo.data?.hero_sub ?? ""}
              onChange={(e) => setHeroSub(e.target.value)}
              placeholder="UniEraX is a software ecosystem being built in the open…"
              {...FIELDS.updateSettings.hero_sub}
            />
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button type="submit" disabled={saveText.isPending} className="btn-gold rounded-xl px-5 py-2.5 text-sm">
            {saveText.isPending ? "Saving…" : "Save website text"}
          </button>
          {textMsg ? <p className="text-sm font-semibold text-[#ffc300]">{textMsg}</p> : null}
        </div>
        <div className="mt-4 rounded-2xl border border-[rgba(0,217,255,0.35)] bg-[rgba(0,217,255,0.05)] px-4 py-3">
          <p className="text-sm font-bold">
            Founder passcode:{" "}
            <span className="sig-text">
              {gate.isPending ? "checking…" : gate.data?.passcode_set ? "SET — this panel is locked to the founder only" : "NOT SET — set it from the locked gate screen"}
            </span>
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
            There is exactly ONE passcode, and it is bound to the founder's
            identity — {gate.data?.founder_name ?? "Zeshan Zahid"} (name +
            founder email on record). Only a SHA-256 hash of the passcode
            is stored — the passcode itself is never saved anywhere and
            cannot be displayed or recovered from this panel. Forgotten it?
            The locked gate screen has the reset route: it verifies the
            founder's full name AND email before scheduling a new passcode,
            effective after a 10-minute safety delay and cancellable with
            the current passcode until it lands — nobody else can change
            it. Access stays founder-only: the panel is reached from the
            footer alone and stays locked until the passcode is entered in
            this browser session.
          </p>
        </div>
      </form>

      <div>
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-sm font-bold">Announcements / updates</h3>
          <button
            type="button"
            onClick={() => { setCreating(true); setEditing(null); setTitle(""); setBody(""); setPublished(true); }}
            className="btn-gold rounded-xl px-4 py-2 text-sm"
          >
            + New update
          </button>
        </div>

        {(creating || editing) && (
          <form onSubmit={submitAnn} className="glass-gold mt-4 rounded-3xl p-5" noValidate>
            <div>
              <label htmlFor="an-title" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Title</label>
              <input id="an-title" className="field" value={title} onChange={(e) => setTitle(e.target.value)} {...FIELDS.upsertAnnouncement.title} />
            </div>
            <div className="mt-3">
              <label htmlFor="an-body" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Body</label>
              <textarea id="an-body" className="field" rows={3} value={body} onChange={(e) => setBody(e.target.value)} {...FIELDS.upsertAnnouncement.body} />
            </div>
            <label className="mt-3 flex min-h-9 cursor-pointer items-center gap-2.5 text-sm font-semibold">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="h-5 w-5 accent-[#ffc300]"
                aria-label="Published"
              />
              Published
            </label>
            {annError ? <p role="alert" className="mt-2 text-sm font-semibold text-[#ff9d7a]">{annError}</p> : null}
            <div className="mt-4 flex gap-2">
              <button type="submit" disabled={saveAnn.isPending} className="btn-gold rounded-xl px-5 py-2.5 text-sm">
                {saveAnn.isPending ? "Saving…" : editing ? "Save changes" : "Publish update"}
              </button>
              <button
                type="button"
                onClick={() => { setEditing(null); setCreating(false); }}
                className="btn-ghost rounded-xl px-5 py-2.5 text-sm font-semibold"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {list.isPending ? (
          <p className="mt-4 text-sm text-[var(--dim)]">Loading updates…</p>
        ) : list.error ? (
          <p className="mt-4 text-sm font-semibold text-[#ff9d7a]">{errText(list.error)}</p>
        ) : (
          <div className="mt-4 space-y-3">
            {(list.data?.announcements ?? []).map((a) => (
              <article key={a.id} className="glass flex flex-wrap items-center gap-3 rounded-2xl p-4">
                <div className="min-w-0 flex-1 basis-56">
                  <p className="font-bold">
                    {a.title}{" "}
                    {!a.is_published ? (
                      <span className="text-xs font-semibold text-[var(--dim)]">(draft)</span>
                    ) : null}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[var(--dim)]">
                    {formatDateTime(a.created_at)} {a.body ? `· ${a.body}` : ""}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(a)}
                    className="btn-ghost rounded-lg px-3.5 py-1.5 text-xs font-bold"
                    aria-label={`Edit announcement ${a.title}`}
                  >
                    Edit
                  </button>
                  <DeleteButton
                    label={`Delete announcement ${a.title}`}
                    pending={del.isPending}
                    onDelete={() => del.mutate(a.id)}
                  />
                </div>
              </article>
            ))}
            {(list.data?.announcements ?? []).length === 0 ? (
              <p className="text-sm text-[var(--dim)]">
                No updates yet. Publish the first one — it appears on the public site.
              </p>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- founder passcode gate ---------------- */

/* The admin panel is the founder's alone. First entry: he creates a
   passcode (only its SHA-256 hash is stored server-side). Every later
   entry asks for it; unlocking lasts for this browser session only. */
function AdminGate({
  onExit,
  onUnlock,
}: {
  onExit: () => void;
  onUnlock: () => void;
}) {
  const gate = useQuery({
    queryKey: ["admin-gate"],
    queryFn: () => api.getAdminGate({}),
  });
  const [passcode, setPasscode] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const isSet = gate.data?.passcode_set ?? false;
  const resetPending = gate.data?.reset_pending ?? false;
  const resetEffectiveAt = gate.data?.reset_effective_at ?? 0;

  /* Passcode reset — the old passcode is unrecoverable (only its hash
     exists), so the founder schedules a NEW one. The single passcode is
     bound to the founder's identity: the reset verifies BOTH his full
     name and the founder email on record before scheduling anything,
     then takes effect after a 10-minute safety delay, cancellable with
     the current passcode until it lands. Nobody else can change it. */
  const queryClient = useQueryClient();
  const [showReset, setShowReset] = useState(false);
  const [resetName, setResetName] = useState("");
  const [resetEmail, setResetEmail] = useState("");
  const [resetNew, setResetNew] = useState("");
  const [resetConfirm, setResetConfirm] = useState("");
  const [resetError, setResetError] = useState("");
  const [resetMsg, setResetMsg] = useState("");

  const requestReset = useMutation({
    mutationFn: async () =>
      await api.requestPasscodeReset({
        founder_name: resetName.trim(),
        email: resetEmail.trim(),
        new_passcode: resetNew.trim(),
      }),
    onSuccess: (res) => {
      if (!res.ok) {
        /* The reset route returns refusals as results, so the exact
           reason always reaches the form — never a generic failure. */
        setResetMsg("");
        setResetError(
          res.message ||
            "Those identity details don't match the founder record for this panel.",
        );
        return;
      }
      setResetError("");
      setResetMsg(
        `Reset scheduled. Your new passcode takes effect at ${new Date(res.effective_at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })} — until then the current passcode still works, and using it keeps the old passcode.`,
      );
      setResetNew("");
      setResetConfirm("");
      void queryClient.invalidateQueries({ queryKey: ["admin-gate"] });
    },
    onError: (e) => setResetError(errText(e)),
  });

  const cancelReset = useMutation({
    mutationFn: async () =>
      await api.cancelPasscodeReset({ passcode: passcode.trim() }),
    onSuccess: (res) => {
      if (res.ok) {
        setResetMsg("Reset cancelled — your current passcode stays in charge.");
        setResetError("");
        void queryClient.invalidateQueries({ queryKey: ["admin-gate"] });
      } else {
        setResetError("Cancellation needs your CURRENT passcode in the field above — that entry didn't match it.");
      }
    },
    onError: (e) => setResetError(errText(e)),
  });

  function submitReset(ev: FormEvent) {
    ev.preventDefault();
    if (!resetName.trim()) return setResetError("Enter the founder's full name — the passcode is bound to his identity.");
    if (!resetEmail.trim()) return setResetError("Enter the founder email on record.");
    if (resetNew.trim().length < 6)
      return setResetError("Choose a new passcode of at least 6 characters.");
    if (resetNew.trim() !== resetConfirm.trim())
      return setResetError("The two entries of the new passcode don't match.");
    requestReset.mutate();
  }

  const verify = useMutation({
    mutationFn: async () =>
      await api.verifyFounderPasscode({ passcode: passcode.trim() }),
    onSuccess: (res) => {
      if (res.ok) onUnlock();
      else setError("That passcode doesn't match. Try again.");
    },
    onError: (e) => setError(errText(e)),
  });
  const create = useMutation({
    mutationFn: async () =>
      await api.setFounderPasscode({ passcode: passcode.trim() }),
    onSuccess: (res) => {
      if (res.ok) onUnlock();
      else setError(res.message || "A founder passcode is already set.");
    },
    onError: (e) => setError(errText(e)),
  });

  function submit(ev: FormEvent) {
    ev.preventDefault();
    if (isSet) {
      verify.mutate();
      return;
    }
    if (passcode.trim().length < 6)
      return setError("Choose a passcode of at least 6 characters.");
    if (passcode.trim() !== confirm.trim())
      return setError("The two entries don't match — type it again.");
    create.mutate();
  }

  return (
    <main className="deck mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-14">
      <div className="glass-gold rounded-[28px] p-7">
        <p className="sig-chip">Founder only</p>
        <h1 className="font-display text-3d mt-4 text-2xl font-bold">
          Admin Panel <span className="sig-text">is locked</span>
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--dim)]">
          {gate.isPending
            ? "Checking the gate…"
            : isSet
              ? `This control room belongs to ${gate.data?.founder_name ?? "the founder of UniEraX"} — one founder, one passcode, bound to his name and email on record. Enter the founder passcode to continue.`
              : "No founder passcode exists yet. Create one now — it becomes the only key to this panel, bound to the founder's identity. Only a hash is stored, never the passcode itself."}
        </p>
        {!gate.isPending && !gate.error ? (
          <>
          <form onSubmit={submit} className="mt-5" noValidate>
            <div>
              <label htmlFor="gate-pass" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
                {isSet ? "Founder passcode" : "Create your founder passcode"}
              </label>
              <input
                id="gate-pass"
                type="password"
                autoComplete={isSet ? "current-password" : "new-password"}
                className="field"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                {...FIELDS.setFounderPasscode.passcode}
              />
            </div>
            {!isSet ? (
              <div className="mt-3">
                <label htmlFor="gate-confirm" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
                  Type it once more
                </label>
                <input
                  id="gate-confirm"
                  type="password"
                  autoComplete="new-password"
                  className="field"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  maxLength={64}
                  aria-label="Confirm founder passcode"
                />
                <p className="mt-2 text-xs leading-relaxed text-[var(--dim)]">
                  Store it somewhere safe. If you ever forget it, this gate
                  offers a secure reset: it verifies the founder's full name
                  AND the founder email on record — nobody else can reset
                  it — and the new passcode takes effect after a 10-minute
                  safety delay. Unlocking lasts for this browser session only.
                </p>
              </div>
            ) : null}
            {error ? (
              <p role="alert" className="mt-3 text-sm font-semibold text-[#ff9d7a]">{error}</p>
            ) : null}
            <button
              type="submit"
              disabled={verify.isPending || create.isPending}
              className="btn-sig mt-5 w-full rounded-xl px-5 py-3 text-sm"
            >
              {verify.isPending || create.isPending
                ? "Checking…"
                : isSet
                  ? "Unlock the panel"
                  : "Set passcode & enter"}
            </button>
          </form>

          {isSet ? (
            <div className="mt-5 border-t border-[rgba(255,255,255,0.09)] pt-4">
              {resetPending ? (
                <div className="rounded-2xl border border-[rgba(255,195,0,0.45)] bg-[rgba(255,195,0,0.07)] p-4">
                  <p className="text-sm font-bold text-[#ffc300]">
                    A passcode reset is scheduled
                  </p>
                  <p className="mt-1 text-[13px] leading-relaxed text-[var(--dim)]">
                    The new passcode takes effect at{" "}
                    {new Date(resetEffectiveAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}.
                    Until then your current passcode still works. If you
                    didn't request this, type your current passcode above
                    and cancel it now.
                  </p>
                  <button
                    type="button"
                    disabled={cancelReset.isPending}
                    onClick={() => cancelReset.mutate()}
                    className="btn-ghost mt-3 rounded-xl px-4 py-2 text-sm font-bold text-[#ffc300]"
                  >
                    {cancelReset.isPending ? "Cancelling…" : "Cancel this reset"}
                  </button>
                </div>
              ) : null}
              {resetMsg ? (
                <p className="mt-3 text-sm font-semibold text-[#7ce9ff]">{resetMsg}</p>
              ) : null}
              {!showReset ? (
                <button
                  type="button"
                  onClick={() => setShowReset(true)}
                  className="mt-2 text-sm font-bold text-[#00d9ff] underline decoration-[rgba(0,217,255,0.4)] underline-offset-4"
                >
                  Forgot your passcode? Reset it →
                </button>
              ) : (
                <form onSubmit={submitReset} className="mt-3" noValidate>
                  <p className="text-[13px] leading-relaxed text-[var(--dim)]">
                    The old passcode can't be recovered — only its hash
                    exists. This passcode is bound to one identity: the
                    founder's. Prove it with <strong className="text-[var(--text)]">both</strong> his
                    full name and the founder email on record — if either
                    doesn't match, nothing is scheduled and nobody else can
                    change this passcode. A verified reset takes effect
                    after a <strong className="text-[var(--text)]">10-minute safety delay</strong>.
                    During the delay the current passcode still works and
                    cancels the reset.
                  </p>
                  <div className="mt-3">
                    <label htmlFor="reset-name" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
                      Founder full name (as on record)
                    </label>
                    <input
                      id="reset-name"
                      type="text"
                      autoComplete="name"
                      className="field"
                      placeholder="Your full name"
                      value={resetName}
                      onChange={(e) => setResetName(e.target.value)}
                      {...FIELDS.requestPasscodeReset.founder_name}
                    />
                  </div>
                  <div className="mt-3">
                    <label htmlFor="reset-email" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
                      Founder email on record
                    </label>
                    <input
                      id="reset-email"
                      type="email"
                      autoComplete="email"
                      className="field"
                      placeholder="you@example.com"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      {...FIELDS.requestPasscodeReset.email}
                    />
                  </div>
                  <div className="mt-3">
                    <label htmlFor="reset-new" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
                      New founder passcode
                    </label>
                    <input
                      id="reset-new"
                      type="password"
                      autoComplete="new-password"
                      className="field"
                      value={resetNew}
                      onChange={(e) => setResetNew(e.target.value)}
                      {...FIELDS.requestPasscodeReset.new_passcode}
                    />
                  </div>
                  <div className="mt-3">
                    <label htmlFor="reset-confirm" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
                      Type the new passcode once more
                    </label>
                    <input
                      id="reset-confirm"
                      type="password"
                      autoComplete="new-password"
                      className="field"
                      value={resetConfirm}
                      onChange={(e) => setResetConfirm(e.target.value)}
                      maxLength={64}
                      aria-label="Confirm new founder passcode"
                    />
                  </div>
                  {resetError ? (
                    <p role="alert" className="mt-3 text-sm font-semibold text-[#ff9d7a]">{resetError}</p>
                  ) : null}
                  <div className="mt-4 flex gap-2">
                    <button
                      type="submit"
                      disabled={requestReset.isPending}
                      className="btn-gold flex-1 rounded-xl px-5 py-2.5 text-sm"
                    >
                      {requestReset.isPending ? "Scheduling…" : "Schedule the reset"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowReset(false)}
                      className="btn-ghost rounded-xl px-4 py-2.5 text-sm font-bold"
                    >
                      Back
                    </button>
                  </div>
                </form>
              )}
              {resetError && !showReset ? (
                <p role="alert" className="mt-3 text-sm font-semibold text-[#ff9d7a]">{resetError}</p>
              ) : null}
            </div>
          ) : null}
          </>
        ) : gate.error ? (
          <p role="alert" className="mt-4 text-sm font-semibold text-[#ff9d7a]">
            {errText(gate.error)}
          </p>
        ) : null}
        <button
          type="button"
          onClick={onExit}
          className="btn-ghost mt-4 w-full rounded-xl px-5 py-2.5 text-sm font-bold"
        >
          ← Back to the public website
        </button>
      </div>
    </main>
  );
}

/* ---------------- shell ---------------- */

export function AdminView({
  onExit,
  onOpenBots,
  onOpenResearcher,
  currentBar,
}: {
  onExit: () => void;
  onOpenBots: () => void;
  onOpenResearcher: () => void;
  currentBar: string;
}) {
  const [tab, setTab] = useState<TabId>("dashboard");
  const [bannerError, setBannerError] = useState("");
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem("unierax-admin-unlocked") === "1";
    } catch {
      return false;
    }
  });

  function unlock() {
    try {
      sessionStorage.setItem("unierax-admin-unlocked", "1");
    } catch {
      // session storage unavailable — unlock for this view only
    }
    setUnlocked(true);
  }
  function lock() {
    try {
      sessionStorage.removeItem("unierax-admin-unlocked");
    } catch {
      // ignore
    }
    setUnlocked(false);
  }

  useEffect(() => {
    const handler = (ev: Event) => {
      const detail = (ev as CustomEvent<string>).detail;
      if (typeof detail === "string") setBannerError(detail);
    };
    window.addEventListener("admin-error", handler);
    return () => window.removeEventListener("admin-error", handler);
  }, []);

  if (!unlocked) {
    return <AdminGate onExit={onExit} onUnlock={unlock} />;
  }

  return (
    <main className="deck mx-auto max-w-6xl px-4 pt-6 pb-16">
      {bannerError ? (
        <div
          role="alert"
          className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-[rgba(255,120,90,0.45)] bg-[rgba(255,107,74,0.1)] px-4 py-3"
        >
          <p className="text-sm font-semibold text-[#ffb59d]">{bannerError}</p>
          <button
            type="button"
            onClick={() => setBannerError("")}
            className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold text-[#ffb59d]"
            aria-label="Dismiss error"
          >
            Dismiss
          </button>
        </div>
      ) : null}
      <div className="deck-mast p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="deck-kicker">Founder Command Deck · UniEraX Control</p>
            <h1 className="font-display text-3d mt-2 text-2xl font-bold sm:text-3xl">
              Admin <span className="sig-text">Panel</span>
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--dim)]">
              <span className="inline-flex items-center gap-2">
                <span className="deck-dot deck-dot-gold" aria-hidden="true" />
                Founder only · passcode protected
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="deck-dot" aria-hidden="true" />
                Messages email straight to zeshanzahid202@gmail.com
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="deck-dot deck-dot-off" aria-hidden="true" />
                Voice engines not installed
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={lock}
              className="btn-ghost rounded-xl px-4 py-2 text-sm font-bold"
            >
              Lock panel
            </button>
            <button
              type="button"
              onClick={onExit}
              className="btn-ghost rounded-xl px-4 py-2 text-sm font-bold"
            >
              ← View website
            </button>
          </div>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Admin sections"
        className="mt-5 flex gap-2 overflow-x-auto pb-1"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`deck-tab ${tab === t.id ? "deck-tab-on" : ""}`}
          >
            {t.label}
          </button>
        ))}
        <button
          type="button"
          onClick={onOpenBots}
          className="btn-sig shrink-0 rounded-xl px-4 py-2.5 text-sm whitespace-nowrap"
          aria-label="Open the dedicated Bots Workspace for the AIX-650 registry"
        >
          Bots Workspace — AIX-650 ↗
        </button>
        <button
          type="button"
          onClick={onOpenResearcher}
          className="btn-ghost shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold whitespace-nowrap"
          aria-label="Open the private Researcher Panel — founder only"
        >
          Researcher Panel — Private ↗
        </button>
      </div>

      <div className="deck-in mt-6" key={tab}>
        {tab === "dashboard" ? (
          <Dashboard onNavigate={setTab} onOpenBots={onOpenBots} />
        ) : null}
        {tab === "agents" ? <AgentsAdmin onOpenBots={onOpenBots} /> : null}
        {tab === "products" ? <ProductsAdmin /> : null}
        {tab === "services" ? <ServicesAdmin /> : null}
        {tab === "research" ? <ResearchAdmin /> : null}
        {tab === "research-panel" ? <ResearchPanelAdmin /> : null}
        {tab === "team" ? <TeamAdmin /> : null}
        {tab === "waitlist" ? <WaitlistAdmin /> : null}
        {tab === "inquiries" ? <InquiriesAdmin /> : null}
        {tab === "meetings" ? <MeetingsAdmin /> : null}
        {tab === "apis" ? <ApisAdmin /> : null}
        {tab === "updates" ? <UpdatesAdmin currentBar={currentBar} /> : null}
      </div>

      {/* No footer of its own: App renders the one shared site footer
          below every view, this panel included. */}
    </main>
  );
}
