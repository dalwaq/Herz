import { CAPTION_FONT, HALO, HALO_WIDTH, INK, LETTER_SPACING, MAX_FONT, MIN_FONT, RING_RADIUS, TEXT_RADIUS, TEXT_SPAN, isRtl } from "./stickerLayout";

/**
 * Draws the hand-drawn ring and the caption, in architect's capitals curving along the bottom,
 * onto a square styled sticker, so the finished image is the whole sticker (feed, prints, downloads).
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
    ctx.drawImage(img, (img.naturalWidth - size) / 2, (img.naturalHeight - size) / 2, size, size, 0, 0, size, size);
    const c = size / 2;
    const R = size / 2;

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

    const caption = text.trim().toUpperCase();
    if (caption) {
      await document.fonts.load(`${Math.round(R * MAX_FONT)}px ${CAPTION_FONT}`).catch(() => undefined);
      drawCaption(ctx, caption, c, R);
    }
    return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function drawCaption(ctx: CanvasRenderingContext2D, caption: string, c: number, R: number) {
  const r = R * TEXT_RADIUS;
  const room = r * TEXT_SPAN;
  const rtl = isRtl(caption);
  // Latin letters are placed one by one round the curve; Arabic and Hebrew words stay whole
  // so their letters still join, laid out right to left.
  const units = rtl ? caption.split(/\s+/).reverse() : [...caption];
  const widths = (font: number) => {
    ctx.font = `${font}px ${CAPTION_FONT}`;
    // Words are separated by a space; letters by a little extra tracking.
    const spacing = rtl ? ctx.measureText(" ").width : font * LETTER_SPACING;
    return units.map((u) => ctx.measureText(u).width + spacing);
  };
  let font = R * MAX_FONT;
  let w = widths(font);
  let total = w.reduce((a, b) => a + b, 0);
  if (total > room) {
    font = Math.max(R * MIN_FONT, font * (room / total));
    w = widths(font);
    total = w.reduce((a, b) => a + b, 0);
  }
  // Still too long at the smallest size: squeeze the letters to fit the arc.
  const squeeze = total > room ? room / total : 1;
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
    const step = (w[i]! * squeeze) / r;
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
