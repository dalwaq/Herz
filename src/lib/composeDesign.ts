import type { Box, Design, Shape, Slot, TextSlot } from "./postcardDesigns";
import { isRtl } from "./stickerLayout";

/** What the customer put in each spot: a picture (photo or logo) or their words. Missing = unchanged. */
export type Fills = Record<string, HTMLImageElement | string | undefined>;

/** Whether a spot has been changed from the design's own artwork. */
export function isChanged(slot: Slot, fill: Fills[string]): boolean {
  if (slot.kind === "text") return typeof fill === "string" && fill.trim() !== slot.text;
  if (slot.kind === "logo" && slot.name && typeof fill === "string") return fill.trim() !== "";
  return fill instanceof HTMLImageElement;
}

/** Required spots the customer hasn't filled with their own picture, logo or words yet. */
export function missingSpots(design: Design, fills: Fills): Slot[] {
  return design.slots.filter((s) => {
    if (!s.required) return false;
    const fill = fills[s.id];
    // Emptying the words counts as a change elsewhere (it clears them), but not as their own words.
    if (typeof fill === "string" && fill.trim() === "") return true;
    return !isChanged(s, fill);
  });
}

/** Loads the fonts the design's words use, so the first drawing already has them. */
export async function loadDesignFonts(design: Design): Promise<void> {
  const styles = design.slots.flatMap((s) => (s.kind === "text" ? [s] : s.kind === "logo" && s.name ? [s.name] : []));
  const fonts = styles.map((s) => `${s.weight ?? 400} 32px ${s.font}`);
  await Promise.all(fonts.map((f) => document.fonts.load(f).catch(() => undefined)));
}

/**
 * Draws the design at `width` pixels wide (its own proportions) with the customer's changes:
 * each changed spot first gets its patch painted over the old content, then the new picture,
 * logo or words.
 */
export function drawDesign(canvas: HTMLCanvasElement, design: Design, base: HTMLImageElement, fills: Fills, width: number): void {
  const W = Math.round(width);
  const H = Math.round((width * base.naturalHeight) / base.naturalWidth);
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(base, 0, 0, W, H);
  const px = (b: Box) => ({ x: b.x * W, y: b.y * H, w: b.w * W, h: b.h * H });

  for (const slot of design.slots) {
    const fill = fills[slot.id];
    if (!isChanged(slot, fill)) continue;
    if (slot.patch) {
      const to = px(slot.patch.box ?? slot.box);
      shapePath(ctx, to, slot.patch.shape ?? slot.shape ?? "rect");
      if (slot.patch.from) {
        ctx.drawImage(softCopy(base, slot.patch.from, to, slot.patch.feather), to.x, to.y);
      } else {
        ctx.fillStyle = slot.patch.color;
        ctx.fill();
      }
    }
    const box = px(slot.box);
    if (slot.kind === "text") {
      drawWords(ctx, slot, String(fill ?? ""), box);
    } else if (slot.kind === "logo" && slot.name && typeof fill === "string") {
      // A typed name in place of a logo, written in the design's own lettering.
      const n = slot.name;
      const align = slot.align === "end" ? "right" : slot.align === "center" ? "center" : "left";
      drawWords(ctx, { ...slot, ...n, kind: "text", text: "", align, lines: 1 }, fill, box);
    } else if (fill instanceof HTMLImageElement) {
      ctx.save();
      shapePath(ctx, box, slot.shape ?? "rect");
      ctx.clip();
      const iw = fill.naturalWidth;
      const ih = fill.naturalHeight;
      if (slot.kind === "photo") {
        // Fills the spot, cropped to its centre.
        if (slot.blend === "multiply") ctx.globalCompositeOperation = "multiply";
        const s = Math.max(box.w / iw, box.h / ih);
        ctx.drawImage(fill, box.x + (box.w - iw * s) / 2, box.y + (box.h - ih * s) / 2, iw * s, ih * s);
      } else {
        // Shown whole, as large as fits, lined up as the design asks.
        const s = Math.min(box.w / iw, box.h / ih);
        const w = iw * s;
        const room = box.w - w;
        const left = slot.align === "center" ? room / 2 : slot.align === "end" ? room : 0;
        ctx.drawImage(fill, box.x + left, box.y + (box.h - ih * s) / 2, w, ih * s);
      }
      ctx.restore();
    }
  }
}

/** A part of the design, resized to `to`, whose edges fade out so it blends into the paper around it. */
function softCopy(base: HTMLImageElement, from: Box, to: { w: number; h: number }, soft = 0.18): HTMLCanvasElement {
  const w = Math.max(1, Math.round(to.w));
  const h = Math.max(1, Math.round(to.h));
  const nw = base.naturalWidth;
  const nh = base.naturalHeight;
  const copy = document.createElement("canvas");
  copy.width = w;
  copy.height = h;
  const c = copy.getContext("2d");
  if (!c) return copy;
  // Scaled to the width, then repeated down (every other copy mirrored, so no seam shows) rather
  // than stretched, which would coarsen the paper's grain.
  const sx = from.x * nw;
  const sy = from.y * nh;
  const sw = from.w * nw;
  const sh = from.h * nh;
  const tile = sh * (w / sw);
  for (let y = 0, i = 0; y < h; y += tile, i++) {
    c.save();
    if (i % 2 === 1) {
      c.translate(0, 2 * y + tile);
      c.scale(1, -1);
    }
    c.drawImage(base, sx, sy, sw, sh, 0, y, w, tile);
    c.restore();
  }
  // Fade = horizontal ramp × vertical ramp.
  const feather = Math.min(w, h) * soft;
  const mask = document.createElement("canvas");
  mask.width = w;
  mask.height = h;
  const m = mask.getContext("2d");
  if (!m) return copy;
  const ramp = (g: CanvasGradient, size: number) => {
    const f = Math.min(0.5, feather / size);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(f, "#000");
    g.addColorStop(1 - f, "#000");
    g.addColorStop(1, "rgba(0,0,0,0)");
    return g;
  };
  m.fillStyle = ramp(m.createLinearGradient(0, 0, w, 0), w);
  m.fillRect(0, 0, w, h);
  m.globalCompositeOperation = "destination-in";
  m.fillStyle = ramp(m.createLinearGradient(0, 0, 0, h), h);
  m.fillRect(0, 0, w, h);
  c.globalCompositeOperation = "destination-in";
  c.drawImage(mask, 0, 0);
  return copy;
}

function shapePath(ctx: CanvasRenderingContext2D, b: { x: number; y: number; w: number; h: number }, shape: Shape) {
  ctx.beginPath();
  if (shape === "ellipse") ctx.ellipse(b.x + b.w / 2, b.y + b.h / 2, b.w / 2, b.h / 2, 0, 0, Math.PI * 2);
  else ctx.rect(b.x, b.y, b.w, b.h);
}

/** Writes the words as large as fits the spot, wrapping onto up to `slot.lines` lines. */
function drawWords(ctx: CanvasRenderingContext2D, slot: TextSlot, raw: string, box: { x: number; y: number; w: number; h: number }) {
  const words = (slot.caps ? raw.toUpperCase() : raw).trim();
  if (!words) return; // Emptied: the patch alone clears the old words.
  const maxLines = slot.lines ?? 1;
  const tracking = slot.tracking ?? 0;
  const setFont = (size: number) => {
    ctx.font = `${slot.weight ?? 400} ${size}px ${slot.font}`;
    ctx.letterSpacing = `${size * tracking}px`;
  };
  const width = (line: string) => ctx.measureText(line).width;

  // Largest size (whole pixels) at which the words wrap into the allowed lines within the box.
  let size = Math.floor(box.h / maxLines / 1.15);
  let lines: string[] = [words];
  for (; size >= 6; size--) {
    setFont(size);
    lines = wrap(words, box.w, maxLines, width);
    if (lines.length <= maxLines && lines.every((l) => width(l) <= box.w) && lines.length * size * 1.15 <= box.h) break;
  }
  setFont(Math.max(size, 6));

  const rtl = isRtl(words);
  ctx.direction = rtl ? "rtl" : "ltr";
  ctx.fillStyle = slot.color;
  ctx.textBaseline = "middle";
  const align = slot.align ?? "center";
  ctx.textAlign = align;
  const x = align === "left" ? box.x : align === "right" ? box.x + box.w : box.x + box.w / 2;
  const lineH = size * 1.15;
  const top = box.y + (box.h - lines.length * lineH) / 2 + lineH / 2;
  lines.forEach((line, i) => ctx.fillText(line, x, top + i * lineH, box.w));
}

/** Breaks the words into lines no wider than `max`, using at most `count` lines (the last keeps the rest). */
function wrap(text: string, max: number, count: number, width: (s: string) => number): string[] {
  if (count <= 1) return [text];
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && width(next) > max && lines.length < count - 1) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  lines.push(line);
  return lines;
}

/** Loads a picture file (or URL) as an image, or null when this browser can't read it. */
// Object URLs for customer pictures stay alive while the image is in use; they are freed when the page closes.
export async function loadImage(src: Blob | string): Promise<HTMLImageElement | null> {
  const img = new Image();
  img.src = typeof src === "string" ? src : URL.createObjectURL(src);
  try {
    await img.decode();
    return img;
  } catch {
    return null;
  }
}
