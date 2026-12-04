// Scene model + canvas renderer shared by the Design Studio editor, template
// previews, review previews and the PNG render pipeline. Geometry is always
// stored in true output pixels; the editor scales only for display.

export interface Layer {
  id: string;
  type: "text" | "image" | "rect" | "ellipse";
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  fill?: string;
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string;
  align?: "left" | "center" | "right";
  assetId?: number | null;
  alt?: string;
  role?: string;
}

export interface Scene {
  width: number;
  height: number;
  background: string;
  layers: Layer[];
}

export const PRESET_LIST = [
  { key: "1080x1080", width: 1080, height: 1080, label: "Square · 1080×1080" },
  { key: "1080x1350", width: 1080, height: 1350, label: "Portrait · 1080×1350" },
  { key: "1080x1920", width: 1080, height: 1920, label: "Story · 1080×1920" },
  { key: "1920x1080", width: 1920, height: 1080, label: "Landscape · 1920×1080" },
] as const;

/** Resolve $palette tokens in a template scene against a brand palette. */
export function resolveTokens(scene: Scene, palette: string[]): Scene {
  const [primary = "#00D9FF", accent = "#D4AF37"] = palette;
  const map: Record<string, string> = {
    $primary: primary,
    $accent: accent,
    $bg: "#F4F7FA",
    $surface: "#FFFFFF",
    $text: "#080A0F",
  };
  const swap = (v?: string) => (v && map[v] ? map[v] : v);
  return {
    ...scene,
    background: swap(scene.background) ?? scene.background,
    layers: scene.layers.map((l) => ({ ...l, fill: swap(l.fill) })),
  };
}

const imageCache = new Map<string, HTMLImageElement>();

export function loadImage(src: string): Promise<HTMLImageElement> {
  const cached = imageCache.get(src);
  if (cached && cached.complete && cached.naturalWidth > 0) return Promise.resolve(cached);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => reject(new Error(`Image failed to load: ${src.slice(0, 60)}`));
    img.src = src;
  });
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }
    let line = "";
    for (const word of words) {
      const trial = line ? `${line} ${word}` : word;
      if (ctx.measureText(trial).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = trial;
      }
    }
    if (line) lines.push(line);
  }
  return lines;
}

/**
 * Draws a scene onto a canvas sized exactly targetW×targetH (scene geometry
 * is scaled proportionally). Throws if an image layer's asset cannot load —
 * the render pipeline records that as a visible, retriable failure.
 */
export async function drawScene(
  canvas: HTMLCanvasElement,
  scene: Scene,
  assetUrls: Map<number, string>,
  targetW: number,
  targetH: number,
): Promise<void> {
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable in this browser.");
  const sx = targetW / scene.width;
  const sy = targetH / scene.height;
  ctx.fillStyle = scene.background || "#FFFFFF";
  ctx.fillRect(0, 0, targetW, targetH);
  const layers = [...scene.layers].sort((a, b) => a.zIndex - b.zIndex);
  for (const layer of layers) {
    ctx.save();
    const cx = (layer.x + layer.width / 2) * sx;
    const cy = (layer.y + layer.height / 2) * sy;
    ctx.translate(cx, cy);
    ctx.rotate(((layer.rotation || 0) * Math.PI) / 180);
    const w = layer.width * sx;
    const h = layer.height * sy;
    const left = -w / 2;
    const top = -h / 2;
    if (layer.type === "rect") {
      ctx.fillStyle = layer.fill || "#00D9FF";
      ctx.fillRect(left, top, w, h);
    } else if (layer.type === "ellipse") {
      ctx.fillStyle = layer.fill || "#D4AF37";
      ctx.beginPath();
      ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (layer.type === "image") {
      const src = layer.assetId != null ? assetUrls.get(layer.assetId) : undefined;
      if (!src) {
        throw new Error(
          `Image layer${layer.role ? ` (${layer.role})` : ""} references asset #${layer.assetId ?? "?"} which is not available in this workspace.`,
        );
      }
      const img = await loadImage(src);
      // Cover-fit the image into the layer box.
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.save();
      ctx.beginPath();
      ctx.rect(left, top, w, h);
      ctx.clip();
      ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();
    } else if (layer.type === "text") {
      const fontSize = (layer.fontSize ?? 36) * sx;
      ctx.fillStyle = layer.fill || "#080A0F";
      ctx.font = `${layer.fontWeight ?? "400"} ${fontSize}px ${layer.fontFamily ?? "Inter"}, sans-serif`;
      ctx.textBaseline = "top";
      const align = layer.align ?? "left";
      ctx.textAlign = align;
      const lines = wrapText(ctx, layer.text ?? "", w);
      const lineHeight = fontSize * 1.3;
      lines.forEach((line, i) => {
        const x = align === "center" ? 0 : align === "right" ? w / 2 : left;
        ctx.fillText(line, x, top + i * lineHeight);
      });
    }
    ctx.restore();
  }
}

/** Renders a scene at exact pixel size and returns the PNG blob. */
export async function renderScenePng(
  scene: Scene,
  assetUrls: Map<number, string>,
  targetW: number,
  targetH: number,
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  await drawScene(canvas, scene, assetUrls, targetW, targetH);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Canvas could not encode a PNG in this browser.");
  return blob;
}

import { bytesToBase64 } from "@hatch/space-sdk/client";

export async function blobToBase64(blob: Blob): Promise<string> {
  const buf = await blob.arrayBuffer();
  return bytesToBase64(new Uint8Array(buf));
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function downloadText(text: string, fileName: string, mime = "text/plain") {
  downloadBlob(new Blob([text], { type: mime }), fileName);
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 9);
}
