// Products, packs and prices shared by the backend and the website.
// Prices are stored in fils (1 KD = 1000 fils) to avoid rounding errors.

export const PRODUCTS = ["sticker", "pc-a6", "pc-5x7", "pc-story", "invite", "wrap-a2", "env-c6", "env-a7"] as const;
export type Product = (typeof PRODUCTS)[number];

/** Templates people can pick in Create. Envelopes are hidden until their template is ready; add them back here. */
export const OFFERED = ["sticker", "pc-a6", "pc-5x7", "pc-story", "invite", "wrap-a2"] as const satisfies readonly Product[];

export function isOffered(product: Product): boolean {
  return (OFFERED as readonly Product[]).includes(product);
}

/** Lollipops to unlock a template: the circle sticker is free, wrapping paper 15, invitations 10, postcards 5. */
export function unlockCost(product: Product): number {
  if (isFree(product)) return 0;
  if (product === "wrap-a2") return 15;
  return product === "invite" ? 10 : 5;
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

export const LOLLIPOP_PACKS = [
  { lollipops: 10, priceFils: 1110 },
  { lollipops: 20, priceFils: 2110, popular: true },
  { lollipops: 60, priceFils: 6110 },
] as const;

export const PAPERS = ["sticker", "normal", "cardstock"] as const;
export type Paper = (typeof PAPERS)[number];

/** Price of one printed item, in fils. */
export const PRINT_PRICE_FILS: Record<Product, number> = {
  sticker: 1000,
  "pc-a6": 1110,
  "pc-5x7": 1110,
  "pc-story": 1110,
  invite: 1110,
  // A2 wrapping paper (42 × 59.4 cm): a large-format print. Placeholder price; set the real one.
  "wrap-a2": 3000,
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
] as const;

export const MAX_QUANTITY = 99;
export const MAX_TEXT = 80;
/** Pictures one piece can start from: the first is the main one, the rest are combined into it by the AI. */
export const MAX_PHOTOS = 4;
export const MAX_INFO = 500;

/** The Story postcard (21 × 12.5 cm, punched on the right): its two layouts and text limits. */
export const STORY_LAYOUTS = ["side", "top"] as const;
export type StoryLayout = (typeof STORY_LAYOUTS)[number];
export const MAX_STORY = 600;
export const MAX_MEASURE = 40;

export function isFree(product: Product): boolean {
  return product === "sticker";
}

export function formatKD(fils: number): string {
  return (fils / 1000).toFixed(3);
}
