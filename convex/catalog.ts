// Products, packs and prices shared by the backend and the website.
// Prices are stored in fils (1 KD = 1000 fils) to avoid rounding errors.

export const PRODUCTS = [
  "sticker",
  "card-digital",
  "pc-a6",
  "pc-5x7",
  "pc-story",
  "ty-a6",
  "invite",
  "wed-5x7",
  "baby-5x7",
  "bag-20",
  "mono-10",
  "box-20",
  "biz-card",
  "pin-heart",
  "wrap-a2",
  "env-c6",
  "env-a7",
] as const;
export type Product = (typeof PRODUCTS)[number];

/** Templates people can pick in Create. */
export const OFFERED = [
  "sticker",
  "card-digital",
  "pc-a6",
  "pc-5x7",
  "pc-story",
  "ty-a6",
  "invite",
  "wed-5x7",
  "baby-5x7",
  "bag-20",
  "mono-10",
  "box-20",
  "biz-card",
  "env-c6",
  "env-a7",
  "pin-heart",
  "wrap-a2",
] as const satisfies readonly Product[];

export function isOffered(product: Product): boolean {
  return (OFFERED as readonly Product[]).includes(product);
}

/** Lollipops to unlock each template. The circle sticker is free. */
const UNLOCK_COST: Record<Product, number> = {
  sticker: 0,
  "card-digital": 5,
  "pc-a6": 5,
  "pc-5x7": 5,
  "pc-story": 5,
  "ty-a6": 1,
  invite: 5,
  "wed-5x7": 10,
  "baby-5x7": 8,
  "bag-20": 15,
  "mono-10": 10,
  "box-20": 15,
  "biz-card": 10,
  "wrap-a2": 15,
  "pin-heart": 20,
  "env-c6": 15,
  "env-a7": 15,
};

export function unlockCost(product: Product): number {
  return isFree(product) ? 0 : UNLOCK_COST[product];
}

/** Every new account starts with this many lollipops, once, when it is made. */
export const SIGN_UP_LOLLIPOPS = 11;

/**
 * A signed-in account gets this many more on each day it opens the app (not on the day it signs
 * up). Days it doesn't open the app are lost, not saved up.
 */
export const DAILY_LOLLIPOPS = 1;

/** No daily lollipop while the balance is at or above this, so free ones never pile up. */
export const DAILY_LOLLIPOP_CAP = SIGN_UP_LOLLIPOPS;

/** The calendar day in Kuwait (UTC+3, no daylight saving) as YYYY-MM-DD; the daily lollipop counts these. */
export function lollipopDay(nowMs: number): string {
  return new Date(nowMs + 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/** What one lollipop is worth: 0.250 KD. Packs are priced at exactly this, with no bulk discount. */
export const LOLLIPOP_PRICE_FILS = 250;

export const LOLLIPOP_PACKS = [
  { lollipops: 10, priceFils: 10 * LOLLIPOP_PRICE_FILS }, // 2.500 KD
  { lollipops: 20, priceFils: 20 * LOLLIPOP_PRICE_FILS, popular: true }, // 5.000 KD
  { lollipops: 60, priceFils: 60 * LOLLIPOP_PRICE_FILS }, // 15.000 KD
] as const;

export const PAPERS = ["sticker", "normal", "cardstock"] as const;
export type Paper = (typeof PAPERS)[number];

/** Price of one printed item, in fils. */
export const PRINT_PRICE_FILS: Record<Product, number> = {
  sticker: 1000,
  // Digital greeting cards are shared and saved on the phone, never printed (orders refuse them).
  "card-digital": 0,
  "pc-a6": 1110,
  "pc-5x7": 1110,
  "pc-story": 1110,
  "ty-a6": 1110,
  invite: 1110,
  "wed-5x7": 1110,
  "baby-5x7": 1110,
  // Gift bag and box prints (20 × 20 cm) and the 10 × 10 cm monogram: placeholder prices; set the real ones.
  "bag-20": 2000,
  "mono-10": 1110,
  "box-20": 2000,
  // Business cards (8.5 × 5.5 cm): placeholder price; set the real one.
  "biz-card": 1110,
  // A2 wrapping paper (42 × 59.4 cm): a large-format print. Placeholder price; set the real one.
  "wrap-a2": 3000,
  // A 3 cm heart enamel pin: placeholder price; set the real one.
  "pin-heart": 1110,
  "env-c6": 1110,
  "env-a7": 1110,
};

export const OCCASIONS = ["justBecause", "eid", "ramadan", "gergean", "birthday", "thankYou"] as const;
export type Occasion = (typeof OCCASIONS)[number];

export const VIBES = [
  { name: "Artist", color: "#cfe3f3" },
  { name: "DQ", color: "#ecd6a8" },
  { name: "Mono", color: "#eeeeee" },
  { name: "Monsatriam", color: "#ebb6cf" },
  { name: "Sprinkles", color: "#b9e3cf" },
  // Added after the others so saved stickers keep their vibe index.
  { name: "Poetic Beast", color: "#f1efe9" },
  // The photo as it is: no AI redraw, and white so the photo isn't tinted.
  { name: "No style", color: "#ffffff" },
] as const;

/** Index of the "No style" vibe: the photo kept as it is. */
export const NO_STYLE_VIBE: number = VIBES.findIndex((v) => v.name === "No style");

/** A vibe's folder name under styles/: its name in lowercase, spaces as dashes ("Poetic Beast" → "poetic-beast"). */
export function vibeKey(name: string): string {
  return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

export const MAX_QUANTITY = 99;
export const MAX_TEXT = 80;
/** Pictures one piece can start from: the first is the main one, the rest are combined into it by the AI. */
export const MAX_PHOTOS = 4;
export const MAX_INFO = 500;

/** The Story postcard (21 × 12.8 cm, punched on the right): its two layouts and text limits. */
export const STORY_LAYOUTS = ["side", "top"] as const;
export type StoryLayout = (typeof STORY_LAYOUTS)[number];
export const MAX_STORY = 600;
export const MAX_MEASURE = 40;

/**
 * Lollipops to send or save a finished digital greeting card, paid once per card: after that the
 * same card downloads again for free.
 */
export const DOWNLOAD_COST = 1;

/** Templates that are only ever digital: shared by link or saved to the phone, with no print order. */
export function isDigital(product: Product): boolean {
  return product === "card-digital";
}

export function isFree(product: Product): boolean {
  return product === "sticker";
}

export function formatKD(fils: number): string {
  return (fils / 1000).toFixed(3);
}

/**
 * The two letters of a monogram, in any alphabet (spaces and "&" between them are ignored), or
 * null unless there are exactly two letters.
 */
export function monogramLetters(input: string): [string, string] | null {
  const letters = Array.from(input.normalize("NFC")).filter((c) => /\p{L}/u.test(c));
  if (letters.length !== 2 || Array.from(input.normalize("NFC")).some((c) => !/[\p{L}\p{M}\s&+]/u.test(c))) return null;
  return [letters[0]!, letters[1]!];
}
