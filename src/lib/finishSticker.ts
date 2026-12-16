import { ART_FEATHER, CAPTION_FONT, HALO, HALO_WIDTH, INK, LETTER_SPACING, MAX_FONT, MIN_FONT, PAPER, RING_RADIUS, TEXT_RADIUS, TEXT_SPAN, artBox, isRtl } from "./stickerLayout";

/**
 * Draws the hand-drawn ring and the caption, in architect's capitals curving along the bottom,
 * onto a square styled sticker, so the finished image is the whole sticker (feed, prints, downloads).
 * With a caption the artwork is shrunk and raised to end above the letters, so they don't cover it.
 */
export async function finishSticker(art: Blob, text: string): Promise<Blob | null> {
  const url = URL.createObjectURL(art);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const size = Math.min(img.naturalWidth, img.naturalHeight);
    if (!size) return null;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const c = size / 2;
    const R = size / 2;
    const sx = (img.naturalWidth - size) / 2;
    const sy = (img.naturalHeight - size) / 2;

    const caption = text.trim().toUpperCase();
    let layout: CaptionLayout | null = null;
    if (caption) {
      await document.fonts.load(`${Math.round(R * MAX_FONT)}px ${CAPTION_FONT}`).catch(() => undefined);
      layout = layoutCaption(ctx, caption, R);
    }

    const box = artBox(layout ? layout.font / R : 0, layout ? (layout.total * layout.squeeze) / (R * TEXT_RADIUS) : 0);
    if (box.size < 1) {
      // The circle stays the same size: the picture shrinks inside it, on its own background colour.
      ctx.fillStyle = paperColour(img, sx, sy, size);
      ctx.fillRect(0, 0, size, size);
      ctx.drawImage(featheredArt(img, sx, sy, size, Math.round(size * box.size)), Math.round(size * box.left), Math.round(size * box.top));
    } else {
      ctx.drawImage(img, sx, sy, size, size, 0, 0, size, size);
    }

    // Two slightly offset strokes read as a hand-drawn ink ring.
    ctx.strokeStyle = INK;
    ctx.lineWidth = R * 0.011;
    ctx.beginPath();
    ctx.arc(c, c, R * RING_RADIUS, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = R * 0.005;
    ctx.beginPath();
    ctx.arc(c + R * 0.007, c - R * 0.005, R * (RING_RADIUS - 0.006), 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    if (layout) drawCaption(ctx, layout, c, R);
    return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * The picture's background colour, to fill the circle around it once shrunk: the brighter half of
 * its edge pixels (the paper), so ink lines touching the edge don't darken it.
 */
function paperColour(img: HTMLImageElement, sx: number, sy: number, size: number): string {
  const n = 32;
  const small = document.createElement("canvas");
  small.width = small.height = n;
  const s = small.getContext("2d", { willReadFrequently: true });
  if (!s) return PAPER;
  s.drawImage(img, sx, sy, size, size, 0, 0, n, n);
  const data = s.getImageData(0, 0, n, n).data;
  const edge: [number, number, number][] = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (x > 0 && x < n - 1 && y > 0 && y < n - 1) continue;
      const i = (y * n + x) * 4;
      edge.push([data[i]!, data[i + 1]!, data[i + 2]!]);
    }
  }
  const light = edge.sort((a, b) => b[0] + b[1] + b[2] - (a[0] + a[1] + a[2])).slice(0, Math.ceil(edge.length / 2));
  const avg = (k: 0 | 1 | 2) => Math.round(light.reduce((t, p) => t + p[k], 0) / light.length);
  return `rgb(${avg(0)}, ${avg(1)}, ${avg(2)})`;
}

/** The picture at `side` pixels, cut to a circle whose edge fades out into the fill around it. */
function featheredArt(img: HTMLImageElement, sx: number, sy: number, size: number, side: number): HTMLCanvasElement {
  const out = document.createElement("canvas");
  out.width = out.height = side;
  const o = out.getContext("2d");
  if (!o) throw new Error("no 2d context");
  o.drawImage(img, sx, sy, size, size, 0, 0, side, side);
  o.globalCompositeOperation = "destination-in";
  const r = side / 2;
  const fade = o.createRadialGradient(r, r, r * (1 - ART_FEATHER), r, r, r);
  fade.addColorStop(0, "#000");
  fade.addColorStop(1, "rgba(0,0,0,0)");
  o.fillStyle = fade;
  o.fillRect(0, 0, side, side);
  return out;
}

type CaptionLayout = { units: string[]; widths: number[]; total: number; font: number; squeeze: number; rtl: boolean };

/** Sizes the caption to fit the bottom arc. */
function layoutCaption(ctx: CanvasRenderingContext2D, caption: string, R: number): CaptionLayout {
  const room = R * TEXT_RADIUS * TEXT_SPAN;
  const rtl = isRtl(caption);
  // Latin letters are placed one by one round the curve; Arabic and Hebrew words stay whole
  // so their letters still join, laid out right to left.
  const units = rtl ? caption.split(/\s+/).reverse() : [...caption];
  const measure = (font: number) => {
    ctx.font = `${font}px ${CAPTION_FONT}`;
    // Words are separated by a space; letters by a little extra tracking.
    const spacing = rtl ? ctx.measureText(" ").width : font * LETTER_SPACING;
    return units.map((u) => ctx.measureText(u).width + spacing);
  };
  let font = R * MAX_FONT;
  let widths = measure(font);
  let total = widths.reduce((a, b) => a + b, 0);
  if (total > room) {
    font = Math.max(R * MIN_FONT, font * (room / total));
    widths = measure(font);
    total = widths.reduce((a, b) => a + b, 0);
  }
  // Still too long at the smallest size: squeeze the letters to fit the arc.
  const squeeze = total > room ? room / total : 1;
  return { units, widths, total, font, squeeze, rtl };
}

function drawCaption(ctx: CanvasRenderingContext2D, { units, widths, total, font, squeeze, rtl }: CaptionLayout, c: number, R: number) {
  const r = R * TEXT_RADIUS;
  ctx.font = `${font}px ${CAPTION_FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.direction = rtl ? "rtl" : "ltr";
  ctx.fillStyle = INK;
  ctx.strokeStyle = INK;
  ctx.lineWidth = font * 0.025;
  // Reading left to right along the bottom means moving from the larger angle to the smaller.
  let angle = Math.PI / 2 + (total * squeeze) / r / 2;
  units.forEach((unit, i) => {
    const step = (widths[i]! * squeeze) / r;
    const mid = angle - step / 2;
    ctx.save();
    ctx.translate(c + r * Math.cos(mid), c + r * Math.sin(mid));
    ctx.rotate(mid - Math.PI / 2);
    ctx.scale(squeeze, 1);
    ctx.save();
    ctx.strokeStyle = HALO;
    ctx.lineWidth = font * HALO_WIDTH;
    ctx.lineJoin = "round";
    ctx.strokeText(unit, 0, 0);
    ctx.restore();
    ctx.fillText(unit, 0, 0);
    ctx.strokeText(unit, 0, 0);
    ctx.restore();
    angle -= step;
  });
}
