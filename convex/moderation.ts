import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { toPublic } from "./stickers";

// Moderators unlock the review and accounts pages with the MODERATOR_PASSWORD environment
// variable until sign-in with roles exists. Short passwords are refused.
// Convex provides process.env at runtime; the browser build also reads this file for types.
declare const process: { env: Record<string, string | undefined> };

const MIN_PASSWORD = 12;
const PAGE = 100;

export function passwordOk(given: string): boolean {
  const expected = process.env.MODERATOR_PASSWORD;
  if (!expected || expected.length < MIN_PASSWORD || given.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ given.charCodeAt(i);
  return diff === 0;
}

function assertModerator(password: string): void {
  if (!passwordOk(password)) throw new ConvexError("That password didn't work.");
}

/** Every upload waiting for review, and the stickers already on the live feed. Null for a wrong password. */
export const queue = query({
  args: { password: v.string() },
  handler: async (ctx, args) => {
    if (!passwordOk(args.password)) return null;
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
    return {
      pending: await Promise.all(waiting.map((s) => toPublic(ctx, s))),
      live: await Promise.all(live.map((s) => toPublic(ctx, s))),
    };
  },
});

/** Approve an upload, which puts it on the live feed straight away. */
export const approve = mutation({
  args: { password: v.string(), id: v.id("stickers") },
  handler: async (ctx, args) => {
    assertModerator(args.password);
    const s = await ctx.db.get(args.id);
    if (!s) throw new ConvexError("Sticker not found.");
    if (s.status !== "approved") {
      await ctx.db.patch(s._id, { status: "approved", shared: true, sharedAt: Date.now() });
    }
    return null;
  },
});

/** Delete a sticker and its photo for good, whether it is waiting or already live. */
export const remove = mutation({
  args: { password: v.string(), id: v.id("stickers") },
  handler: async (ctx, args) => {
    assertModerator(args.password);
    const s = await ctx.db.get(args.id);
    if (!s) return null;
    await ctx.storage.delete(s.photo);
    await ctx.db.delete(s._id);
    return null;
  },
});
