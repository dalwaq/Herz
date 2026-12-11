// Products, packs and prices shared by the backend and the website.
// Prices are stored in fils (1 KD = 1000 fils) to avoid rounding errors.

export const PRODUCTS = ["sticker", "pc-a6", "pc-5x7", "pc-story", "env-c6", "env-a7"] as const;
export type Product = (typeof PRODUCTS)[number];

/** The circle sticker template is always free; every other template costs this many lollipops. */
export const UNLOCK_COST = 5;

/** Every new account starts with this many lollipops. */
export const SIGN_UP_LOLLIPOPS = 11;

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
