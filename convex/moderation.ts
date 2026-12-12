import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { fillOlderHashes, liveCopy, photoHash, toPublic } from "./stickers";
import { adminId, requireAdmin } from "./users";

// Admins (users.role "admin") review uploads; see users.ts.

const PAGE = 100;

/** Every upload waiting for review, and the stickers already on the live feed. Null for anyone but an admin. */
export const queue = query({
  args: {},
  handler: async (ctx) => {
    if ((await adminId(ctx)) === null) return null;
    const pending = await ctx.db
      .query("stickers")
      .withIndex("by_status", (q) => q.eq("status", "pending"))
      .order("desc")
      .take(PAGE);
    // Made before every upload was reviewed: no status yet, so they wait for review too.
    const legacy = await ctx.db
      .query("stickers")
      .withIndex("by_status", (q) => q.eq("status", undefined))
      .order("desc")
      .take(PAGE);
    const live = await ctx.db
      .query("stickers")
      .withIndex("by_review", (q) => q.eq("shared", true).eq("status", "approved"))
      .order("desc")
      .take(PAGE);
    const waiting = [...pending, ...legacy].sort((a, b) => b._creationTime - a._creationTime).slice(0, PAGE);
    // Pictures already on the live feed: the same picture can't be approved again.
    const liveHashes = new Set(await Promise.all(live.map((s) => photoHash(ctx, s))));
    return {
      pending: await Promise.all(
        waiting.map(async (s) => {
          const hash = await photoHash(ctx, s);
          return { ...(await toPublic(ctx, s)), alreadyLive: hash !== null && liveHashes.has(hash) };
        }),
      ),
      live: await Promise.all(live.map((s) => toPublic(ctx, s))),
    };
  },
});

/** Approve an upload, which puts it on the live feed straight away, unless the same picture is already there. */
export const approve = mutation({
  args: { id: v.id("stickers") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const s = await ctx.db.get(args.id);
    if (!s) throw new ConvexError("Sticker not found.");
    if (s.status === "approved") return null;
    await fillOlderHashes(ctx);
    const hash = await photoHash(ctx, s);
    if (hash && (await liveCopy(ctx, hash, s._id))) {
      throw new ConvexError("This sticker is already on the live feed. Remove this copy instead.");
    }
    await ctx.db.patch(s._id, {
      status: "approved",
      shared: true,
      sharedAt: Date.now(),
      ...(hash && !s.photoHash ? { photoHash: hash } : {}),
    });
    return null;
  },
});

/** Delete a sticker and its photo for good, whether it is waiting or already live. */
export const remove = mutation({
  args: { id: v.id("stickers") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const s = await ctx.db.get(args.id);
    if (!s) return null;
    await ctx.storage.delete(s.photo);
    await ctx.db.delete(s._id);
    return null;
  },
});
