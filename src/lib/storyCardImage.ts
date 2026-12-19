import type { StoryLayout } from "../../convex/catalog";
import { CARD_PATH } from "../components/StoryCard";

/**
 * Draws a finished Story postcard as a PNG at print size (21 × 12.8 cm at 300 dpi), laid out
 * like StoryCard: the sketch, title, story and measurements in Architects Daughter capitals,
 * with the punched edge cut out. Used to save the card to a phone.
 */

const PX_PER_CM = 300 / 2.54;
const W = Math.round(21 * PX_PER_CM);
const H = Math.round(12.8 * PX_PER_CM);
const PAPER = "#faf6ee";
const INK = "#1d1d1d";
const FONT = '"Architects Daughter", cursive';

type Card = { src: string | null | undefined; title?: string; story?: string; measure?: string; layout?: StoryLayout };
type Box = { x: number; y: number; w: number; h: number };

const cm = (n: number) => n * PX_PER_CM;
const rtl = (s: string) => /[֐-ࣿ]/.test(s);

async function loadImage(src: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = src;
  await img.decode();
  return img;
}

/** Splits text into lines that fit the width, keeping the writer's own line breaks. */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines: string[] = [];
  for (const raw of text.split("\n")) {
    let line = "";
    for (const word of raw.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(next).width > width) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    lines.push(line);
  }
  return lines;
}

/** One run of text: its size, spacing above, alignment and whether it is in capitals. */
type Block = { text: string; size: number; lineHeight: number; gap: number; center?: boolean; caps?: boolean };

/** Lays out the blocks in the box (vertically centred if asked) and draws them. */
function drawText(ctx: CanvasRenderingContext2D, blocks: Block[], box: Box, middle: boolean) {
  const laid = blocks.map((b) => {
    ctx.font = `${b.size}px ${FONT}`;
    const lines = wrap(ctx, b.caps === false ? b.text : b.text.toUpperCase(), box.w);
    return { ...b, lines };
  });
  const height = laid.reduce((sum, b, i) => sum + (i ? b.gap : 0) + b.lines.length * b.size * b.lineHeight, 0);
  let y = box.y + (middle ? Math.max(0, (box.h - height) / 2) : 0);
  ctx.save();
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.w, box.h);
  ctx.clip();
  ctx.fillStyle = INK;
  ctx.textBaseline = "top";
  laid.forEach((b, i) => {
    if (i) y += b.gap;
    ctx.font = `${b.size}px ${FONT}`;
    for (const line of b.lines) {
      const right = rtl(line);
      ctx.direction = right ? "rtl" : "ltr";
      ctx.textAlign = b.center ? "center" : right ? "right" : "left";
      const x = b.center ? box.x + box.w / 2 : right ? box.x + box.w : box.x;
      ctx.fillText(line, x, y + (b.size * (b.lineHeight - 1)) / 2);
      y += b.size * b.lineHeight;
    }
  });
  ctx.restore();
}

/** Draws the image whole inside the box, centred. */
function drawContained(ctx: CanvasRenderingContext2D, img: HTMLImageElement, box: Box) {
  const scale = Math.min(box.w / img.naturalWidth, box.h / img.naturalHeight);
  const w = img.naturalWidth * scale;
  const h = img.naturalHeight * scale;
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.drawImage(img, box.x + (box.w - w) / 2, box.y + (box.h - h) / 2, w, h);
  ctx.restore();
}

export async function storyCardImage({ src, title = "", story = "", measure = "", layout = "side" }: Card): Promise<Blob | null> {
  await document.fonts.load(`40px ${FONT}`);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
  // The fold line in front of the punch strip.
  ctx.save();
  ctx.strokeStyle = "#a9a49a";
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.moveTo(cm(17.5), 0);
  ctx.lineTo(cm(17.5), H);
  ctx.stroke();
  ctx.restore();

  const img = src ? await loadImage(src) : null;
  const body = cm(0.28);
  const paragraphs = story.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const storyBlocks = (gap: number): Block[] => paragraphs.map((text, i) => ({ text, size: body, lineHeight: 1.3, gap: i ? cm(0.38) : gap }));

  if (layout === "side") {
    if (img) drawContained(ctx, img, { x: cm(0.8), y: cm(1), w: cm(8.4), h: cm(10.8) });
    const blocks: Block[] = [
      ...(title ? [{ text: title, size: cm(0.4), lineHeight: 1.2, gap: 0 }] : []),
      ...storyBlocks(title ? cm(0.42) : 0),
      ...(measure ? [{ text: measure, size: body, lineHeight: 1.3, gap: cm(0.4), caps: false }] : []),
    ];
    drawText(ctx, blocks, { x: cm(10), y: cm(1), w: cm(6.9), h: cm(10.8) }, true);
  } else {
    if (img) drawContained(ctx, img, { x: cm(1), y: cm(0.8), w: cm(15.5), h: cm(6.6) });
    const blocks: Block[] = [
      ...(title ? [{ text: title, size: cm(0.32), lineHeight: 1.3, gap: 0, center: true }] : []),
      ...storyBlocks(title ? cm(0.25) : 0),
      ...(measure ? [{ text: measure, size: body, lineHeight: 1.3, gap: cm(0.2), caps: false }] : []),
    ];
    drawText(ctx, blocks, { x: cm(1.2), y: cm(7.8), w: cm(15.1), h: H - cm(7.8) - cm(0.5) }, false);
  }

  // Cut out the zig-zag edge and the chevron holes.
  ctx.save();
  ctx.globalCompositeOperation = "destination-in";
  ctx.scale(W / 210, H / 128);
  ctx.fill(new Path2D(CARD_PATH), "evenodd");
  ctx.restore();
  return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
}

/**
 * Saves an image to the phone: the share sheet (with "Save Image" on iPhone and Android) where the
 * browser offers it, otherwise a normal download.
 */
export async function saveToDevice(blob: Blob, name: string): Promise<void> {
  const file = new File([blob], name, { type: blob.type });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (err) {
      // Closing the share sheet isn't an error; anything else falls back to a download.
      if (err instanceof DOMException && err.name === "AbortError") return;
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
