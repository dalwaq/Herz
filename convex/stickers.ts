import { ConvexError, v } from "convex/values";
import { mutation, query, type QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { occasion, product, storyLayout } from "./schema";
import { MAX_INFO, MAX_MEASURE, MAX_STORY, MAX_TEXT, VIBES, isFree, isOffered } from "./catalog";
import { assertGuest, guestId } from "./guest";
import { requireUser } from "./users";

const FEED_SIZE = 24;
const POSTCARDS = ["pc-story", "pc-a6", "pc-5x7"] as const;
const MAX_PHOTO_BYTES = 10 * 1024 * 1024;

export async function toPublic(ctx: QueryCtx, s: Doc<"stickers">) {
  return {
    _id: s._id,
    _creationTime: s._creationTime,
    product: s.product,
    occasion: s.occasion,
    vibe: s.vibe,
    text: s.text,
    shared: s.shared,
    saved: s.saved,
    approved: s.status === "approved",
    captioned: s.captioned === true,
    story: s.story ?? "",
    measure: s.measure ?? "",
    layout: s.layout ?? "side",
    url: await ctx.storage.getUrl(s.photo),
  };
}

export const generateUploadUrl = mutation({
  args: { guestId },
  handler: async (ctx, args) => {
    assertGuest(args.guestId);
    await requireUser(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

export const create = mutation({
  args: {
    guestId,
    photo: v.id("_storage"),
    product,
    occasion,
    vibe: v.number(),
    text: v.string(),
    info: v.string(),
    captioned: v.optional(v.boolean()),
    story: v.optional(v.string()),
    measure: v.optional(v.string()),
    layout: v.optional(storyLayout),
  },
  handler: async (ctx, args): Promise<Id<"stickers">> => {
    assertGuest(args.guestId);
    const userId = await requireUser(ctx);
    const meta = await ctx.db.system.get(args.photo);
    if (!meta) throw new ConvexError("Photo not found. Please upload it again.");
    if (!meta.contentType?.startsWith("image/") || meta.size > MAX_PHOTO_BYTES) {
      await ctx.storage.delete(args.photo);
      throw new ConvexError("Please upload a JPG, PNG or HEIC photo under 10 MB.");
    }
    if (!Number.isInteger(args.vibe) || args.vibe < 0 || args.vibe >= VIBES.length) {
      throw new ConvexError("Unknown vibe.");
    }
    if (!isOffered(args.product)) throw new ConvexError("This template isn't available yet.");
    if (!isFree(args.product)) {
      const wallet = await ctx.db
        .query("wallets")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .unique();
      if (!wallet?.unlocked.includes(args.product)) {
        throw new ConvexError("Unlock this template first.");
      }
    }
    return await ctx.db.insert("stickers", {
      guestId: args.guestId,
      userId,
      photo: args.photo,
      product: args.product,
      occasion: args.occasion,
      vibe: args.vibe,
      text: args.text.trim().slice(0, MAX_TEXT),
      info: args.info.trim().slice(0, MAX_INFO),
      saved: false,
      shared: false,
      ...(args.captioned ? { captioned: true } : {}),
      ...(args.product === "pc-story"
        ? {
            story: (args.story ?? "").trim().slice(0, MAX_STORY),
            measure: (args.measure ?? "").trim().slice(0, MAX_MEASURE),
            layout: args.layout ?? "side",
          }
        : {}),
      // Every upload waits for a moderator, who puts it on the live feed by approving it.
      status: "pending",
    });
  },
});

/** One sticker. Approved (live) stickers are public; the rest only for their maker. */
export const get = query({
  args: { id: v.string(), guestId },
  handler: async (ctx, args) => {
    const id = ctx.db.normalizeId("stickers", args.id);
    if (!id) return null;
    const s = await ctx.db.get(id);
    const isPublic = s?.shared === true && s.status === "approved";
    if (!s || (!isPublic && s.guestId !== args.guestId)) return null;
    return { ...(await toPublic(ctx, s)), mine: s.guestId === args.guestId };
  },
});

/** The live feed: the newest shared stickers a moderator approved. */
export const feed = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db
      .query("stickers")
      .withIndex("by_review", (q) => q.eq("shared", true).eq("status", "approved"))
      .order("desc")
      .take(FEED_SIZE);
    return await Promise.all(rows.map((s) => toPublic(ctx, s)));
  },
});

/** Stories: the newest shared postcards (Story postcards and both plain sizes) a moderator approved. */
export const stories = query({
  args: {},
  handler: async (ctx) => {
    const sizes = await Promise.all(
      POSTCARDS.map((p) =>
        ctx.db
          .query("stickers")
          .withIndex("by_product_and_shared_and_status_and_sharedAt", (q) =>
            q.eq("product", p).eq("shared", true).eq("status", "approved"),
          )
          .order("desc")
          .take(FEED_SIZE),
      ),
    );
    const rows = sizes
      .flat()
      .sort((a, b) => (b.sharedAt ?? 0) - (a.sharedAt ?? 0))
      .slice(0, FEED_SIZE);
    return await Promise.all(rows.map((s) => toPublic(ctx, s)));
  },
});

/** Stickers this visitor saved to their library. */
export const mine = query({
  args: { guestId },
  handler: async (ctx, args) => {
    assertGuest(args.guestId);
    const rows = await ctx.db
      .query("stickers")
      .withIndex("by_guest", (q) => q.eq("guestId", args.guestId))
      .order("desc")
      .take(48);
    return await Promise.all(rows.filter((s) => s.saved).map((s) => toPublic(ctx, s)));
  },
});

async function ownSticker(ctx: QueryCtx, id: Id<"stickers">, guest: string) {
  assertGuest(guest);
  const s = await ctx.db.get(id);
  if (!s || s.guestId !== guest) throw new ConvexError("Sticker not found.");
  return s;
}

export const save = mutation({
  args: { guestId, id: v.id("stickers") },
  handler: async (ctx, args) => {
    const s = await ownSticker(ctx, args.id, args.guestId);
    if (!s.saved) await ctx.db.patch(s._id, { saved: true });
    return null;
  },
});
