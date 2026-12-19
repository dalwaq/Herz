import type { Product } from "../../convex/catalog";

/**
 * The templates on the Create page. Each one opens its own page (/upload/<key>) holding the photo
 * upload. `products` are the types or sizes inside it; the first is the one it starts on.
 */
export const TEMPLATES = [
  { key: "sticker", products: ["sticker"] },
  // Digital only: shared by link or saved to the phone, never printed.
  { key: "greeting", products: ["card-digital"] },
  { key: "postcard", products: ["pc-a6", "pc-5x7"] },
  { key: "story", products: ["pc-story"] },
  { key: "thankyou", products: ["ty-a6"] },
  { key: "invite", products: ["invite"] },
  { key: "wedding", products: ["wed-5x7"] },
  { key: "newborn", products: ["baby-5x7"] },
  { key: "giftbag", products: ["bag-20"] },
  { key: "monogram", products: ["mono-10"] },
  { key: "giftbox", products: ["box-20"] },
  { key: "business", products: ["biz-card"] },
  { key: "envelope", products: ["env-c6", "env-a7"] },
  { key: "pin", products: ["pin-heart"] },
  { key: "wrap", products: ["wrap-a2"] },
] as const satisfies readonly { key: string; products: readonly Product[] }[];

export type TemplateKey = (typeof TEMPLATES)[number]["key"];
export type Template = (typeof TEMPLATES)[number];

export function findTemplate(key: string | null | undefined): Template | undefined {
  return TEMPLATES.find((tp) => tp.key === key);
}

/** The template a product belongs to (a sticker when it isn't on the Create page). */
export function templateOf(product: Product | string | null | undefined): Template {
  return TEMPLATES.find((tp) => (tp.products as readonly string[]).includes(product ?? "")) ?? TEMPLATES[0];
}

/** The page where a product's photo is uploaded. */
export function templatePath(product: Product | string | null | undefined): string {
  return `/upload/${templateOf(product).key}`;
}
