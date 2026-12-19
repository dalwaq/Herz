// Turns the AI's black-ink monogram into the two looks the Monogram page offers, in the browser and
// without another AI call, so the letters never change between them:
//   inkOnWhite: solid black letters on pure white (any paper tone or grey the AI added is removed).
//   embossed:   the same letters raised from plain white paper, shown only by soft shadows, with
//               light from the top left. The paper itself stays pure white.

/** Grey at or below this is full ink; at or above WHITE it's paper. Between, a soft edge. */
const BLACK = 70;
const WHITE = 190;

/** How much ink each pixel holds, 0 (paper) to 1 (black), from RGBA pixels. */
export function inkAmount(rgba: Uint8ClampedArray, w: number, h: number): Float32Array {
  const ink = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const r = rgba[i * 4]!, g = rgba[i * 4 + 1]!, b = rgba[i * 4 + 2]!, a = rgba[i * 4 + 3]! / 255;
    // Transparent counts as paper.
    const grey = 255 - a * (255 - (0.299 * r + 0.587 * g + 0.114 * b));
    ink[i] = Math.min(1, Math.max(0, (WHITE - grey) / (WHITE - BLACK)));
  }
  return ink;
}

/** Black letters on pure white. */
export function inkPixels(ink: Float32Array): Uint8ClampedArray<ArrayBuffer> {
  const out = new Uint8ClampedArray(ink.length * 4);
  for (let i = 0; i < ink.length; i++) {
    const v = Math.round(255 * (1 - ink[i]!));
    out[i * 4] = out[i * 4 + 1] = out[i * 4 + 2] = v;
    out[i * 4 + 3] = 255;
  }
  return out;
}

/** Box blur, run three times: close to a Gaussian, and fast on a 1181 px square. */
function blur(src: Float32Array, w: number, h: number, r: number): Float32Array {
  let a = Float32Array.from(src);
  let b = new Float32Array(src.length);
  const pass = (from: Float32Array, to: Float32Array, horizontal: boolean) => {
    const lines = horizontal ? h : w;
    const len = horizontal ? w : h;
    const step = horizontal ? 1 : w;
    const norm = 1 / (2 * r + 1);
    for (let line = 0; line < lines; line++) {
      const start = horizontal ? line * w : line;
      let sum = 0;
      // Beyond the edges counts as the edge pixel (plain paper in practice).
      for (let k = -r; k <= r; k++) sum += from[start + Math.min(len - 1, Math.max(0, k)) * step]!;
      for (let i = 0; i < len; i++) {
        to[start + i * step] = sum * norm;
        const add = Math.min(len - 1, i + r + 1);
        const drop = Math.max(0, i - r);
        sum += from[start + add * step]! - from[start + drop * step]!;
      }
    }
  };
  for (let n = 0; n < 3; n++) {
    pass(a, b, true);
    pass(b, a, false);
  }
  return a;
}

/**
 * The letters blind-embossed in white paper. Pure white everywhere except the shadows: the slopes
 * facing away from the light (bottom right) and a faint shadow the raised letters cast.
 */
export function embossPixels(ink: Float32Array, w: number, h: number): Uint8ClampedArray<ArrayBuffer> {
  const size = Math.max(w, h);
  // The raised letters' rounded shoulders, and the shadow they cast down and to the right.
  const bevel = Math.max(2, Math.round(size * 0.005));
  const height = blur(ink, w, h, bevel);
  const castR = Math.max(3, Math.round(size * 0.008));
  const offset = Math.max(2, Math.round(size * 0.006));
  const cast = blur(ink, w, h, castR);

  const out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const xl = Math.max(0, x - 1), xr = Math.min(w - 1, x + 1);
      const yu = Math.max(0, y - 1), yd = Math.min(h - 1, y + 1);
      // Slope of the raised paper. Facing the top-left light: lit (stays white). Facing away: shadow.
      const gx = height[y * w + xr]! - height[y * w + xl]!;
      const gy = height[yd * w + x]! - height[yu * w + x]!;
      const facing = ((gx + gy) / Math.SQRT2) * bevel; // about -1 to 1
      let shade = Math.max(0, -facing) * 150;
      // A light shading on the lit slopes too, so thin strokes still read as raised.
      shade += Math.max(0, facing) * 22;
      // Cast shadow: the letters' shape moved down-right, only where the paper isn't raised.
      const sx = x - offset, sy = y - offset;
      const behind = sx >= 0 && sy >= 0 ? cast[sy * w + sx]! : 0;
      shade += behind * (1 - height[i]!) * 55;
      const v = Math.round(255 - Math.min(shade, 170));
      out[i * 4] = out[i * 4 + 1] = out[i * 4 + 2] = v;
      out[i * 4 + 3] = 255;
    }
  }
  return out;
}

async function toCanvas(blob: Blob): Promise<{ canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; data: ImageData }> {
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();
  return { canvas, ctx, data: ctx.getImageData(0, 0, canvas.width, canvas.height) };
}

function canvasBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("canvas empty"))), "image/jpeg", 0.92));
}

/** The AI's drawing as clean black ink on pure white, and the same letters embossed in white paper. */
export async function monogramLooks(drawing: Blob): Promise<{ ink: Blob; embossed: Blob }> {
  const { canvas, ctx, data } = await toCanvas(drawing);
  const { width: w, height: h } = canvas;
  const ink = inkAmount(data.data, w, h);
  ctx.putImageData(new ImageData(inkPixels(ink), w, h), 0, 0);
  const inkBlob = await canvasBlob(canvas);
  ctx.putImageData(new ImageData(embossPixels(ink, w, h), w, h), 0, 0);
  return { ink: inkBlob, embossed: await canvasBlob(canvas) };
}
