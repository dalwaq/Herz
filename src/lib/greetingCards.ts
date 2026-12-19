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
export type GreetingDesign = {
  id: string;
  name: Words;
  image: string;
  /** Where the greeting is written. Left out when the greeting is part of the picture (see fixedGreeting). */
  greetingBox?: Box;
  /** The greeting (a GREETINGS id) already drawn in the picture: it's the only one offered for this design. */
  fixedGreeting?: string;
  nameBox: Box;
  color: string;
};

// HERZ designs: the original cards with their words wiped. Each box is where the original greeting
// and name sat, so the new words land in the same place, in the original colour.
export const GREETING_DESIGNS: GreetingDesign[] = [
  { id: "pink-lanterns", name: { en: "Pink lanterns", ar: "فوانيس وردية" }, image: "/img/greetings/pink-lanterns.webp", greetingBox: { x: 0.255, y: 0.55, w: 0.244, h: 0.194 }, nameBox: { x: 0.596, y: 0.723, w: 0.279, h: 0.105 }, color: "#724c49" },
  { id: "watercolour-lanterns", name: { en: "Watercolour lanterns", ar: "فوانيس مائية" }, image: "/img/greetings/watercolour-lanterns.webp", greetingBox: { x: 0.165, y: 0.574, w: 0.681, h: 0.195 }, nameBox: { x: 0.365, y: 0.815, w: 0.34, h: 0.127 }, color: "#222222" },
  { id: "teal-lanterns", name: { en: "Teal lanterns", ar: "فوانيس فيروزية" }, image: "/img/greetings/teal-lanterns.webp", greetingBox: { x: 0.266, y: 0.255, w: 0.505, h: 0.399 }, nameBox: { x: 0.5, y: 0.814, w: 0.397, h: 0.095 }, color: "#696b6b" },
  { id: "cream-lanterns", name: { en: "Lanterns on cream", ar: "فوانيس على كريمي" }, image: "/img/greetings/cream-lanterns.webp", greetingBox: { x: 0.225, y: 0.204, w: 0.504, h: 0.397 }, nameBox: { x: 0.228, y: 0.82, w: 0.521, h: 0.071 }, color: "#0d67ba" },
  { id: "beige-lanterns", name: { en: "Beige lanterns", ar: "فوانيس بيج" }, image: "/img/greetings/beige-lanterns.webp", greetingBox: { x: 0.242, y: 0.226, w: 0.506, h: 0.399 }, nameBox: { x: 0.244, y: 0.807, w: 0.513, h: 0.08 }, color: "#574b44" },
  { id: "patterned-moon", name: { en: "Patterned crescent", ar: "هلال مزخرف" }, image: "/img/greetings/patterned-moon.webp", greetingBox: { x: 0.35, y: 0.19, w: 0.39, h: 0.119 }, nameBox: { x: 0.435, y: 0.321, w: 0.294, h: 0.068 }, color: "#3f7189" },
  { id: "sparkle-crescent", name: { en: "Sparkle crescent", ar: "هلال لامع" }, image: "/img/greetings/sparkle-crescent.webp", greetingBox: { x: 0.3, y: 0.33, w: 0.44, h: 0.13 }, nameBox: { x: 0.32, y: 0.57, w: 0.4, h: 0.09 }, color: "#6b6565" },
  { id: "sheep", name: { en: "Sheep", ar: "خراف" }, image: "/img/greetings/sheep.webp", greetingBox: { x: 0.35, y: 0.771, w: 0.282, h: 0.077 }, nameBox: { x: 0.35, y: 0.865, w: 0.282, h: 0.067 }, color: "#5f5a5a" },
  { id: "green-gold-leaves", name: { en: "Green and gold leaves", ar: "أوراق خضراء وذهبية" }, image: "/img/greetings/green-gold-leaves.webp", greetingBox: { x: 0.43, y: 0.589, w: 0.37, h: 0.076 }, nameBox: { x: 0.419, y: 0.684, w: 0.356, h: 0.067 }, color: "#788162" },
  { id: "blue-bouquet", name: { en: "Blue bouquet", ar: "باقة زرقاء" }, image: "/img/greetings/blue-bouquet.webp", greetingBox: { x: 0.349, y: 0.775, w: 0.278, h: 0.068 }, nameBox: { x: 0.349, y: 0.858, w: 0.278, h: 0.062 }, color: "#585c6c" },
  { id: "eucalyptus", name: { en: "Eucalyptus", ar: "أوكالبتوس" }, image: "/img/greetings/eucalyptus.webp", greetingBox: { x: 0.164, y: 0.208, w: 0.335, h: 0.406 }, nameBox: { x: 0.179, y: 0.728, w: 0.318, h: 0.102 }, color: "#1e1e1e" },
  { id: "cream-leaves", name: { en: "Leaves on cream", ar: "أوراق على كريمي" }, image: "/img/greetings/cream-leaves.webp", greetingBox: { x: 0.351, y: 0.415, w: 0.413, h: 0.162 }, nameBox: { x: 0.426, y: 0.594, w: 0.26, h: 0.066 }, color: "#70828a" },
  { id: "blue-watercolour", name: { en: "Blue watercolour", ar: "ألوان مائية زرقاء" }, image: "/img/greetings/blue-watercolour.webp", greetingBox: { x: 0.314, y: 0.414, w: 0.412, h: 0.163 }, nameBox: { x: 0.389, y: 0.594, w: 0.26, h: 0.066 }, color: "#72858e" },
  { id: "modern-calligraphy", name: { en: "Modern calligraphy", ar: "خط حديث" }, image: "/img/greetings/modern-calligraphy.webp", fixedGreeting: "shahar", nameBox: { x: 0.03, y: 0.855, w: 0.292, h: 0.076 }, color: "#111111" },
  { id: "classic-calligraphy", name: { en: "Classic calligraphy", ar: "خط كلاسيكي" }, image: "/img/greetings/classic-calligraphy.webp", fixedGreeting: "shahar", nameBox: { x: 0.263, y: 0.773, w: 0.449, h: 0.094 }, color: "#111111" },
  { id: "gold-peonies", name: { en: "Gold peonies", ar: "فاوانيا ذهبية" }, image: "/img/greetings/gold-peonies.webp", greetingBox: { x: 0.15, y: 0.34, w: 0.7, h: 0.1 }, nameBox: { x: 0.25, y: 0.48, w: 0.5, h: 0.06 }, color: "#9a7b3f" },
  { id: "gold-drip", name: { en: "Gold drip", ar: "قطرات ذهبية" }, image: "/img/greetings/gold-drip.webp", greetingBox: { x: 0.15, y: 0.6, w: 0.7, h: 0.1 }, nameBox: { x: 0.25, y: 0.74, w: 0.5, h: 0.06 }, color: "#9a7b3f" },
  { id: "gold-circles", name: { en: "Gold circles", ar: "دوائر ذهبية" }, image: "/img/greetings/gold-circles.webp", greetingBox: { x: 0.15, y: 0.68, w: 0.7, h: 0.1 }, nameBox: { x: 0.25, y: 0.82, w: 0.5, h: 0.06 }, color: "#9a7b3f" },
  { id: "gold-band", name: { en: "Gold band", ar: "شريط ذهبي" }, image: "/img/greetings/gold-band.webp", greetingBox: { x: 0.15, y: 0.38, w: 0.7, h: 0.1 }, nameBox: { x: 0.25, y: 0.52, w: 0.5, h: 0.06 }, color: "#9a7b3f" },
  { id: "confetti", name: { en: "Confetti", ar: "قصاصات" }, image: "/img/greetings/confetti.webp", greetingBox: { x: 0.15, y: 0.4, w: 0.7, h: 0.1 }, nameBox: { x: 0.25, y: 0.53, w: 0.5, h: 0.06 }, color: "#7d7468" },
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

/**
 * Writes `text` in its box, centred, as big as fits. A tall box may take it over two lines (split at
 * a space), whichever gives the bigger letters.
 */
function fitText(ctx: CanvasRenderingContext2D, text: string, box: Box, W: number, H: number, family: string, color: string) {
  if (!text) return;
  const bw = box.w * W;
  const bh = box.h * H;
  const font = (size: number) => `700 ${size}px "${family}", "Noto Kufi Arabic", sans-serif`;
  ctx.font = font(100);
  const words = text.split(/\s+/);
  const layouts: string[][] = [[text]];
  for (let i = 1; i < words.length; i++) layouts.push([words.slice(0, i).join(" "), words.slice(i).join(" ")]);
  let best = { lines: [text], size: 0 };
  for (const lines of layouts) {
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const size = Math.min((bh * 0.8) / (1 + (lines.length - 1) * 1.25), (bw * 100) / widest);
    if (size > best.size * 1.05) best = { lines, size };
  }
  ctx.font = font(best.size);
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.direction = "rtl";
  const step = best.size * 1.25;
  const top = (box.y + box.h / 2) * H - (step * (best.lines.length - 1)) / 2;
  best.lines.forEach((line, i) => ctx.fillText(line, (box.x + box.w / 2) * W, top + i * step));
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
  if (design.greetingBox) fitText(ctx, greeting, design.greetingBox, W, H, family, design.color);
  fitText(ctx, name.trim(), design.nameBox, W, H, family, design.color);
}
