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
  // New styles go at the end so every earlier vibe, including "No style", keeps its saved index.
  // ar: the name shown in Arabic (the English name is used when there is none).
  { name: "Boom Boom", ar: "بوم بوم", color: "#ffd91a" },
  { name: "Snip", ar: "قص ولصق", color: "#1b8d8f" },
  { name: "Two Ink Tuesday", ar: "حبرين", color: "#ff5a6e" },
  { name: "Miss Compass", ar: "الآنسة فرجار", color: "#f2b705" },
  { name: "Khait", ar: "خيط", color: "#8e1b22" },
  { name: "Crayon Breakfast", ar: "فطور ألوان", color: "#8fd3f0" },
] as const;

/**
 * Sticker styles that are locked until bought with lollipops, by vibeKey, and their price. Every
 * other style is free. Only the sticker's style picker is locked: other products are drawn in the
 * house style (DQ) for free.
 */
const VIBE_UNLOCK_COST: Partial<Record<string, number>> = { dq: 1, "poetic-beast": 1 };

/** Lollipops to unlock a sticker style for good; 0 when it is free. */
export function vibeUnlockCost(vibe: number): number {
  const name = VIBES[vibe]?.name;
  return name === undefined ? 0 : (VIBE_UNLOCK_COST[vibeKey(name)] ?? 0);
}

/** A vibe's name in the given language: its Arabic name when it has one, otherwise its English name. */
export function vibeName(vibe: (typeof VIBES)[number], lang: "en" | "ar"): string {
  return lang === "ar" && "ar" in vibe ? vibe.ar : vibe.name;
}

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

/** Lollipops to draw a monogram's letters again. The first drawing of each letter pair is free. */
export const MONOGRAM_REDRAW_COST = 1;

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
 * The 28 Arabic letters a monogram can be made of: name, dots (described for the AI, so it draws
 * them right and adds no others) and whether the letter joins the one after it in normal writing.
 */
export const MONOGRAM_LETTERS = [
  { letter: "ا", name: "alif", dots: "no dots, a single upright stroke", joinsNext: false },
  { letter: "ب", name: "ba", dots: "one dot below", joinsNext: true },
  { letter: "ت", name: "ta", dots: "two dots above", joinsNext: true },
  { letter: "ث", name: "tha", dots: "three dots above", joinsNext: true },
  { letter: "ج", name: "jim", dots: "one dot inside its bowl", joinsNext: true },
  { letter: "ح", name: "ḥa", dots: "no dots", joinsNext: true },
  { letter: "خ", name: "kha", dots: "one dot above", joinsNext: true },
  { letter: "د", name: "dal", dots: "no dots", joinsNext: false },
  { letter: "ذ", name: "dhal", dots: "one dot above", joinsNext: false },
  { letter: "ر", name: "ra", dots: "no dots", joinsNext: false },
  { letter: "ز", name: "zay", dots: "one dot above", joinsNext: false },
  { letter: "س", name: "sin", dots: "no dots, three small teeth", joinsNext: true },
  { letter: "ش", name: "shin", dots: "three dots above", joinsNext: true },
  { letter: "ص", name: "ṣad", dots: "no dots", joinsNext: true },
  { letter: "ض", name: "ḍad", dots: "one dot above", joinsNext: true },
  { letter: "ط", name: "ṭa", dots: "no dots", joinsNext: true },
  { letter: "ظ", name: "ẓa", dots: "one dot above", joinsNext: true },
  { letter: "ع", name: "ayn", dots: "no dots", joinsNext: true },
  { letter: "غ", name: "ghayn", dots: "one dot above", joinsNext: true },
  { letter: "ف", name: "fa", dots: "one dot above", joinsNext: true },
  { letter: "ق", name: "qaf", dots: "two dots above", joinsNext: true },
  { letter: "ك", name: "kaf", dots: "no dots", joinsNext: true },
  { letter: "ل", name: "lam", dots: "no dots", joinsNext: true },
  { letter: "م", name: "mim", dots: "no dots", joinsNext: true },
  { letter: "ن", name: "nun", dots: "one dot above", joinsNext: true },
  { letter: "ه", name: "ha", dots: "no dots", joinsNext: true },
  { letter: "و", name: "waw", dots: "no dots", joinsNext: false },
  { letter: "ي", name: "ya", dots: "two dots below", joinsNext: true },
] as const;
export type MonogramLetter = (typeof MONOGRAM_LETTERS)[number];

/** Other spellings of the same letters: hamza and madda forms, alif maqsura, ta marbuta. */
const LETTER_FORMS: Record<string, string> = { "أ": "ا", "إ": "ا", "آ": "ا", "ٱ": "ا", "ى": "ي", "ئ": "ي", "ؤ": "و", "ة": "ه" };

/** The Arabic letters in some text (spaces, "&", tatweel and harakat ignored), or null if it has anything else. */
function arabicLetters(input: string): MonogramLetter[] | null {
  const found: MonogramLetter[] = [];
  for (const c of Array.from(input.normalize("NFC"))) {
    if (/[\s&+\u0640\u064B-\u065F\u0670]/u.test(c)) continue;
    const letter = MONOGRAM_LETTERS.find((l) => l.letter === (LETTER_FORMS[c] ?? c));
    if (!letter) return null;
    found.push(letter);
  }
  return found;
}

/** One of the 28 letters, or null unless the text is exactly one letter. */
export function monogramLetter(input: string): MonogramLetter | null {
  const found = arabicLetters(input);
  return found?.length === 1 ? found[0]! : null;
}

/** The two letters of a monogram, in order, or null unless the text is exactly two of the 28 letters. */
export function monogramLetters(input: string): [MonogramLetter, MonogramLetter] | null {
  const found = arabicLetters(input);
  return found?.length === 2 ? [found[0]!, found[1]!] : null;
}
