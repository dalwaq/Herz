import type { Occasion } from "../../convex/catalog";

// Digital greeting cards (/upload/greeting): a ready-made design, a greeting picked from a short
// list, the sender's name, and a font. The browser writes the words onto the design (see
// drawGreetingCard), so what people see is exactly what they send.

/** Part of the design, as fractions of its width (x, w) and height (y, h). */
export type Box = { x: number; y: number; w: number; h: number };
type Words = { en: string; ar: string };

/**
 * One design: a finished picture in public/img/greetings/ with the spots its greeting and name are
 * written in, and their colour. A design whose picture is missing simply isn't shown.
 */
export type GreetingDesign = { id: string; name: Words; image: string; greetingBox: Box; nameBox: Box; color: string };

// Samples until the real designs are added: replace these with the HERZ templates.
export const GREETING_DESIGNS: GreetingDesign[] = [
  {
    id: "sample-cream",
    name: { en: "Cream and gold", ar: "كريمي وذهبي" },
    image: "/img/greetings/sample-cream.webp",
    greetingBox: { x: 0.27, y: 0.5, w: 0.46, h: 0.12 },
    nameBox: { x: 0.3, y: 0.66, w: 0.4, h: 0.06 },
    color: "#8a6a2f",
  },
  {
    id: "sample-green",
    name: { en: "Green and gold", ar: "أخضر وذهبي" },
    image: "/img/greetings/sample-green.webp",
    greetingBox: { x: 0.27, y: 0.5, w: 0.46, h: 0.12 },
    nameBox: { x: 0.3, y: 0.66, w: 0.4, h: 0.06 },
    color: "#e9d39c",
  },
];

/** The greetings people pick from, written in Arabic on every card. */
export type Greeting = { id: string; text: string; occasion: Occasion; label: Words };
export const GREETINGS: Greeting[] = [
  { id: "shahar", text: "مبارك عليكم الشهر", occasion: "ramadan", label: { en: "Mubarak alaykum il shahar", ar: "مبارك عليكم الشهر" } },
  { id: "eid", text: "عيدكم مبارك", occasion: "eid", label: { en: "Eidkum Mubarak", ar: "عيدكم مبارك" } },
];

/**
 * The fonts people pick from. `google` loads a Google Font (its css2 "family=" value); `file` loads
 * a font file put in public/fonts/greetings/. Each needs Arabic letters.
 */
export type GreetingFont = { id: string; label: string; family: string; google?: string; file?: string };
export const GREETING_FONTS: GreetingFont[] = [
  { id: "ruqaa", label: "رقعة", family: "Aref Ruqaa", google: "Aref+Ruqaa:wght@700" },
  { id: "amiri", label: "أميري", family: "Amiri", google: "Amiri:wght@700" },
  { id: "reem-kufi", label: "ريم كوفي", family: "Reem Kufi", google: "Reem+Kufi:wght@600" },
  { id: "kufi", label: "كوفي", family: "Noto Kufi Arabic", google: "Noto+Kufi+Arabic:wght@600" },
];

/** Most letters in a name. */
export const MAX_NAME = 40;

const loading = new Map<string, Promise<void>>();

/** Loads a font (once) so the canvas can draw with it. */
export function loadGreetingFont(font: GreetingFont, sample: string): Promise<void> {
  let p = loading.get(font.id);
  if (!p) {
    p = (async () => {
      if (font.file) {
        const face = new FontFace(font.family, `url(${font.file})`);
        document.fonts.add(await face.load());
      } else if (font.google) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = `https://fonts.googleapis.com/css2?family=${font.google}&display=swap`;
        await new Promise<void>((resolve) => {
          link.onload = link.onerror = () => resolve();
          document.head.append(link);
        });
      }
    })().catch(() => undefined);
    loading.set(font.id, p);
  }
  // Google fonts arrive in pieces by alphabet: ask for the letters actually used.
  return p.then(() => document.fonts.load(`700 48px "${font.family}"`, sample).then(() => undefined, () => undefined));
}

/** Writes one line in its box, centred, shrunk until it fits. */
function fitLine(ctx: CanvasRenderingContext2D, text: string, box: Box, W: number, H: number, family: string, color: string) {
  if (!text) return;
  const bw = box.w * W;
  const bh = box.h * H;
  let size = bh * 0.8;
  ctx.font = `700 ${size}px "${family}", "Noto Kufi Arabic", sans-serif`;
  while (ctx.measureText(text).width > bw && size > 8) {
    size *= 0.94;
    ctx.font = `700 ${size}px "${family}", "Noto Kufi Arabic", sans-serif`;
  }
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.direction = "rtl";
  ctx.fillText(text, (box.x + box.w / 2) * W, (box.y + box.h / 2) * H);
}

/** Draws the design with its greeting and name onto `canvas`, at the design picture's own size. */
export function drawGreetingCard(canvas: HTMLCanvasElement, img: HTMLImageElement, design: GreetingDesign, greeting: string, name: string, family: string) {
  const W = img.naturalWidth;
  const H = img.naturalHeight;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.drawImage(img, 0, 0, W, H);
  fitLine(ctx, greeting, design.greetingBox, W, H, family, design.color);
  fitLine(ctx, name.trim(), design.nameBox, W, H, family, design.color);
}
