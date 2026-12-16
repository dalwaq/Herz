// Ready-made postcard designs, picked on the postcard page (/upload/postcard) and filled in on
// /upload/postcard/<id>. Each one is a finished picture (public/img/postcards/designs/) plus the
// spots a customer may change: a picture, a logo, or a line of text. A spot left alone keeps the
// design's own artwork, except `required` spots: those hold someone else's photo, brand or name,
// so the customer must put in their own before going on (nobody can order an Archlab card).
// A design with a style in convex/designStyles.ts redraws the customer's picture with AI in that
// style first (they can switch it off); their words and logo are always placed exactly as given.
// See public/img/postcards/designs/README.md for adding one.

/** Part of the design, as fractions of its width (x, w) and height (y, h). */
export type Box = { x: number; y: number; w: number; h: number };
export type Shape = "rect" | "ellipse";
type Words = { en: string; ar: string };

/**
 * Painted over the design's own content before a changed spot is drawn, so the old picture or
 * words don't show through. Defaults to the spot's own box and shape. On textured paper, `from`
 * copies a clean part of the design itself instead of a flat colour, with soft edges; the
 * old content must sit well inside the box, clear of the soft edges.
 */
export type Patch = { color: string; box?: Box; shape?: Shape; from?: Box; feather?: number };

type SlotBase = { id: string; label: Words; box: Box; shape?: Shape; patch?: Patch; required?: boolean };
/**
 * A picture that fills its spot, cropped to it. `multiply` lets a drawing on white sit on textured
 * paper: its white drops away and only the ink and colour show.
 */
export type PhotoSlot = SlotBase & { kind: "photo"; blend?: "multiply" };
/** How a name typed instead of a logo is written. */
export type NameStyle = { font: string; color: string; weight?: number; tracking?: number; caps?: boolean; max: number };
/**
 * A logo shown whole inside its spot (see-through PNGs keep the design behind them). With `name`,
 * someone without a logo file can type their name instead.
 */
export type LogoSlot = SlotBase & { kind: "logo"; align?: "start" | "center" | "end"; name?: NameStyle };
/** Words fitted into their spot: shrunk until the longest line fits, wrapped onto up to `lines` lines. */
export type TextSlot = SlotBase & {
  kind: "text";
  /** What the design says there now, shown in the box to start with. */
  text: string;
  max: number;
  font: string;
  color: string;
  weight?: number;
  align?: "left" | "center" | "right";
  caps?: boolean;
  /** Extra space between letters, as a fraction of the font size. */
  tracking?: number;
  lines?: number;
};
export type Slot = PhotoSlot | LogoSlot | TextSlot;

export type Design = { id: string; name: Words; image: string; slots: Slot[] };

const SANS = 'Outfit, "Noto Kufi Arabic", system-ui, sans-serif';
const SERIF = '"Times New Roman", Georgia, "Noto Kufi Arabic", serif';
const HAND = '"Architects Daughter", "Noto Kufi Arabic", system-ui, sans-serif';
const KUFI = '"Noto Kufi Arabic", Outfit, system-ui, sans-serif';

export const DESIGNS: Design[] = [
  {
    // Cairo Design Week: the orange poster between two sketches.
    id: "poster",
    name: { en: "Poster", ar: "ملصق" },
    image: "/img/postcards/cairo-design-week.webp",
    slots: [
      { id: "picture", kind: "photo", required: true, label: { en: "Your poster", ar: "ملصقك" }, box: { x: 0.147, y: 0.015, w: 0.727, h: 0.845 } },
      {
        id: "middle",
        kind: "text",
        label: { en: "Text in the middle", ar: "النص في المنتصف" },
        text: "ALL ABOUT إحنا",
        max: 40,
        font: SANS,
        color: "#1f1c19",
        weight: 600,
        align: "center",
        lines: 2,
        box: { x: 0.31, y: 0.41, w: 0.38, h: 0.18 },
        // The cream oval the words sit in, so they read over any picture.
        patch: { color: "#f3e6d4", box: { x: 0.262, y: 0.335, w: 0.476, h: 0.335 }, shape: "ellipse" },
      },
    ],
  },
  {
    // Khan el-Khalili under an arch, with the round plate in the middle.
    id: "artistic",
    name: { en: "Artistic", ar: "فنّي" },
    image: "/img/postcards/designs/Khan.jpg.jpeg",
    slots: [
      { id: "picture", kind: "photo", shape: "ellipse", required: true, label: { en: "Picture in the circle", ar: "الصورة في الدائرة" }, box: { x: 0.31, y: 0.345, w: 0.384, h: 0.268 } },
      {
        id: "titleRight",
        kind: "text",
        label: { en: "Top title (right)", ar: "العنوان العلوي (يمين)" },
        text: "خان الخليلي",
        max: 24,
        font: KUFI,
        color: "#4a3b2c",
        weight: 700,
        align: "center",
        box: { x: 0.59, y: 0.047, w: 0.34, h: 0.05 },
        patch: { color: "#efe3cb", box: { x: 0.57, y: 0.04, w: 0.37, h: 0.064 } },
      },
      {
        id: "titleLeft",
        kind: "text",
        label: { en: "Top title (left)", ar: "العنوان العلوي (يسار)" },
        text: "بوابة الغوري",
        max: 24,
        font: KUFI,
        color: "#4a3b2c",
        weight: 700,
        align: "center",
        box: { x: 0.07, y: 0.047, w: 0.34, h: 0.05 },
        patch: { color: "#efe3cb", box: { x: 0.06, y: 0.04, w: 0.37, h: 0.064 } },
      },
      {
        id: "caption",
        kind: "text",
        label: { en: "Caption at the bottom", ar: "النص في الأسفل" },
        text: "KHAN EL-KHALILI · CAIRO, EGYPT · 2026",
        max: 48,
        font: SANS,
        color: "#2b2520",
        weight: 500,
        align: "center",
        caps: true,
        tracking: 0.06,
        box: { x: 0.06, y: 0.93, w: 0.88, h: 0.036 },
        patch: { color: "#efe3cb", box: { x: 0.045, y: 0.924, w: 0.91, h: 0.048 } },
      },
    ],
  },
  {
    // An Archlab interior photo on white, with the logo and an email underneath.
    id: "corporate",
    name: { en: "Corporate", ar: "للشركات" },
    image: "/img/postcards/designs/Postcard%2004.png",
    slots: [
      { id: "picture", kind: "photo", required: true, label: { en: "Your photo", ar: "صورتك" }, box: { x: 0.0762, y: 0.1032, w: 0.8515, h: 0.7225 } },
      {
        id: "logo",
        kind: "logo",
        align: "start",
        required: true,
        label: { en: "Your logo or name", ar: "شعارك أو اسمك" },
        name: { font: SERIF, color: "#b3262d", weight: 400, tracking: 0.3, caps: true, max: 24 },
        box: { x: 0.08, y: 0.865, w: 0.3, h: 0.07 },
        patch: { color: "#ffffff", box: { x: 0.07, y: 0.86, w: 0.32, h: 0.08 } },
      },
      {
        id: "contact",
        kind: "text",
        required: true,
        label: { en: "Email or website", ar: "البريد أو الموقع" },
        text: "hello@thearchlab.com",
        max: 48,
        font: SANS,
        color: "#b3262d",
        weight: 400,
        align: "right",
        box: { x: 0.5, y: 0.884, w: 0.428, h: 0.038 },
        patch: { color: "#ffffff", box: { x: 0.49, y: 0.872, w: 0.45, h: 0.062 } },
      },
    ],
  },
  {
    // A torn-edge paper card with a wax seal, the 7erz heart, and a hand-lettered note.
    id: "love",
    name: { en: "With love", ar: "بكل حب" },
    image: "/img/postcards/designs/Gemini_Generated_Image_f69dd8dd2f431d18.jpeg",
    slots: [
      {
        id: "art",
        kind: "photo",
        blend: "multiply",
        label: { en: "A drawing instead of the heart", ar: "رسمة بدل القلب" },
        box: { x: 0.125, y: 0.385, w: 0.37, h: 0.35 },
        // The heart is covered with the clean paper just above it (same light), repeated down, with
        // only a thin soft edge so it stays clear of the seal and the note.
        patch: { color: "#ece4d3", box: { x: 0.11, y: 0.37, w: 0.4, h: 0.38 }, from: { x: 0.09, y: 0.24, w: 0.3, h: 0.125 }, feather: 0.06 },
      },
      {
        id: "note",
        kind: "text",
        required: true,
        label: { en: "Your note", ar: "رسالتك" },
        text: "WITH LOVE FROM SARA",
        max: 40,
        font: HAND,
        color: "#1d1b18",
        weight: 400,
        align: "center",
        caps: true,
        lines: 2,
        box: { x: 0.52, y: 0.455, w: 0.34, h: 0.15 },
        // Covered with the clean paper just below the words, so the texture carries on.
        patch: { color: "#ece4d3", box: { x: 0.49, y: 0.42, w: 0.4, h: 0.225 }, from: { x: 0.49, y: 0.61, w: 0.4, h: 0.2 } },
      },
    ],
  },
];

export function findDesign(id: string | undefined): Design | undefined {
  return DESIGNS.find((d) => d.id === id);
}
