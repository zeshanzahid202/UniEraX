import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type ApiResponse } from "./api";
import { createZip, type ZipEntry } from "./zip";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { blobToBase64, downloadBlob, loadImage, type Scene } from "./scene";
import { ScenePreview } from "./DesignStudio";
import { Badge, Btn, Card, EmptyState, ErrorNote, Field, statusTone, shortHash } from "./ui";

const FIELDS = actionFields<typeof Actions>();

type Asset = ApiResponse<typeof api, "listAssets">["assets"][number];
type Member = ApiResponse<typeof api, "getBootstrap">["members"][number];

/* ---------------------------------- Assets ---------------------------------- */

interface PendingUpload {
  name: string;
  mime: string;
  width: number;
  height: number;
  sizeBytes: number;
  dataBase64: string;
  thumbBase64: string | null;
}

export function AssetsPanel({ workspaceId, member }: { workspaceId: number; member: Member }) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const assetsQuery = useQuery({
    queryKey: ["assets", workspaceId, search],
    queryFn: () => api.listAssets({ workspaceId, query: search }),
  });
  const [pending, setPending] = useState<PendingUpload | null>(null);
  const [fileErr, setFileErr] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [folder, setFolder] = useState("General");
  const [tags, setTags] = useState("");
  const [owner, setOwner] = useState("");
  const [license, setLicense] = useState("Owned — full rights");
  const [err, setErr] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const onFile = async (file: File) => {
    setFileErr(null);
    setPending(null);
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setFileErr(`"${file.name}" is ${file.type || "an unknown type"} — only PNG, JPEG or WebP images are accepted.`);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFileErr(`"${file.name}" is ${(file.size / 1024 / 1024).toFixed(1)} MB — over the 5 MB limit. Compress it and try again.`);
      return;
    }
    try {
      const url = URL.createObjectURL(file);
      const img = await loadImage(url);
      const width = img.naturalWidth;
      const height = img.naturalHeight;
      let thumbBase64: string | null = null;
      const scale = Math.min(1, 320 / Math.max(width, height));
      if (scale < 1) {
        const c = document.createElement("canvas");
        c.width = Math.round(width * scale);
        c.height = Math.round(height * scale);
        const cx = c.getContext("2d");
        if (cx) {
          cx.drawImage(img, 0, 0, c.width, c.height);
          thumbBase64 = c.toDataURL("image/png").split(",")[1] ?? null;
        }
      }
      const dataBase64 = await blobToBase64(file);
      setPending({ name: file.name, mime: file.type, width, height, sizeBytes: file.size, dataBase64, thumbBase64 });
      setName(file.name.replace(/\.[^.]+$/, ""));
    } catch {
      setFileErr("That file could not be read as an image.");
    }
  };

  const upload = useMutation({
    mutationFn: () => api.uploadAsset({
      memberId: member.id, name, folder, tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      ownerName: owner, license, mime: pending!.mime, width: pending!.width, height: pending!.height,
      dataBase64: pending!.dataBase64, thumbBase64: pending!.thumbBase64,
    }),
    onSuccess: () => {
      setPending(null);
      setName(""); setTags(""); setOwner("");
      void queryClient.invalidateQueries({ queryKey: ["assets"] });
      void queryClient.invalidateQueries({ queryKey: ["bootstrap"] });
    },
    onError: (e) => setErr(e instanceof Error ? e.message : "Upload failed."),
  });

  const del = useMutation({
    mutationFn: (assetId: number) => api.deleteAsset({ memberId: member.id, assetId }),
    onSuccess: () => {
      setConfirmDeleteId(null);
      void queryClient.invalidateQueries({ queryKey: ["assets"] });
      void queryClient.invalidateQueries({ queryKey: ["bootstrap"] });
    },
    onError: (e) => setErr(e instanceof Error ? e.message : "Delete failed."),
  });

  const folders = useMemo(
    () => [...new Set((assetsQuery.data?.assets ?? []).map((a) => a.folder))],
    [assetsQuery.data],
  );
  const canUpload = ["owner", "director", "designer", "copywriter"].includes(member.role);

  return (
    <div className="space-y-4">
      <h2 className="font-display text-xl font-bold">Asset library</h2>
      <p className="max-w-2xl text-sm text-[var(--dim)]">
        Private storage — files live in this workspace's blob store with ownership and license metadata. Max 5 MB per file; PNG, JPEG or WebP.
      </p>
      <Card>
        <h3 className="font-display text-base font-bold">Upload an asset</h3>
        <div className="mt-3">
          <label htmlFor="asset-file">Image file</label>
          <input id="asset-file" type="file" accept="image/png,image/jpeg,image/webp" aria-label="Choose an image file"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) void onFile(f); e.target.value = ""; }} />
        </div>
        <div className="mt-2"><ErrorNote message={fileErr} /></div>
        {pending ? (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <p className="text-sm sm:col-span-2">
              Ready: <strong>{pending.name}</strong> · <span className="font-mono2 text-xs">{pending.width}×{pending.height}px · {(pending.sizeBytes / 1024).toFixed(0)} KB · {pending.mime}</span>
            </p>
            <Field label="Asset name">
              <input {...FIELDS.uploadAsset.name} aria-label="Asset name" value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field label="Folder">
              <input {...FIELDS.uploadAsset.folder} aria-label="Asset folder" value={folder} onChange={(e) => setFolder(e.target.value)} list="asset-folders" />
              <datalist id="asset-folders">{folders.map((f) => <option key={f} value={f} />)}</datalist>
            </Field>
            <Field label="Tags (comma separated)">
              <input aria-label="Asset tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="logo, product, winter" />
            </Field>
            <Field label="Owner — who owns this file?">
              <input {...FIELDS.uploadAsset.ownerName} aria-label="Asset owner" value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="e.g. Zee Collection (in-house)" />
            </Field>
            <Field label="License / rights">
              <input {...FIELDS.uploadAsset.license} aria-label="Asset license" value={license} onChange={(e) => setLicense(e.target.value)} list="license-choices" />
              <datalist id="license-choices">
                <option value="Owned — full rights" />
                <option value="Licensed stock — check terms before commercial use" />
                <option value="Client-provided — client retains ownership" />
                <option value="Public domain / CC0" />
              </datalist>
            </Field>
            <span className="flex items-end">
              <Btn variant="primary" onClick={() => {
                if (!name.trim()) { setErr("Give the asset a name."); return; }
                if (!owner.trim()) { setErr("Record who owns this file — license metadata is required."); return; }
                setErr(null);
                upload.mutate();
              }} disabled={!canUpload || upload.isPending}
                disabledReason={!canUpload ? `Role "${member.role}" cannot upload assets` : undefined}>
                {upload.isPending ? "Uploading…" : "Upload to library"}
              </Btn>
            </span>
          </div>
        ) : null}
        <div className="mt-2"><ErrorNote message={err} /></div>
      </Card>

      <div className="max-w-sm">
        <label htmlFor="asset-search">Search assets</label>
        <input {...FIELDS.listAssets.query} id="asset-search" aria-label="Search assets by name, tag or folder" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, tag, folder…" />
      </div>
      {assetsQuery.isPending ? <p className="text-sm text-[var(--dim)]">Loading assets…</p> : null}
      {assetsQuery.data && assetsQuery.data.assets.length === 0 ? (
        <EmptyState title="No assets found" body={search ? "Nothing matches that search." : "Upload your logo and product photos here — brand kits and design layers reference them."} />
      ) : null}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
        {(assetsQuery.data?.assets ?? []).map((a) => (
          <Card key={a.id} className="!p-3">
            <img src={a.thumbUrl} alt={a.name} className="h-32 w-full rounded-[10px] border border-[var(--border)] object-cover" loading="lazy" />
            <p className="mt-2 truncate text-sm font-semibold" title={a.name}>{a.name}</p>
            <p className="font-mono2 text-xs text-[var(--dim)]">{a.width}×{a.height} · {(a.sizeBytes / 1024).toFixed(0)} KB</p>
            <p className="mt-1 flex flex-wrap gap-1">
              <Badge tone="violet">{a.folder}</Badge>
              {a.tags.map((t) => <Badge key={t} tone="dim">{t}</Badge>)}
            </p>
            <p className="mt-1.5 text-xs text-[var(--dim)]">Owner: {a.ownerName}<br />License: {a.license}</p>
            {confirmDeleteId === a.id ? (
              <span className="mt-2 flex gap-1.5">
                <Btn variant="danger" onClick={() => del.mutate(a.id)} disabled={del.isPending}>Confirm delete</Btn>
                <Btn variant="ghost" onClick={() => setConfirmDeleteId(null)}>Cancel</Btn>
              </span>
            ) : (
              <Btn variant="ghost" onClick={() => { setErr(null); setConfirmDeleteId(a.id); }}>Delete</Btn>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}

/* --------------------------------- Approvals -------------------------------- */

export function ApprovalsPanel({ workspaceId, assets, initialCode, onConsumeCode }: {
  workspaceId: number;
  assets: Asset[];
  initialCode: string;
  onConsumeCode: () => void;
}) {
  const reviews = useQuery({
    queryKey: ["reviews", workspaceId],
    queryFn: () => api.listReviews({ workspaceId }),
  });
  const [code, setCode] = useState(initialCode);
  const [activeToken, setActiveToken] = useState<string | null>(null);
  const assetUrls = useMemo(() => new Map(assets.map((a) => [a.id, a.url])), [assets]);

  return (
    <div className="space-y-4">
      <h2 className="font-display text-xl font-bold">Approvals</h2>
      <p className="max-w-2xl text-sm text-[var(--dim)]">
        Approval binds to one exact version and its content hash. Editing afterwards creates a new version that needs a
        fresh review — an approved version itself can never be changed.
      </p>
      <Card>
        <h3 className="font-display text-base font-bold">Open a review by code</h3>
        <p className="mt-1 text-sm text-[var(--dim)]">A reviewer pastes the code shared by the workspace. The code opens only that one version; an expired code reveals nothing.</p>
        <span className="mt-3 flex max-w-lg gap-2">
          <input aria-label="Review code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Paste review code" className="font-mono2" />
          <Btn variant="primary" onClick={() => { if (code.trim()) { setActiveToken(code.trim()); onConsumeCode(); } }}>Open review</Btn>
        </span>
      </Card>
      {activeToken ? (
        <ReviewScreen key={activeToken} token={activeToken} assetUrls={assetUrls} onClose={() => setActiveToken(null)} />
      ) : null}
      <Card>
        <h3 className="font-display text-base font-bold">Workspace review requests</h3>
        {reviews.isPending ? <p className="mt-2 text-sm text-[var(--dim)]">Loading…</p> : null}
        {(reviews.data?.reviews ?? []).length === 0 ? (
          <p className="mt-2 text-sm text-[var(--dim)]">No review requests yet. Submit a version from the Writing or Design Studio.</p>
        ) : (
          <ul className="mt-2 divide-y divide-[var(--border)]">
            {(reviews.data?.reviews ?? []).map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-2 py-2.5">
                <span>
                  <span className="font-medium">{r.revisionTitle}</span>
                  <span className="block text-sm text-[var(--dim)]">{r.campaignName} · {r.deliverableLabel} · v{r.versionNo} · hash <span className="font-mono2">{shortHash(r.contentHash)}…</span></span>
                </span>
                <Badge tone={r.state === "pending" ? "violet" : r.state === "expired" ? "err" : "ok"}>
                  {r.state === "decided" ? `decided: ${r.decision?.replace("_", " ")}` : r.state}
                </Badge>
                <span className="ml-auto">
                  <Btn variant="soft" onClick={() => setActiveToken(r.token)}>Open</Btn>
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function ReviewScreen({ token, assetUrls, onClose }: {
  token: string;
  assetUrls: Map<number, string>;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const review = useQuery({
    queryKey: ["reviewByToken", token],
    queryFn: () => api.getReviewByToken({ token }),
    retry: false,
  });
  const [reviewerName, setReviewerName] = useState("");
  const [comment, setComment] = useState("");
  const [decisionComment, setDecisionComment] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [validation, setValidation] = useState<ApiResponse<typeof api, "validateRevision"> | null>(null);

  const addComment = useMutation({
    mutationFn: () => api.addReviewComment({ token, authorName: reviewerName || "Reviewer", body: comment }),
    onSuccess: () => {
      setComment("");
      void review.refetch();
    },
    onError: (e) => setErr(e instanceof Error ? e.message : "Comment failed."),
  });
  const decide = useMutation({
    mutationFn: (decision: "approved" | "changes_requested") =>
      api.decideReview({ token, reviewerName: reviewerName || "Reviewer", decision, comment: decisionComment }),
    onSuccess: (res) => {
      setErr(null);
      void review.refetch();
      void queryClient.invalidateQueries({ queryKey: ["reviews"] });
      void queryClient.invalidateQueries({ queryKey: ["bootstrap"] });
      void queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      setValidation(null);
      void res;
    },
    onError: (e) => setErr(e instanceof Error ? e.message : "Decision failed."),
  });
  const validate = useMutation({
    mutationFn: () => api.validateRevision({ revisionId: review.data!.revision.id }),
    onSuccess: (res) => setValidation(res),
    onError: (e) => setErr(e instanceof Error ? e.message : "Validation failed."),
  });

  if (review.isPending) return <Card><p className="text-sm text-[var(--dim)]">Opening review…</p></Card>;
  if (review.error || !review.data) {
    return (
      <Card>
        <div className="flex items-center gap-2">
          <h3 className="font-display font-bold">Review unavailable</h3>
          <span className="ml-auto"><Btn variant="ghost" onClick={onClose}>Close</Btn></span>
        </div>
        <div className="mt-2">
          <ErrorNote message={review.error instanceof Error ? review.error.message : "This review could not be opened."} />
        </div>
      </Card>
    );
  }
  const data = review.data;
  let scene: Scene | null = null;
  let docBody = "";
  try {
    if (data.revision.kind === "design") scene = JSON.parse(data.revision.contentJson) as Scene;
    else docBody = (JSON.parse(data.revision.contentJson) as { body?: string }).body ?? "";
  } catch {
    docBody = "";
  }
  const decided = data.review.state === "decided";

  return (
    <Card className="border-[var(--gold)] shadow-[0_16px_40px_rgba(212,175,55,0.16)]">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-display text-base font-bold">{data.revision.title}</h3>
        <Badge tone="violet">v{data.revision.versionNo}</Badge>
        <Badge tone={decided ? (data.review.decision === "approved" ? "ok" : "err") : "warn"}>
          {decided ? data.review.decision?.replace("_", " ") : "awaiting decision"}
        </Badge>
        <span className="ml-auto"><Btn variant="ghost" onClick={onClose}>Close</Btn></span>
      </div>
      <p className="mt-1 text-sm text-[var(--dim)]">
        {data.campaignName} · {data.deliverableLabel} · submitted by {data.revision.createdBy} · version hash{" "}
        <span className="font-mono2">{data.revision.contentHash.slice(0, 16)}…</span> · link expires {new Date(data.review.expiresAt).toLocaleString()}
      </p>
      <p className="mt-1 text-sm"><strong>{data.headline}</strong> — {data.caption} <span className="text-[var(--dim)]">CTA: {data.cta}</span></p>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_320px]">
        <div>
          {scene ? (
            <ScenePreview scene={scene} assetUrls={assetUrls} maxWidth={640} label={`Review preview of ${data.revision.title}`} />
          ) : (
            <div className="rounded-xl border border-[var(--border)] p-4 whitespace-pre-wrap text-sm leading-relaxed" style={{ background: "var(--surface-2)" }}>{docBody}</div>
          )}
          <div className="mt-3">
            <Btn variant="soft" onClick={() => { setErr(null); validate.mutate(); }} disabled={validate.isPending}>
              {validate.isPending ? "Checking…" : "Run brand validation on this version"}
            </Btn>
          </div>
          {validation ? (
            <ul className="mt-2 space-y-1">
              {validation.items.map((item, i) => (
                <li key={i} className="flex gap-2 rounded-lg bg-[var(--surface-2)] px-3 py-2 text-sm">
                  <Badge tone={item.severity === "error" ? "err" : "warn"}>{item.severity}</Badge>
                  <span><strong>{item.check}:</strong> {item.message}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <div>
          <Field label="Your name (reviewer)">
            <input {...FIELDS.decideReview.reviewerName} aria-label="Reviewer name" value={reviewerName} onChange={(e) => setReviewerName(e.target.value)} placeholder="e.g. Client — Fatima" />
          </Field>
          <div className="mt-3">
            <p className="font-display text-sm font-bold">Comments ({data.comments.length})</p>
            <ul className="mt-1.5 max-h-56 space-y-1.5 overflow-y-auto">
              {data.comments.map((c) => (
                <li key={c.id} className="rounded-lg bg-[var(--surface-2)] px-3 py-2 text-sm">
                  <strong>{c.authorName}</strong> <span className="text-xs text-[var(--dim)]">{new Date(c.createdAt).toLocaleString()}</span>
                  <span className="block">{c.body}</span>
                </li>
              ))}
              {data.comments.length === 0 ? <li className="text-sm text-[var(--dim)]">No comments yet.</li> : null}
            </ul>
            <span className="mt-2 flex gap-2">
              <input {...FIELDS.addReviewComment.body} aria-label="New comment" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Add a comment…" />
              <Btn variant="soft" onClick={() => { if (comment.trim()) { setErr(null); addComment.mutate(); } else setErr("Write a comment first."); }} disabled={addComment.isPending}>Post</Btn>
            </span>
          </div>
          <div className="mt-4 border-t border-[var(--border)] pt-3">
            <Field label="Decision note (optional)">
              <input {...FIELDS.decideReview.comment} aria-label="Decision note" value={decisionComment} onChange={(e) => setDecisionComment(e.target.value)} placeholder="Why — shown with the decision" />
            </Field>
            <span className="mt-2 flex flex-wrap gap-2">
              <Btn variant="primary" onClick={() => { setErr(null); decide.mutate("approved"); }}
                disabled={decided || decide.isPending}
                disabledReason={decided ? "This review is already decided" : undefined}>
                Approve this exact version
              </Btn>
              <Btn variant="danger" onClick={() => { setErr(null); decide.mutate("changes_requested"); }}
                disabled={decided || decide.isPending}
                disabledReason={decided ? "This review is already decided" : undefined}>
                Request changes
              </Btn>
            </span>
            {decided ? (
              <p className="mt-2 text-sm text-[var(--dim)]">
                Decision recorded for hash <span className="font-mono2">{data.revision.contentHash.slice(0, 10)}…</span>. Any edit creates a new version that must be reviewed again.
              </p>
            ) : null}
          </div>
          <div className="mt-2"><ErrorNote message={err} /></div>
        </div>
      </div>
    </Card>
  );
}

/* ---------------------------------- Exports --------------------------------- */

export function ExportsPanel({ workspaceId, member }: { workspaceId: number; member: Member }) {
  const queryClient = useQueryClient();
  const campaigns = useQuery({
    queryKey: ["campaigns", workspaceId],
    queryFn: () => api.listCampaigns({ workspaceId }),
  });
  const [campaignId, setCampaignId] = useState<number | null>(null);
  const effectiveId = campaignId ?? campaigns.data?.campaigns[0]?.id ?? null;
  const renders = useQuery({
    queryKey: ["renders", effectiveId],
    queryFn: () => api.listRenders({ campaignId: effectiveId! }),
    enabled: effectiveId != null,
  });
  const history = useQuery({
    queryKey: ["exports", effectiveId],
    queryFn: () => api.listExports({ campaignId: effectiveId! }),
    enabled: effectiveId != null,
  });
  const [err, setErr] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [zipping, setZipping] = useState(false);

  const build = useMutation({
    mutationFn: () => api.buildExport({ memberId: member.id, campaignId: effectiveId! }),
    onSuccess: async (pack) => {
      setSkipped(pack.skipped);
      setZipping(true);
      try {
        const enc = new TextEncoder();
        const entries: ZipEntry[] = [];
        for (const f of pack.files) {
          if (f.downloadUrl) {
            const res = await fetch(f.downloadUrl);
            if (!res.ok) throw new Error(`Could not fetch ${f.fileName} for the ZIP.`);
            entries.push({ name: f.fileName, data: new Uint8Array(await res.arrayBuffer()) });
          } else if (f.textContent != null) {
            entries.push({ name: f.fileName, data: enc.encode(f.textContent) });
          }
        }
        entries.push({ name: "captions.csv", data: enc.encode(pack.captionsCsv) });
        entries.push({ name: "calendar.csv", data: enc.encode(pack.calendarCsv) });
        entries.push({ name: "manifest.json", data: enc.encode(pack.manifestJson) });
        const blob = createZip(entries);
        const camp = campaigns.data?.campaigns.find((c) => c.id === effectiveId);
        downloadBlob(blob, `${(camp?.name ?? "campaign").toLowerCase().replace(/[^a-z0-9]+/g, "-")}-pack.zip`);
        setNotice(`Export #${pack.exportId} downloaded: ${pack.files.length} content files + captions.csv + calendar.csv + manifest.json.`);
        void queryClient.invalidateQueries({ queryKey: ["exports"] });
        void queryClient.invalidateQueries({ queryKey: ["campaigns"] });
        void queryClient.invalidateQueries({ queryKey: ["bootstrap"] });
      } catch (e) {
        setErr(e instanceof Error ? e.message : "The ZIP could not be assembled.");
      } finally {
        setZipping(false);
      }
    },
    onError: (e) => setErr(e instanceof Error ? e.message : "Export failed."),
  });

  const doneRenders = (renders.data?.renders ?? []).filter((r) => r.status === "done");
  const failedRenders = (renders.data?.renders ?? []).filter((r) => r.status === "failed");

  return (
    <div className="space-y-4">
      <h2 className="font-display text-xl font-bold">Exports</h2>
      <p className="max-w-2xl text-sm text-[var(--dim)]">
        The export pack contains only APPROVED versions: real rendered PNG files plus text files, captions.csv,
        calendar.csv and manifest.json with version IDs and content hashes. Publishing is manual in P0 — download the pack and post it yourself.
      </p>
      <div className="max-w-md">
        <label htmlFor="export-campaign">Campaign</label>
        <select id="export-campaign" aria-label="Campaign to export" value={effectiveId ?? ""} onChange={(e) => setCampaignId(Number(e.target.value))}>
          {(campaigns.data?.campaigns ?? []).map((c) => <option key={c.id} value={c.id}>{c.name} — {c.approvedCount}/{c.deliverableCount} approved</option>)}
        </select>
      </div>
      <ErrorNote message={err} />
      {notice ? <p className="rounded-[10px] border border-[rgba(21,128,61,0.4)] bg-[rgba(21,128,61,0.07)] px-3.5 py-2.5 text-sm font-medium text-[var(--ok)]">{notice}</p> : null}
      {skipped.length > 0 ? (
        <Card>
          <p className="font-display text-sm font-bold">Skipped in the last export</p>
          <ul className="mt-1 list-disc pl-5 text-sm text-[var(--dim)]">
            {skipped.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </Card>
      ) : null}

      <Card>
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-display text-base font-bold">Render jobs</h3>
          <Badge tone="dim">{doneRenders.length} done</Badge>
          {failedRenders.length > 0 ? <Badge tone="err">{failedRenders.length} failed</Badge> : null}
          <span className="ml-auto">
            <Btn variant="primary" onClick={() => { setErr(null); setNotice(null); build.mutate(); }}
              disabled={effectiveId == null || build.isPending || zipping}
              disabledReason={effectiveId == null ? "Create a campaign first" : undefined}>
              {build.isPending || zipping ? "Building ZIP…" : "Build & download ZIP pack"}
            </Btn>
          </span>
        </div>
        {renders.isPending ? <p className="mt-2 text-sm text-[var(--dim)]">Loading render jobs…</p> : null}
        {(renders.data?.renders ?? []).length === 0 ? (
          <p className="mt-2 text-sm text-[var(--dim)]">No renders yet. Open a design in its campaign's Design Studio and use “Render PNG”.</p>
        ) : (
          <ul className="mt-2 divide-y divide-[var(--border)]">
            {(renders.data?.renders ?? []).map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-2 py-2 text-sm">
                <Badge tone={statusTone(r.status)}>{r.status}</Badge>
                <span>{r.deliverableLabel} · v{r.versionNo}</span>
                <span className="font-mono2 text-xs text-[var(--dim)]">{r.width}×{r.height}{r.checksum ? ` · sha ${shortHash(r.checksum)}…` : ""}</span>
                {r.error ? <span className="text-[var(--err)]">{r.error} — fix it in the Design Studio and retry the render.</span> : null}
                {r.status === "done" && r.downloadUrl ? (
                  <a href={r.downloadUrl} download className="ml-auto inline-flex min-h-9 items-center rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm font-medium shadow-[0_1px_2px_rgba(13,20,32,0.05)] transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)]">
                    Download PNG
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <h3 className="font-display text-base font-bold">Export history</h3>
        {(history.data?.exports ?? []).length === 0 ? (
          <p className="mt-1 text-sm text-[var(--dim)]">No exports recorded for this campaign yet.</p>
        ) : (
          <ul className="mt-1 divide-y divide-[var(--border)]">
            {(history.data?.exports ?? []).map((x) => (
              <li key={x.id} className="py-2 text-sm">
                Export #{x.id} · {x.fileCount} files · by {x.createdBy} · {new Date(x.createdAt).toLocaleString()}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
