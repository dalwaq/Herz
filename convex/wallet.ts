import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError, v } from "convex/values";
import { internalMutation, internalQuery, mutation, query, type QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { product } from "./schema";
import { DAILY_LOLLIPOPS, DAILY_LOLLIPOP_CAP, DOWNLOAD_COST, LOLLIPOP_PACKS, MONOGRAM_REDRAW_COST, VIBES, isDigital, isFree, isOffered, lollipopDay, unlockCost, vibeKey, vibeUnlockCost } from "./catalog";
import { assertGuest, guestId } from "./guest";
import { requireUser } from "./users";

type Owner = { userId: Id<"users"> } | { guestId: string };

/** Signed-in people use their account's wallet; signed-out visitors use their browser's. */
async function owner(ctx: QueryCtx, guest: string): Promise<Owner> {
  const userId = await getAuthUserId(ctx);
  if (userId !== null) return { userId };
  assertGuest(guest);
  return { guestId: guest };
}

async function findWallet(ctx: QueryCtx, who: Owner): Promise<Doc<"wallets"> | null> {
  if ("userId" in who) {
    return await ctx.db.query("wallets").withIndex("by_user", (q) => q.eq("userId", who.userId)).unique();
  }
  return await ctx.db.query("wallets").withIndex("by_guest", (q) => q.eq("guestId", who.guestId)).unique();
}

export const get = query({
  args: { guestId },
  handler: async (ctx, args) => {
    const wallet = await findWallet(ctx, await owner(ctx, args.guestId));
    // monoDrawn: monogram letter pairs already drawn once, whose next drawing costs a lollipop.
    return {
      balance: wallet?.balance ?? 0,
      unlocked: wallet?.unlocked ?? [],
      unlockedVibes: wallet?.unlockedVibes ?? [],
      monoDrawn: wallet?.monoDrawn ?? [],
    };
  },
});

/**
 * Preview only: adds a lollipop pack without charging. Replace with a KNET / card
 * payment callback before launch.
 */
export const buyPack = mutation({
  args: { guestId, lollipops: v.number() },
  handler: async (ctx, args) => {
    const pack = LOLLIPOP_PACKS.find((p) => p.lollipops === args.lollipops);
    if (!pack) throw new ConvexError("Unknown lollipop pack.");
    const who = await owner(ctx, args.guestId);
    const wallet = await findWallet(ctx, who);
    if (wallet) {
      await ctx.db.patch(wallet._id, { balance: wallet.balance + pack.lollipops });
    } else {
      await ctx.db.insert("wallets", { ...who, balance: pack.lollipops, unlocked: [] });
    }
    return null;
  },
});

export const unlock = mutation({
  args: { guestId, product },
  handler: async (ctx, args) => {
    if (isFree(args.product)) return null;
    if (!isOffered(args.product)) throw new ConvexError("This template isn't available yet.");
    const wallet = await findWallet(ctx, await owner(ctx, args.guestId));
    if (wallet?.unlocked.includes(args.product)) return null;
    const cost = unlockCost(args.product);
    if (!wallet || wallet.balance < cost) {
      throw new ConvexError("Not enough lollipops.");
    }
    await ctx.db.patch(wallet._id, {
      balance: wallet.balance - cost,
      unlocked: [...wallet.unlocked, args.product],
    });
    return null;
  },
});

/** Buys a locked sticker style (vibeUnlockCost) for good. Free styles and ones already bought cost nothing. */
export const unlockVibe = mutation({
  args: { guestId, vibe: v.number() },
  handler: async (ctx, args) => {
    const cost = vibeUnlockCost(args.vibe);
    if (cost === 0) return null;
    const key = vibeKey(VIBES[args.vibe]!.name);
    const wallet = await findWallet(ctx, await owner(ctx, args.guestId));
    const owned = wallet?.unlockedVibes ?? [];
    if (owned.includes(key)) return null;
    if (!wallet || wallet.balance < cost) throw new ConvexError("Not enough lollipops.");
    await ctx.db.patch(wallet._id, { balance: wallet.balance - cost, unlockedVibes: [...owned, key] });
    return null;
  },
});

/** Whether an account may draw stickers in this style: free styles always, locked ones once bought. */
export const ownsVibe = internalQuery({
  args: { userId: v.id("users"), vibe: v.number() },
  returns: v.boolean(),
  handler: async (ctx, args) => {
    if (vibeUnlockCost(args.vibe) === 0) return true;
    const wallet = await findWallet(ctx, { userId: args.userId });
    return (wallet?.unlockedVibes ?? []).includes(vibeKey(VIBES[args.vibe]!.name));
  },
});

/**
 * Pays to send or save one of the visitor's digital greeting cards: DOWNLOAD_COST lollipops the
 * first time, then nothing for that card again.
 */
export const payDownload = mutation({
  args: { guestId, stickerId: v.id("stickers") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const sticker = await ctx.db.get(args.stickerId);
    if (!sticker || sticker.guestId !== args.guestId) throw new ConvexError("Card not found.");
    if (!isDigital(sticker.product) || sticker.downloaded) return null;
    const wallet = await findWallet(ctx, await owner(ctx, args.guestId));
    if (!wallet || wallet.balance < DOWNLOAD_COST) throw new ConvexError("Not enough lollipops.");
    await ctx.db.patch(wallet._id, { balance: wallet.balance - DOWNLOAD_COST });
    await ctx.db.patch(sticker._id, { downloaded: true });
    return null;
  },
});

/**
 * Before a monogram is drawn: the first drawing of a letter pair is free and remembered; drawing a
 * pair again costs MONOGRAM_REDRAW_COST. Returns whether it was charged, for refundMonogramDraw.
 */
export const payMonogramDraw = internalMutation({
  args: { userId: v.id("users"), pair: v.string() },
  returns: v.boolean(),
  handler: async (ctx, args) => {
    const wallet = await findWallet(ctx, { userId: args.userId });
    const drawn = wallet?.monoDrawn ?? [];
    if (!drawn.includes(args.pair)) {
      if (wallet) await ctx.db.patch(wallet._id, { monoDrawn: [...drawn, args.pair] });
      else await ctx.db.insert("wallets", { userId: args.userId, balance: 0, unlocked: [], monoDrawn: [args.pair] });
      return false;
    }
    if (!wallet || wallet.balance < MONOGRAM_REDRAW_COST) throw new ConvexError("Not enough lollipops.");
    await ctx.db.patch(wallet._id, { balance: wallet.balance - MONOGRAM_REDRAW_COST });
    return true;
  },
});

/** The drawing failed: gives the lollipop back, or keeps the pair's free first drawing. */
export const refundMonogramDraw = internalMutation({
  args: { userId: v.id("users"), pair: v.string(), charged: v.boolean() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const wallet = await findWallet(ctx, { userId: args.userId });
    if (!wallet) return null;
    if (args.charged) await ctx.db.patch(wallet._id, { balance: wallet.balance + MONOGRAM_REDRAW_COST });
    else await ctx.db.patch(wallet._id, { monoDrawn: (wallet.monoDrawn ?? []).filter((p) => p !== args.pair) });
    return null;
  },
});

/**
 * Gives a signed-in account its daily lollipop when it opens the app: at most once per Kuwait day,
 * missed days don't add up, and none while the balance is already at the cap (11). Returns how
 * many were added: 0 when signed out, already given today, or at the cap.
 */
export const claimDaily = mutation({
  args: {},
  returns: v.number(),
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return 0;
    const today = lollipopDay(Date.now());
    const wallet = await findWallet(ctx, { userId });
    if (wallet?.dailyOn === today) return 0;
    const balance = wallet?.balance ?? 0;
    const added = Math.min(DAILY_LOLLIPOPS, DAILY_LOLLIPOP_CAP - balance);
    if (added <= 0) return 0;
    if (wallet) {
      await ctx.db.patch(wallet._id, { balance: balance + added, dailyOn: today });
    } else {
      await ctx.db.insert("wallets", { userId, balance: added, unlocked: [], dailyOn: today });
    }
    return added;
  },
});

/** After signing in, moves lollipops and templates the visitor got as a guest into their account. */
export const claimGuestWallet = mutation({
  args: { guestId },
  returns: v.null(),
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx);
    assertGuest(args.guestId);
    const guest = await findWallet(ctx, { guestId: args.guestId });
    if (!guest) return null;
    const mine = await findWallet(ctx, { userId });
    if (mine) {
      await ctx.db.patch(mine._id, {
        balance: mine.balance + guest.balance,
        unlocked: [...new Set([...mine.unlocked, ...guest.unlocked])],
        unlockedVibes: [...new Set([...(mine.unlockedVibes ?? []), ...(guest.unlockedVibes ?? [])])],
      });
    } else {
      await ctx.db.insert("wallets", {
        userId,
        balance: guest.balance,
        unlocked: guest.unlocked,
        unlockedVibes: guest.unlockedVibes,
        dailyOn: lollipopDay(Date.now()),
      });
    }
    await ctx.db.delete(guest._id);
    return null;
  },
});
