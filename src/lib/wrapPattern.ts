import { TEMPLATE_PX } from "./cropPhoto";

// Wrapping paper: the person's square drawing repeated edge to edge over an A2 sheet, with no
// paper showing between copies, like the house designs in public/img/wrapping/. Neighbouring
// copies are mirrored (a "mirror repeat"), so every edge meets its own reflection and the seams
// disappear. The same layout drives the preview (WrapSheet) and the printed file (makeWrap).

/** Copies across the sheet. */
const ACROSS = 3;

/** One copy: its top-left corner, side, and whether it is flipped left-right / upside down. */
export type Tile = { x: number; y: number; size: number; flipX: boolean; flipY: boolean };

/** Where each copy sits on a sheet `w` wide and `h` tall (in the same units). */
export function wrapTiles(w: number, h: number): Tile[] {
  const size = w / ACROSS;
  const tiles: Tile[] = [];
  for (let row = 0; row * size < h; row++) {
    for (let col = 0; col < ACROSS; col++) {
      tiles.push({ x: col * size, y: row * size, size, flipX: col % 2 === 1, flipY: row % 2 === 1 });
    }
  }
  return tiles;
}

/**
 * The printable sheet: the square motif (the person's styled drawing) mirror-repeated over the
 * whole A2 page, as a JPEG. Null when the browser can't read the motif.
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
    ctx.imageSmoothingQuality = "high";
    const sx = (img.naturalWidth - side) / 2;
    const sy = (img.naturalHeight - side) / 2;
    for (const t of wrapTiles(w, h)) {
      ctx.save();
      // Flip around the tile's own centre.
      ctx.translate(t.x + t.size / 2, t.y + t.size / 2);
      ctx.scale(t.flipX ? -1 : 1, t.flipY ? -1 : 1);
      // A hair of overlap so no hairline gap shows between copies.
      ctx.drawImage(img, sx, sy, side, side, -t.size / 2 - 0.5, -t.size / 2 - 0.5, t.size + 1, t.size + 1);
      ctx.restore();
    }
    return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}
