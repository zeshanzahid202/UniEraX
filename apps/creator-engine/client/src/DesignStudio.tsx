import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type ApiResponse } from "./api";
import {
drawScene, renderScenePng, blobToBase64, downloadBlob, uid,
PRESET_LIST, type Scene, type Layer,
} from "./scene";
import { Badge, Btn, Card, ErrorNote, Field, statusTone, shortHash } from "./ui";

type CampaignDetail = ApiResponse<typeof api, "getCampaign">;
type Deliverable = CampaignDetail["deliverables"][number];
type Asset = ApiResponse<typeof api, "listAssets">["assets"][number];
type Template = ApiResponse<typeof api, "getBootstrap">["templates"][number];

export function ScenePreview({
  scene, assetUrls, maxWidth = 520, label,
}: {
  scene: Scene;
  assetUrls: Map<number, string>;
  maxWidth?: number;
  label: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    const canvas = ref.current;
    if (!canvas) return;
    const dw = Math.min(maxWidth, scene.width);
    const dh = Math.round((dw * scene.height) / scene.width);
    drawScene(canvas, scene, assetUrls, dw, dh)
      .then(() => { if (!cancelled) setErr(null); })
      .catch((e: unknown) => { if (!cancelled) setErr(e instanceof Error ? e.message : "Preview failed to draw."); });
    return () => { cancelled = true; };
  }, [scene, assetUrls, maxWidth]);
  return (
    <div>
      <div className="flex items-center justify-center rounded-xl border border-[var(--border)] p-3" style={{ background: "var(--well)" }}>
        <canvas ref={ref} role="img" aria-label={label} className="max-w-full shadow-lg" style={{ height: "auto" }} />
      </div>
      {err ? <p className="mt-2 text-xs text-[var(--err)]">{err}</p> : null}
    </div>
  );
}

export function DesignStudio({
  memberId, memberRole, campaign, deliverable, assets, templates, onBack,
}: {
  memberId: number;
  memberRole: string;
  campaign: CampaignDetail["campaign"];
  deliverable: Deliverable;
  assets: Asset[];
  templates: Template[];
  onBack: () => void;
}) {
  const queryClient = useQueryClient();
  const assetUrls = useMemo(() => new Map(assets.map((a) => [a.id, a.url])), [assets]);
  const canEdit = ["owner", "director", "designer"].includes(memberRole);

  const latestRevision = deliverable.revisions[deliverable.revisions.length - 1];
  const [pickedRevisionId, setPickedRevisionId] = useState<number | null>(null);
  const activeRevisionId = pickedRevisionId ?? latestRevision?.id ?? null;

  const revQuery = useQuery({
    queryKey: ["revision", activeRevisionId],
    queryFn: () => api.getRevision({ revisionId: activeRevisionId! }),
    enabled: activeRevisionId != null,
  });

  const [scene, setScene] = useState<Scene | null>(null);
  const [loadedId, setLoadedId] = useState<number | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [past, setPast] = useState<Scene[]>([]);
  const [future, setFuture] = useState<Scene[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [validation, setValidation] = useState<ApiResponse<typeof api, "validateRevision"> | null>(null);
  const [preset, setPreset] = useState<string>(deliverable.preset || "1080x1080");
  const [expiryHours, setExpiryHours] = useState(72);
  const [reviewToken, setReviewToken] = useState<string | null>(null);
  const [rendering, setRendering] = useState(false);

  // Load the picked revision's scene into the editor (in-flight working copy).
  useEffect(() => {
    const data = revQuery.data;
    if (data && data.revision.id !== loadedId) {
      try {
        const parsed = JSON.parse(data.revision.contentJson) as Scene;
        setScene(parsed);
        setLoadedId(data.revision.id);
        setPast([]);
        setFuture([]);
        setSelectedId(null);
        setValidation(null);
        setReviewToken(null);
      } catch {
        setErr("This version's scene data could not be parsed.");
      }
    }
  }, [revQuery.data, loadedId]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [drawErr, setDrawErr] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !scene) return;
    const dw = Math.min(880, scene.width);
    const dh = Math.round((dw * scene.height) / scene.width);
    let cancelled = false;
    drawScene(canvas, scene, assetUrls, dw, dh)
      .then(() => { if (!cancelled) setDrawErr(null); })
      .catch((e: unknown) => { if (!cancelled) setDrawErr(e instanceof Error ? e.message : "Canvas failed to draw."); });
    return () => { cancelled = true; };
  }, [scene, assetUrls]);

  const rendersQuery = useQuery({
    queryKey: ["renders", campaign.id],
    queryFn: () => api.listRenders({ campaignId: campaign.id }),
  });
  const myRenders = (rendersQuery.data?.renders ?? []).filter((r) => r.revisionId === loadedId);

  const pushHistory = (prev: Scene) => {
    setPast((p) => [...p.slice(-49), prev]);
    setFuture([]);
  };
  const mutateScene = (next: Scene, record = true) => {
    if (scene && record) pushHistory(scene);
    setScene(next);
  };
  const undo = () => {
    if (!scene || past.length === 0) return;
    const prev = past[past.length - 1]!;
    setPast(past.slice(0, -1));
    setFuture((f) => [scene, ...f]);
    setScene(prev);
  };
  const redo = () => {
    if (!scene || future.length === 0) return;
    const [next, ...rest] = future;
    if (!next) return;
    setPast((p) => [...p, scene]);
    setFuture(rest);
    setScene(next);
  };

  const selected = scene?.layers.find((l) => l.id === selectedId) ?? null;
  const updateLayer = (id: string, patch: Partial<Layer>, record = true) => {
    if (!scene) return;
    mutateScene({ ...scene, layers: scene.layers.map((l) => (l.id === id ? { ...l, ...patch } : l)) }, record);
  };

  // Pointer drag on the canvas.
  const dragRef = useRef<{ layerId: string; dx: number; dy: number; start: Scene } | null>(null);
  const toSceneCoords = (e: React.PointerEvent) => {
    const canvas = canvasRef.current;
    if (!canvas || !scene) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * scene.width,
      y: ((e.clientY - rect.top) / rect.height) * scene.height,
    };
  };
  const onPointerDown = (e: React.PointerEvent) => {
    if (!scene || !canEdit) return;
    const pos = toSceneCoords(e);
    if (!pos) return;
    const hit = [...scene.layers]
      .sort((a, b) => b.zIndex - a.zIndex)
      .find((l) => pos.x >= l.x && pos.x <= l.x + l.width && pos.y >= l.y && pos.y <= l.y + l.height);
    if (hit) {
      setSelectedId(hit.id);
      dragRef.current = { layerId: hit.id, dx: pos.x - hit.x, dy: pos.y - hit.y, start: scene };
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    } else {
      setSelectedId(null);
    }
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag || !scene) return;
    const pos = toSceneCoords(e);
    if (!pos) return;
    setScene({
      ...scene,
      layers: scene.layers.map((l) =>
        l.id === drag.layerId ? { ...l, x: Math.round(pos.x - drag.dx), y: Math.round(pos.y - drag.dy) } : l,
      ),
    });
  };
  const onPointerUp = () => {
    const drag = dragRef.current;
    if (drag && scene) {
      setPast((p) => [...p.slice(-49), drag.start]);
      setFuture([]);
    }
    dragRef.current = null;
  };

  const addLayer = (type: Layer["type"]) => {
    if (!scene) return;
    const id = uid();
    const base: Layer = {
      id, type, x: 120, y: 120, width: type === "text" ? 560 : 320, height: type === "text" ? 110 : 240,
      rotation: 0, zIndex: (scene.layers.reduce((m, l) => Math.max(m, l.zIndex), 0) + 1),
      fill: type === "text" ? (campaign.brandVersion.palette[0] ?? "#080A0F") : (campaign.brandVersion.palette[1] ?? "#00D9FF"),
    };
    if (type === "text") {
      base.text = "New text";
      base.fontFamily = campaign.brandVersion.fonts[0] ?? "Inter";
      base.fontSize = 48;
      base.fontWeight = "700";
      base.align = "left";
    }
    if (type === "image") {
      const first = assets[0];
      base.assetId = first?.id ?? null;
      base.alt = "";
    }
    mutateScene({ ...scene, layers: [...scene.layers, base] });
    setSelectedId(id);
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!scene) throw new Error("Nothing to save yet.");
      return api.saveRevision({
        memberId, deliverableId: deliverable.id,
        title: `${deliverable.channel} · ${deliverable.format}`,
        contentJson: JSON.stringify(scene),
      });
    },
    onSuccess: (res) => {
      setNotice(`Saved as version ${res.versionNo} · hash ${shortHash(res.contentHash)}…`);
      setPickedRevisionId(res.revisionId);
      setLoadedId(null); // force reload of the saved version
      void queryClient.invalidateQueries({ queryKey: ["campaign", campaign.id] });
    },
    onError: (e) => setErr(e instanceof Error ? e.message : "Save failed."),
  });

  const validateMutation = useMutation({
    mutationFn: () => api.validateRevision({ revisionId: loadedId! }),
    onSuccess: (res) => setValidation(res),
    onError: (e) => setErr(e instanceof Error ? e.message : "Validation failed."),
  });

  const submitMutation = useMutation({
    mutationFn: () => api.submitReview({ memberId, revisionId: loadedId!, expiryHours }),
    onSuccess: (res) => {
      setReviewToken(res.token);
      setNotice(`Submitted for review. Review code expires ${new Date(res.expiresAt).toLocaleString()}.`);
      void queryClient.invalidateQueries({ queryKey: ["campaign", campaign.id] });
      void queryClient.invalidateQueries({ queryKey: ["reviews"] });
    },
    onError: (e) => setErr(e instanceof Error ? e.message : "Submit failed."),
  });

  const doRender = async () => {
    if (!scene || loadedId == null) return;
    setErr(null);
    setRendering(true);
    try {
      const started = await api.startRender({ memberId, revisionId: loadedId, preset: preset as "1080x1080" });
      try {
        const blob = await renderScenePng(scene, assetUrls, started.job.width, started.job.height);
        const dataBase64 = await blobToBase64(blob);
        const done = await api.completeRender({ jobId: started.job.id, dataBase64 });
        setNotice(`Rendered ${started.job.width}×${started.job.height} PNG (${(blob.size / 1024).toFixed(0)} KB) · checksum ${shortHash(done.checksum)}…`);
      } catch (renderErr) {
        const message = renderErr instanceof Error ? renderErr.message : "Render failed.";
        await api.failRender({ jobId: started.job.id, error: message }).catch(() => undefined);
        setErr(`Render failed: ${message} You can fix the scene and retry.`);
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not start the render.");
    } finally {
      setRendering(false);
      void rendersQuery.refetch();
    }
  };

  const downloadRender = async (url: string, name: string) => {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      downloadBlob(blob, name);
    } catch {
      setErr("Download failed. Try again.");
    }
  };

  const baseRevision = deliverable.revisions.find((r) => r.id === loadedId);
  const dirty = past.length > 0 || future.length > 0;

  if (!latestRevision) {
    return (
      <div>
        <Btn variant="ghost" onClick={onBack}>← Back to campaign</Btn>
        <p className="mt-4 text-sm text-[var(--dim)]">This deliverable has no versions yet. Generate the campaign plan first.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <Btn variant="ghost" onClick={onBack}>← Campaign</Btn>
        <h2 className="font-display text-lg font-bold">Design Studio</h2>
        <Badge tone="violet">{deliverable.channel} · {deliverable.format}</Badge>
        {baseRevision ? <Badge tone={statusTone(baseRevision.status)}>v{baseRevision.versionNo} · {baseRevision.status}</Badge> : null}
        {dirty ? <Badge tone="warn">Unsaved changes</Badge> : <Badge tone="ok">Saved</Badge>}
      </div>
      <p className="mt-1 text-sm text-[var(--dim)]">{deliverable.headline}</p>
      {baseRevision && (baseRevision.status === "submitted" || baseRevision.status === "approved") ? (
        <p className="mt-2 rounded-[10px] border border-[rgba(0,126,166,0.4)] bg-[rgba(0,126,166,0.07)] px-3.5 py-2.5 text-sm">
          Version {baseRevision.versionNo} is {baseRevision.status} and immutable (hash <span className="font-mono2">{shortHash(baseRevision.contentHash)}…</span>).
          Any edit you save becomes a new version that needs its own approval.
        </p>
      ) : null}
      <div className="mt-2"><ErrorNote message={err} /></div>
      {notice ? <p className="mt-2 rounded-[10px] border border-[rgba(21,128,61,0.4)] bg-[rgba(21,128,61,0.07)] px-3.5 py-2.5 text-sm font-medium text-[var(--ok)]">{notice}</p> : null}

      <div className="mt-3 flex flex-wrap items-end gap-2">
        <div>
          <label htmlFor="rev-picker">Version</label>
          <select id="rev-picker" value={activeRevisionId ?? ""} onChange={(e) => { setPickedRevisionId(Number(e.target.value)); setLoadedId(null); }}>
            {deliverable.revisions.map((r) => (
              <option key={r.id} value={r.id}>v{r.versionNo} · {r.status} · {r.createdBy}</option>
            ))}
          </select>
        </div>
        <Btn variant="soft" onClick={undo} disabled={past.length === 0} disabledReason={past.length === 0 ? "Nothing to undo" : undefined}>Undo</Btn>
        <Btn variant="soft" onClick={redo} disabled={future.length === 0} disabledReason={future.length === 0 ? "Nothing to redo" : undefined}>Redo</Btn>
        <Btn variant="primary" onClick={() => { setErr(null); saveMutation.mutate(); }}
          disabled={!canEdit || !scene || saveMutation.isPending}
          disabledReason={!canEdit ? `Role "${memberRole}" cannot edit designs` : undefined}>
          {saveMutation.isPending ? "Saving…" : "Save as new version"}
        </Btn>
      </div>

      {!scene ? (
        <p className="mt-6 text-sm text-[var(--dim)]">Loading scene…</p>
      ) : (
        <div className="mt-4 grid gap-4 lg:grid-cols-[220px_1fr_280px]">
          {/* Layers rail */}
          <Card className="order-2 lg:order-1">
            <p className="font-display text-sm font-bold">Layers</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Btn variant="soft" onClick={() => addLayer("text")} disabled={!canEdit} disabledReason={!canEdit ? "Read-only role" : undefined}>+ Text</Btn>
              <Btn variant="soft" onClick={() => addLayer("rect")} disabled={!canEdit} disabledReason={!canEdit ? "Read-only role" : undefined}>+ Rect</Btn>
              <Btn variant="soft" onClick={() => addLayer("ellipse")} disabled={!canEdit} disabledReason={!canEdit ? "Read-only role" : undefined}>+ Ellipse</Btn>
              <Btn variant="soft" onClick={() => addLayer("image")} disabled={!canEdit || assets.length === 0}
                disabledReason={!canEdit ? "Read-only role" : assets.length === 0 ? "Upload an asset first" : undefined}>+ Image</Btn>
            </div>
            <ul className="mt-3 space-y-1">
              {[...scene.layers].sort((a, b) => b.zIndex - a.zIndex).map((l) => (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(l.id)}
                    aria-pressed={selectedId === l.id}
                    className={`w-full rounded-[10px] px-2.5 py-2 text-left text-sm transition-all duration-150 ${selectedId === l.id ? "bg-[var(--accent)] font-medium text-white shadow-[0_4px_12px_rgba(0,126,166,0.3)]" : "bg-[var(--surface-2)] hover:text-[var(--accent)]"}`}
                  >
                    <span className="font-medium">{l.type}</span>
                    {l.role ? <span className="opacity-80"> · {l.role}</span> : null}
                    {l.type === "text" ? <span className="block truncate text-xs opacity-75">{l.text}</span> : null}
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-3 border-t border-[var(--border)] pt-3">
              <Field label="Canvas background">
                <span className="flex items-center gap-2">
                  <input type="color" aria-label="Canvas background color" value={/^#[0-9a-fA-F]{6}$/.test(scene.background) ? scene.background : "#ffffff"}
                    onChange={(e) => mutateScene({ ...scene, background: e.target.value })} className="!w-12 shrink-0 p-0.5" disabled={!canEdit} />
                  <input aria-label="Canvas background hex" value={scene.background} onChange={(e) => setScene({ ...scene, background: e.target.value })} disabled={!canEdit} />
                </span>
              </Field>
              <p className="mt-2 font-mono2 text-xs text-[var(--dim)]">Output: {scene.width}×{scene.height}px · stored as scene JSON</p>
            </div>
            <div className="mt-3 border-t border-[var(--border)] pt-3">
              <p className="font-display text-sm font-bold">Templates</p>
              <p className="text-xs text-[var(--dim)]">Starter templates — fills adopt this campaign's brand palette.</p>
              <ul className="mt-2 space-y-1">
                {templates.map((t) => (
                  <li key={t.id}>
                    <button type="button" className="w-full rounded-[10px] bg-[var(--surface-2)] px-2.5 py-2 text-left text-sm transition-colors duration-150 hover:text-[var(--accent)]"
                      onClick={() => {
                        import("./scene").then(({ resolveTokens }) => {
                          const s = resolveTokens(JSON.parse(t.sceneJson) as Scene, campaign.brandVersion.palette);
                          mutateScene(s);
                          setSelectedId(null);
                        }).catch(() => setErr("Template could not be loaded."));
                      }}>
                      {t.name} <span className="font-mono2 text-xs text-[var(--dim)]">{t.width}×{t.height}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </Card>

          {/* Canvas */}
          <div className="order-1 lg:order-2">
            <div ref={wrapRef} className="relative flex items-center justify-center rounded-2xl border border-[var(--border)] p-3 shadow-[inset_0_2px_10px_rgba(13,20,32,0.08)] sm:p-5" style={{ background: "var(--well)" }}>
              <div className="relative w-full" style={{ maxWidth: 880 }}>
                <canvas
                  ref={canvasRef}
                  role="img"
                  aria-label={`Design canvas, ${scene.width} by ${scene.height} pixels`}
                  className="block h-auto w-full touch-none shadow-2xl"
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                />
                {selected ? (
                  <div
                    aria-hidden
                    className="pointer-events-none absolute border-2 border-[var(--gold)] shadow-[0_0_0_1px_rgba(255,255,255,0.7)]"
                    style={{
                      left: `${(selected.x / scene.width) * 100}%`,
                      top: `${(selected.y / scene.height) * 100}%`,
                      width: `${(selected.width / scene.width) * 100}%`,
                      height: `${(selected.height / scene.height) * 100}%`,
                      transform: `rotate(${selected.rotation}deg)`,
                    }}
                  />
                ) : null}
              </div>
            </div>
            {drawErr ? <p className="mt-2 text-sm text-[var(--err)]">{drawErr}</p> : null}
            <p className="mt-2 text-xs text-[var(--dim)]">Tap a layer to select it, drag to move. Geometry is stored in true output pixels, independent of display size.</p>

            {/* Render + review */}
            <Card className="mt-4">
              <p className="font-display text-sm font-bold">Render &amp; review</p>
              <div className="mt-2 flex flex-wrap items-end gap-2">
                <div>
                  <label htmlFor="preset-select">Output preset</label>
                  <select id="preset-select" value={preset} onChange={(e) => setPreset(e.target.value)}>
                    {PRESET_LIST.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
                  </select>
                </div>
                <Btn variant="primary" onClick={() => void doRender()} disabled={rendering || loadedId == null || !canEdit}
                  disabledReason={!canEdit ? "Read-only role" : undefined}>
                  {rendering ? "Rendering…" : "Render PNG"}
                </Btn>
                <Btn variant="soft" onClick={() => { setErr(null); validateMutation.mutate(); }} disabled={loadedId == null || validateMutation.isPending}>
                  {validateMutation.isPending ? "Checking…" : "Run brand validation"}
                </Btn>
                <div>
                  <label htmlFor="expiry-select">Review link expiry</label>
                  <select id="expiry-select" value={expiryHours} onChange={(e) => setExpiryHours(Number(e.target.value))}>
                    <option value={24}>24 hours</option>
                    <option value={72}>3 days</option>
                    <option value={168}>7 days</option>
                  </select>
                </div>
                <Btn variant="soft" onClick={() => { setErr(null); submitMutation.mutate(); }}
                  disabled={loadedId == null || dirty || baseRevision?.status === "approved" || baseRevision?.status === "submitted" || submitMutation.isPending}
                  disabledReason={
                    baseRevision?.status === "approved" ? "Already approved"
                    : baseRevision?.status === "submitted" ? "Already submitted"
                    : dirty ? "Save your changes first — review applies to a fixed version" : undefined}>
                  Submit this version for review
                </Btn>
              </div>
              {reviewToken ? (
                <p className="mt-3 rounded-lg bg-[var(--surface-2)] px-3 py-2 text-sm">
                  Review code: <span className="font-mono2 font-bold text-[var(--accent)]">{reviewToken}</span>
                  <span className="text-[var(--dim)]"> — share it with the reviewer; they open it under Approvals → Open review by code. It expires and reveals only this version.</span>
                </p>
              ) : null}
              {myRenders.length > 0 ? (
                <ul className="mt-3 space-y-1.5">
                  {myRenders.map((r) => (
                    <li key={r.id} className="flex flex-wrap items-center gap-2 rounded-lg bg-[var(--surface-2)] px-3 py-2 text-sm">
                      <Badge tone={statusTone(r.status)}>{r.status}</Badge>
                      <span className="font-mono2 text-xs">{r.width}×{r.height}</span>
                      {r.checksum ? <span className="font-mono2 text-xs text-[var(--dim)]">sha {shortHash(r.checksum)}…</span> : null}
                      {r.error ? <span className="text-[var(--err)]">{r.error}</span> : null}
                      {r.status === "done" && r.downloadUrl ? (
                        <Btn variant="soft" onClick={() => void downloadRender(r.downloadUrl!, `${deliverable.channel}-${deliverable.format}-v${r.versionNo}.png`)}>Download PNG</Btn>
                      ) : null}
                      {r.status === "failed" ? (
                        <Btn variant="soft" onClick={() => void doRender()}>Retry render</Btn>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : null}
              {validation ? (
                <div className="mt-3">
                  <p className="text-sm font-semibold">Brand validation — review items <span className="font-normal text-[var(--dim)]">(flags only; not a compliance certification)</span></p>
                  <ul className="mt-1.5 space-y-1">
                    {validation.items.map((item, i) => (
                      <li key={i} className="flex gap-2 rounded-lg bg-[var(--surface-2)] px-3 py-2 text-sm">
                        <Badge tone={item.severity === "error" ? "err" : "warn"}>{item.severity}</Badge>
                        <span><strong>{item.check}:</strong> {item.message}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </Card>
          </div>

          {/* Inspector */}
          <Card className="order-3">
            <p className="font-display text-sm font-bold">Inspector</p>
            {selected ? (
              <div className="mt-2 space-y-3">
                <p className="text-sm"><Badge tone="violet">{selected.type}</Badge> {selected.role ? <span className="text-[var(--dim)]">· {selected.role}</span> : null}</p>
                {selected.type === "text" ? (
                  <>
                    <Field label="Text">
                      <textarea aria-label="Layer text" rows={3} value={selected.text ?? ""} disabled={!canEdit}
                        onChange={(e) => updateLayer(selected.id, { text: e.target.value }, false)}
                        onBlur={() => { if (scene) pushHistory(scene); }} />
                    </Field>
                    <Field label="Font">
                      <select aria-label="Layer font" value={selected.fontFamily ?? "Inter"} disabled={!canEdit}
                        onChange={(e) => updateLayer(selected.id, { fontFamily: e.target.value })}>
                        {[...new Set([...campaign.brandVersion.fonts, "Plus Jakarta Sans", "Inter", "Georgia", "Arial", "Courier New"])].map((f) => (
                          <option key={f} value={f}>{f}</option>
                        ))}
                      </select>
                    </Field>
                    <div className="grid grid-cols-2 gap-2">
                      <Field label="Font size (px)">
                        <input type="number" aria-label="Font size" min={8} max={400} value={selected.fontSize ?? 36} disabled={!canEdit}
                          onChange={(e) => updateLayer(selected.id, { fontSize: Number(e.target.value) }, false)}
                          onBlur={() => { if (scene) pushHistory(scene); }} />
                      </Field>
                      <Field label="Align">
                        <select aria-label="Text alignment" value={selected.align ?? "left"} disabled={!canEdit}
                          onChange={(e) => updateLayer(selected.id, { align: e.target.value as Layer["align"] })}>
                          <option value="left">Left</option>
                          <option value="center">Center</option>
                          <option value="right">Right</option>
                        </select>
                      </Field>
                    </div>
                  </>
                ) : null}
                {selected.type === "image" ? (
                  <>
                    <Field label="Asset">
                      <select aria-label="Image asset" value={selected.assetId ?? ""} disabled={!canEdit}
                        onChange={(e) => updateLayer(selected.id, { assetId: e.target.value ? Number(e.target.value) : null })}>
                        <option value="">— none —</option>
                        {assets.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                      </select>
                    </Field>
                    <Field label="Alt text">
                      <input aria-label="Image alt text" value={selected.alt ?? ""} disabled={!canEdit}
                        onChange={(e) => updateLayer(selected.id, { alt: e.target.value }, false)}
                        onBlur={() => { if (scene) pushHistory(scene); }} />
                    </Field>
                  </>
                ) : null}
                {(selected.type === "rect" || selected.type === "ellipse" || selected.type === "text") ? (
                  <Field label={selected.type === "text" ? "Text color" : "Fill color"}>
                    <span className="flex items-center gap-2">
                      <input type="color" aria-label="Layer color picker" value={/^#[0-9a-fA-F]{6}$/.test(selected.fill ?? "") ? selected.fill! : "#00d9ff"} disabled={!canEdit}
                        onChange={(e) => updateLayer(selected.id, { fill: e.target.value })} className="!w-12 shrink-0 p-0.5" />
                      <input aria-label="Layer color hex" value={selected.fill ?? ""} disabled={!canEdit}
                        onChange={(e) => updateLayer(selected.id, { fill: e.target.value }, false)}
                        onBlur={() => { if (scene) pushHistory(scene); }} />
                    </span>
                  </Field>
                ) : null}
                <div className="grid grid-cols-2 gap-2">
                  {(["x", "y", "width", "height"] as const).map((k) => (
                    <Field key={k} label={k === "x" || k === "y" ? `Position ${k} (px)` : `${k} (px)`}>
                      <input type="number" aria-label={`Layer ${k}`} value={Math.round(selected[k])} disabled={!canEdit}
                        onChange={(e) => updateLayer(selected.id, { [k]: Number(e.target.value) }, false)}
                        onBlur={() => { if (scene) pushHistory(scene); }} />
                    </Field>
                  ))}
                  <Field label="Rotation (°)">
                    <input type="number" aria-label="Layer rotation" min={-360} max={360} value={selected.rotation} disabled={!canEdit}
                      onChange={(e) => updateLayer(selected.id, { rotation: Number(e.target.value) }, false)}
                      onBlur={() => { if (scene) pushHistory(scene); }} />
                  </Field>
                  <Field label="Layer order">
                    <span className="flex gap-1.5">
                      <Btn variant="soft" onClick={() => updateLayer(selected.id, { zIndex: selected.zIndex + 1 })} disabled={!canEdit} disabledReason={!canEdit ? "Read-only role" : undefined}>Bring forward</Btn>
                      <Btn variant="soft" onClick={() => updateLayer(selected.id, { zIndex: Math.max(0, selected.zIndex - 1) })} disabled={!canEdit} disabledReason={!canEdit ? "Read-only role" : undefined}>Send back</Btn>
                    </span>
                  </Field>
                </div>
                <div className="flex gap-2 pt-1">
                  <Btn variant="soft" onClick={() => {
                    if (!scene) return;
                    const copy: Layer = { ...selected, id: uid(), x: selected.x + 30, y: selected.y + 30, zIndex: selected.zIndex + 1 };
                    mutateScene({ ...scene, layers: [...scene.layers, copy] });
                    setSelectedId(copy.id);
                  }} disabled={!canEdit} disabledReason={!canEdit ? "Read-only role" : undefined}>Duplicate</Btn>
                  <Btn variant="danger" onClick={() => {
                    if (!scene) return;
                    mutateScene({ ...scene, layers: scene.layers.filter((l) => l.id !== selected.id) });
                    setSelectedId(null);
                  }} disabled={!canEdit} disabledReason={!canEdit ? "Read-only role" : undefined}>Delete layer</Btn>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-sm text-[var(--dim)]">Select a layer on the canvas or in the layers list to edit its position, size, rotation and colors.</p>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
