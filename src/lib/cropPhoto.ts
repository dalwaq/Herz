import type { Product } from "../../convex/catalog";

/**
 * The exact pixel size every upload is saved at, per template: stickers are a square the
 * circle sits in exactly; postcards and invitations are their printed size at 300 dpi.
 */
export const TEMPLATE_PX: Record<Product, { w: number; h: number; fit?: true }> = {
  sticker: { w: 1080, h: 1080 },
  "pc-a6": { w: 1748, h: 1240 }, // 14.8 × 10.5 cm
  "pc-5x7": { w: 2100, h: 1500 }, // 17.8 × 12.7 cm (sold as 13 × 18 cm)
  // Story postcards show the whole sketch, uncropped, within this size (see StoryCard).
  "pc-story": { w: 2400, h: 2400, fit: true },
  "ty-a6": { w: 1748, h: 1240 }, // 14.8 × 10.5 cm
  invite: { w: 2100, h: 1500 }, // 17.8 × 12.7 cm (sold as 13 × 18 cm)
  "wed-5x7": { w: 2100, h: 1500 }, // 17.8 × 12.7 cm (sold as 13 × 18 cm)
  "baby-5x7": { w: 2100, h: 1500 }, // 17.8 × 12.7 cm (sold as 13 × 18 cm)
  "bag-20": { w: 2362, h: 2362 }, // 20 × 20 cm
  "mono-10": { w: 1181, h: 1181 }, // 10 × 10 cm
  "box-20": { w: 2362, h: 2362 }, // 20 × 20 cm
  "biz-card": { w: 1004, h: 650 }, // 8.5 × 5.5 cm
  "pin-heart": { w: 354, h: 354 }, // 3 cm heart enamel pin, designed square (the heart is cut from it)
  // A2 wrapping paper (42 × 59.4 cm) at 150 dpi: plenty for gift wrap, and small enough for phone browsers to draw.
  "wrap-a2": { w: 2480, h: 3508 },
  "env-c6": { w: 1913, h: 1346 }, // 16.2 × 11.4 cm
  "env-a7": { w: 2175, h: 1575 }, // 18.4 × 13.3 cm
};

/**
 * Crops a photo to the centre of the template's shape and resizes it to TEMPLATE_PX as a JPEG,
 * so every upload fits its template the same way. Re-encoding also drops the photo's location
 * data. Returns null when this browser can't read the file (HEIC outside Safari).
 */
export async function cropPhoto(file: Blob, product: Product): Promise<Blob | null> {
  const template = TEMPLATE_PX[product];
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    // Browsers apply the photo's rotation (EXIF) to these sizes and to drawImage.
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (!w || !h) return null;
    // Fitted templates keep the photo's own proportions, only shrinking it to the size limit.
    const fit = template.fit ? Math.min(1, template.w / w, template.h / h) : 0;
    const outW = template.fit ? Math.round(w * fit) : template.w;
    const outH = template.fit ? Math.round(h * fit) : template.h;
    // The largest centred area with the template's proportions.
    const scale = Math.min(w / outW, h / outH);
    const cropW = outW * scale;
    const cropH = outH * scale;
    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    // White behind see-through PNGs; the vibe colour shows through it the same way.
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, outW, outH);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, (w - cropW) / 2, (h - cropH) / 2, cropW, cropH, 0, 0, outW, outH);
    return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * An extra picture to combine with the main one: kept whole (not cropped), shrunk so its longer
 * side is at most `maxPx`, as a JPEG without location data. Null when this browser can't read it.
 */
export async function shrinkPhoto(file: Blob, maxPx = 1600): Promise<Blob | null> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (!w || !h) return null;
    const scale = Math.min(1, maxPx / Math.max(w, h));
    const outW = Math.round(w * scale);
    const outH = Math.round(h * scale);
    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, outW, outH);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, outW, outH);
    return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.88));
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}
