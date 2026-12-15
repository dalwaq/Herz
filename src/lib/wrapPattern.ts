import { TEMPLATE_PX } from "./cropPhoto";
import { PAPER } from "./stickerLayout";

// Wrapping paper: the person's drawing repeated across an A2 sheet as round motifs on cream
// paper, every other row shifted by half a step (a brick repeat), running off the edges like
// printed gift wrap. The same layout drives the preview (WrapSheet) and the printed file (makeWrap).

/** Motifs across one row. */
const ACROSS = 3;
/** Motif diameter as a share of the horizontal step; the rest is paper between them. */
const FILL = 0.8;

export type Tile = { x: number; y: number; d: number };

/** Where each motif sits on a sheet `w` wide and `h` tall (centres and diameter, in the same units). */
export function wrapTiles(w: number, h: number): Tile[] {
  const step = w / ACROSS;
  const rowStep = step * 0.87;
  const d = step * FILL;
  const tiles: Tile[] = [];
  for (let row = 0, y = rowStep / 2; y - d / 2 < h; row++, y += rowStep) {
    const shift = row % 2 === 0 ? step / 2 : 0;
    for (let x = shift - step; x - d / 2 < w; x += step) {
      if (x + d / 2 > 0) tiles.push({ x, y, d });
    }
  }
  return tiles;
}

/**
 * The printable sheet: the square motif (the person's styled drawing) cropped to a circle and
 * repeated over the whole A2 page, as a JPEG. Null when the browser can't read the motif.
 */
export async function makeWrap(motif: Blob): Promise<Blob | null> {
  const url = URL.createObjectURL(motif);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    if (!side) return null;
    const { w, h } = TEMPLATE_PX["wrap-a2"];
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);
    ctx.imageSmoothingQuality = "high";
    const sx = (img.naturalWidth - side) / 2;
    const sy = (img.naturalHeight - side) / 2;
    for (const t of wrapTiles(w, h)) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.d / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(img, sx, sy, side, side, t.x - t.d / 2, t.y - t.d / 2, t.d, t.d);
      ctx.restore();
    }
    return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}
