/**
 * Turns a photo into a pencil sketch in the browser, with no AI: the classic "colour dodge" sketch
 * (the grey photo divided by a blurred negative of itself), then drawn in graphite on the story card's
 * cream paper. Every story card goes through the same steps, so every sketch looks alike.
 */

/** Longest side of the finished sketch, in pixels. */
const MAX_SIDE = 2000;
/** The story card's paper and the pencil's darkest tone. */
const PAPER = [250, 246, 238];
const GRAPHITE = [38, 35, 31];

export type LoadedPhoto = { img: HTMLImageElement; width: number; height: number; release: () => void };

/** Opens a photo so its size can be checked before it is sketched. Null when this browser can't read it (HEIC outside Safari). */
export async function loadPhoto(file: Blob): Promise<LoadedPhoto | null> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    if (!img.naturalWidth || !img.naturalHeight) throw new Error("empty image");
    return { img, width: img.naturalWidth, height: img.naturalHeight, release: () => URL.revokeObjectURL(url) };
  } catch {
    URL.revokeObjectURL(url);
    return null;
  }
}

/** Three passes of a box blur, close to a Gaussian blur, on one channel. */
function blur(src: Float32Array, w: number, h: number, r: number): Float32Array {
  let a: Float32Array = src;
  let b: Float32Array = new Float32Array(src.length);
  const pass = (from: Float32Array, to: Float32Array, horizontal: boolean) => {
    const lines = horizontal ? h : w;
    const len = horizontal ? w : h;
    const step = horizontal ? 1 : w;
    const size = 2 * r + 1;
    for (let line = 0; line < lines; line++) {
      const start = horizontal ? line * w : line;
      const at = (i: number) => from[start + Math.min(len - 1, Math.max(0, i)) * step]!;
      let sum = 0;
      for (let i = -r; i <= r; i++) sum += at(i);
      for (let i = 0; i < len; i++) {
        to[start + i * step] = sum / size;
        sum += at(i + r + 1) - at(i - r);
      }
    }
  };
  for (let n = 0; n < 3; n++) {
    pass(a, b, true);
    [a, b] = [b, a];
    pass(a, b, false);
    [a, b] = [b, a];
  }
  return a;
}

/** Draws the photo as a pencil sketch on cream paper and returns it as a JPEG. */
export async function sketchPhoto(photo: LoadedPhoto): Promise<Blob | null> {
  const scale = Math.min(1, MAX_SIDE / Math.max(photo.width, photo.height));
  const w = Math.round(photo.width * scale);
  const h = Math.round(photo.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.fillStyle = "#fff"; // see-through PNGs sketch on white
  ctx.fillRect(0, 0, w, h);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(photo.img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h);
  const px = data.data;

  const grey = new Float32Array(w * h);
  const negative = new Float32Array(w * h);
  for (let i = 0; i < grey.length; i++) {
    const g = 0.299 * px[i * 4]! + 0.587 * px[i * 4 + 1]! + 0.114 * px[i * 4 + 2]!;
    grey[i] = g;
    negative[i] = 255 - g;
  }
  const soft = blur(negative, w, h, Math.max(2, Math.round(Math.max(w, h) / 220)));

  for (let i = 0; i < grey.length; i++) {
    // Colour dodge: flat areas go white, edges stay as pencil lines.
    const dodge = Math.min(255, (grey[i]! * 255) / Math.max(1, 255 - soft[i]!));
    // Darken the lines a little so they read like pencil rather than a faded photo.
    const v = Math.pow(dodge / 255, 2.2);
    for (let c = 0; c < 3; c++) px[i * 4 + c] = GRAPHITE[c]! + (PAPER[c]! - GRAPHITE[c]!) * v;
    px[i * 4 + 3] = 255;
  }
  ctx.putImageData(data, 0, 0);
  return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
}
