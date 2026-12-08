import { v } from "convex/values";
import { internalAction, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";
import type { Infer } from "convex/values";
import { occasion, paper, product, reviewStatus } from "./schema";
import { PRINT_PRICE_FILS, VIBES } from "./catalog";

// Demo data for development. Internal only: run it from the CLI or dashboard
// (`npx convex run seed:run`). Running it again does nothing once the demo rows exist.

const GUESTS = [
  "00000000-0000-4000-8000-000000000001",
  "00000000-0000-4000-8000-000000000002",
  "00000000-0000-4000-8000-000000000003",
] as const;

type DemoSticker = {
  guest: number;
  product: Infer<typeof product>;
  occasion: Infer<typeof occasion>;
  vibe: number;
  text: string;
  info: string;
  saved: boolean;
  status?: Infer<typeof reviewStatus>;
};

const STICKERS: DemoSticker[] = [
  { guest: 0, product: "sticker", occasion: "eid", vibe: 1, text: "Eid Mubarak", info: "Demo: shared and approved", saved: true, status: "approved" },
  { guest: 0, product: "pc-a6", occasion: "birthday", vibe: 3, text: "Happy birthday!", info: "Demo: saved postcard", saved: true },
  { guest: 1, product: "sticker", occasion: "gergean", vibe: 4, text: "Gergean!", info: "Demo: waiting for review", saved: true, status: "pending" },
  { guest: 2, product: "pc-5x7", occasion: "thankYou", vibe: 0, text: "Thank you", info: "Demo: saved, not shared", saved: true },
];

const WALLETS: { guest: number; balance: number; unlocked: Infer<typeof product>[] }[] = [
  { guest: 0, balance: 12, unlocked: ["pc-a6"] },
  { guest: 1, balance: 0, unlocked: [] },
  { guest: 2, balance: 25, unlocked: ["pc-5x7", "env-c6"] },
];

const ORDERS: { sticker: number; quantity: number; paper: Infer<typeof paper>; name: string; phone: string }[] = [
  { sticker: 0, quantity: 10, paper: "sticker", name: "Demo Guest One", phone: "50000001" },
  { sticker: 3, quantity: 3, paper: "cardstock", name: "Demo Guest Three", phone: "50000003" },
];

function placeholderSvg(s: DemoSticker): string {
  const color = VIBES[s.vibe]?.color ?? VIBES[0].color;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
<rect width="600" height="600" fill="${color}"/>
<circle cx="300" cy="260" r="150" fill="#ffffff" opacity="0.6"/>
<text x="300" y="500" font-family="sans-serif" font-size="44" text-anchor="middle" fill="#333">${s.text}</text>
</svg>`;
}

/** Array lookup that fails loudly on a bad demo index instead of inserting undefined. */
function at<T>(list: readonly T[], i: number): T {
  const item = list[i];
  if (item === undefined) throw new Error(`Demo data index ${i} is out of range.`);
  return item;
}

/** Uploads placeholder photos, then inserts demo stickers, wallets and orders. */
export const run = internalAction({
  args: {},
  handler: async (ctx): Promise<string> => {
    const photos = [];
    for (const s of STICKERS) {
      const blob = new Blob([placeholderSvg(s)], { type: "image/svg+xml" });
      photos.push(await ctx.storage.store(blob));
    }
    const inserted: boolean = await ctx.runMutation(internal.seed.insert, { photos });
    if (!inserted) {
      for (const p of photos) await ctx.storage.delete(p);
      return "Demo data already exists; nothing added.";
    }
    return `Added ${STICKERS.length} stickers, ${WALLETS.length} wallets and ${ORDERS.length} orders.`;
  },
});

export const insert = internalMutation({
  args: { photos: v.array(v.id("_storage")) },
  handler: async (ctx, { photos }) => {
    const existing = await ctx.db
      .query("wallets")
      .withIndex("by_guest", (q) => q.eq("guestId", GUESTS[0]))
      .first();
    if (existing) return false;

    for (const w of WALLETS) {
      await ctx.db.insert("wallets", { guestId: at(GUESTS, w.guest), balance: w.balance, unlocked: w.unlocked });
    }

    const now = Date.now();
    const stickerIds = [];
    for (const [i, s] of STICKERS.entries()) {
      const shared = s.status !== undefined;
      stickerIds.push(
        await ctx.db.insert("stickers", {
          guestId: at(GUESTS, s.guest),
          photo: at(photos, i),
          product: s.product,
          occasion: s.occasion,
          vibe: s.vibe,
          text: s.text,
          info: s.info,
          saved: s.saved,
          shared,
          ...(shared ? { sharedAt: now - i * 60_000, status: s.status } : {}),
        }),
      );
    }

    for (const o of ORDERS) {
      const s = at(STICKERS, o.sticker);
      await ctx.db.insert("orders", {
        guestId: at(GUESTS, s.guest),
        stickerId: at(stickerIds, o.sticker),
        quantity: o.quantity,
        paper: o.paper,
        totalFils: PRINT_PRICE_FILS[s.product] * o.quantity,
        name: o.name,
        phone: o.phone,
        status: "pending_payment",
      });
    }
    return true;
  },
});
