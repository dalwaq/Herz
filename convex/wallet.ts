import { ConvexError, v } from "convex/values";
import { mutation, query, type MutationCtx } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import { product } from "./schema";
import { LOLLIPOP_PACKS, UNLOCK_COST, isFree } from "./catalog";
import { assertGuest, guestId } from "./guest";

async function findWallet(ctx: MutationCtx, id: string): Promise<Doc<"wallets"> | null> {
  return await ctx.db
    .query("wallets")
    .withIndex("by_guest", (q) => q.eq("guestId", id))
    .unique();
}

export const get = query({
  args: { guestId },
  handler: async (ctx, args) => {
    assertGuest(args.guestId);
    const wallet = await ctx.db
      .query("wallets")
      .withIndex("by_guest", (q) => q.eq("guestId", args.guestId))
      .unique();
    return { balance: wallet?.balance ?? 0, unlocked: wallet?.unlocked ?? [] };
  },
});

/**
 * Preview only: adds a lollipop pack without charging. Replace with a KNET / card
 * payment callback before launch.
 */
export const buyPack = mutation({
  args: { guestId, lollipops: v.number() },
  handler: async (ctx, args) => {
    assertGuest(args.guestId);
    const pack = LOLLIPOP_PACKS.find((p) => p.lollipops === args.lollipops);
    if (!pack) throw new ConvexError("Unknown lollipop pack.");
    const wallet = await findWallet(ctx, args.guestId);
    if (wallet) {
      await ctx.db.patch(wallet._id, { balance: wallet.balance + pack.lollipops });
    } else {
      await ctx.db.insert("wallets", { guestId: args.guestId, balance: pack.lollipops, unlocked: [] });
    }
    return null;
  },
});

export const unlock = mutation({
  args: { guestId, product },
  handler: async (ctx, args) => {
    assertGuest(args.guestId);
    if (isFree(args.product)) return null;
    const wallet = await findWallet(ctx, args.guestId);
    if (wallet?.unlocked.includes(args.product)) return null;
    if (!wallet || wallet.balance < UNLOCK_COST) {
      throw new ConvexError("Not enough lollipops.");
    }
    await ctx.db.patch(wallet._id, {
      balance: wallet.balance - UNLOCK_COST,
      unlocked: [...wallet.unlocked, args.product],
    });
    return null;
  },
});
