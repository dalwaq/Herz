/** Every sticker photo is saved at this size: a square the circle sits in exactly. */
export const STICKER_PX = 1080;

/**
 * Crops a photo to a centred square and resizes it to STICKER_PX × STICKER_PX as a JPEG,
 * so every sticker is the same round shape and size. Re-encoding also drops the photo's
 * location data. Returns null when this browser can't read the file (HEIC outside Safari).
 */
export async function squarePhoto(file: Blob): Promise<Blob | null> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    // Browsers apply the photo's rotation (EXIF) to these sizes and to drawImage.
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (!w || !h) return null;
    const side = Math.min(w, h);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = STICKER_PX;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    // White behind see-through PNGs; the vibe colour shows through it the same way.
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, STICKER_PX, STICKER_PX);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, (w - side) / 2, (h - side) / 2, side, side, 0, 0, STICKER_PX, STICKER_PX);
    return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}
