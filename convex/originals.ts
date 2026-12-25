/**
 * Originals: prints of finished artworks by different artists, sold as open editions in a choice
 * of sizes, framed or not. Nothing here uses AI or lollipops.
 *
 * The site and the order mutation (printOrders.ts) both read this file, so the price a customer
 * sees is the price the server charges. To add an artist or a print, add an entry below and put
 * its image in public/img/originals/. The artists, prints and prices below are placeholders.
 */

export const PRINT_SIZES = ["a4", "a3", "a2"] as const;
export type PrintSize = (typeof PRINT_SIZES)[number];

/** Paper size in centimetres, shown next to each size. */
export const PRINT_SIZE_CM: Record<PrintSize, string> = {
  a4: "21 × 29.7",
  a3: "29.7 × 42",
  a2: "42 × 59.4",
};

export const FRAMES = ["none", "oak", "walnut", "black", "white"] as const;
export type Frame = (typeof FRAMES)[number];

/** How each frame colour is drawn in the preview (a CSS background). */
export const FRAME_FINISH: Record<Exclude<Frame, "none">, string> = {
  oak: "linear-gradient(135deg, #d8b98a, #c49a64 45%, #d3b07c 70%, #b98d58)",
  walnut: "linear-gradient(135deg, #6e4a33, #4f3222 45%, #654330 70%, #432a1c)",
  black: "#1b1b1d",
  white: "#f7f5f0",
};

/** Price of one unframed print by size, in fils. Placeholder prices; set the real ones. */
export const ORIGINAL_PRICE_FILS: Record<PrintSize, number> = {
  a4: 12000,
  a3: 18000,
  a2: 26000,
};

/** What a frame (any colour) adds to one print, by size, in fils. Placeholder prices; set the real ones. */
export const FRAME_PRICE_FILS: Record<PrintSize, number> = {
  a4: 8000,
  a3: 12000,
  a2: 18000,
};

export type PrintArtist = {
  id: string;
  name: string;
  bio: { en: string; ar: string };
};

export type OriginalPrint = {
  id: string;
  artistId: string;
  title: { en: string; ar: string };
  /** Path under public/, portrait, ideally in the A-paper ratio (1 : 1.414). */
  image: string;
  /** The sizes this print comes in. */
  sizes: readonly PrintSize[];
  /** Prices for this print only, where they differ from ORIGINAL_PRICE_FILS. */
  priceFils?: Partial<Record<PrintSize, number>>;
};

export const PRINT_ARTISTS: readonly PrintArtist[] = [
  {
    id: "artist-one",
    name: "Artist One",
    bio: {
      en: "Placeholder bio. Replace with a few lines about the artist and their work.",
      ar: "نبذة مؤقتة. استبدلها بأسطر قليلة عن الفنان وأعماله.",
    },
  },
  {
    id: "artist-two",
    name: "Artist Two",
    bio: {
      en: "Placeholder bio. Replace with a few lines about the artist and their work.",
      ar: "نبذة مؤقتة. استبدلها بأسطر قليلة عن الفنان وأعماله.",
    },
  },
  {
    id: "artist-three",
    name: "Artist Three",
    bio: {
      en: "Placeholder bio. Replace with a few lines about the artist and their work.",
      ar: "نبذة مؤقتة. استبدلها بأسطر قليلة عن الفنان وأعماله.",
    },
  },
];

export const ORIGINAL_PRINTS: readonly OriginalPrint[] = [
  { id: "dunes-at-dusk", artistId: "artist-one", title: { en: "Dunes at dusk", ar: "كثبان عند الغروب" }, image: "/img/originals/placeholder-1.svg", sizes: PRINT_SIZES },
  { id: "sea-wall", artistId: "artist-one", title: { en: "Sea wall", ar: "سور البحر" }, image: "/img/originals/placeholder-2.svg", sizes: ["a4", "a3"] },
  { id: "courtyard", artistId: "artist-two", title: { en: "Courtyard", ar: "الحوش" }, image: "/img/originals/placeholder-3.svg", sizes: PRINT_SIZES },
  { id: "palm-study", artistId: "artist-two", title: { en: "Palm study", ar: "دراسة نخلة" }, image: "/img/originals/placeholder-4.svg", sizes: PRINT_SIZES, priceFils: { a2: 30000 } },
  { id: "night-souq", artistId: "artist-three", title: { en: "Night souq", ar: "سوق الليل" }, image: "/img/originals/placeholder-5.svg", sizes: ["a3", "a2"] },
  { id: "blue-door", artistId: "artist-three", title: { en: "Blue door", ar: "الباب الأزرق" }, image: "/img/originals/placeholder-6.svg", sizes: PRINT_SIZES },
];

export function findPrint(id: string): OriginalPrint | undefined {
  return ORIGINAL_PRINTS.find((p) => p.id === id);
}

export function findPrintArtist(id: string): PrintArtist | undefined {
  return PRINT_ARTISTS.find((a) => a.id === id);
}

/** Price of one print at this size, with or without a frame, in fils. */
export function originalPriceFils(print: OriginalPrint, size: PrintSize, frame: Frame): number {
  const base = print.priceFils?.[size] ?? ORIGINAL_PRICE_FILS[size];
  return base + (frame === "none" ? 0 : FRAME_PRICE_FILS[size]);
}
