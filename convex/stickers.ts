import { ConvexError, v } from "convex/values";
import { mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { occasion, product, storyLayout } from "./schema";
import { MAX_INFO, MAX_MEASURE, MAX_STORY, MAX_TEXT, VIBES, isFree, isOffered } from "./catalog";
import { assertGuest, guestId } from "./guest";
import { requireUser } from "./users";

const FEED_SIZE = 24;
const POSTCARDS = ["pc-story", "pc-a6", "pc-5x7"] as const;
const MAX_PHOTO_BYTES = 10 * 1024 * 1024;

/** How many live stickers without a fingerprint one approval fills in (see fillOlderHashes). */
const FILL_BATCH = 50;

/** A sticker's picture fingerprint: the sha256 of its stored file. Older rows read it from file storage. */
export async function photoHash(ctx: QueryCtx, s: Doc<"stickers">): Promise<string | null> {
  if (s.photoHash) return s.photoHash;
  return (await ctx.db.system.get(s.photo))?.sha256 ?? null;
}

/** A sticker on the live feed with this picture, other than `except`. */
export async function liveCopy(ctx: QueryCtx, hash: string, except: Id<"stickers">) {
  const rows = await ctx.db
    .query("stickers")
    .withIndex("by_photoHash_and_shared_and_status", (q) => q.eq("photoHash", hash).eq("shared", true).eq("status", "approved"))
    .take(2);
  return rows.find((r) => r._id !== except) ?? null;
}

/** Saves the fingerprint on live stickers approved before fingerprints were kept, so liveCopy finds them. */
export async function fillOlderHashes(ctx: MutationCtx) {
  const older = await ctx.db
    .query("stickers")
    .withIndex("by_photoHash_and_shared_and_status", (q) => q.eq("photoHash", undefined).eq("shared", true).eq("status", "approved"))
    .take(FILL_BATCH);
  for (const s of older) {
    const hash = await photoHash(ctx, s);
    if (hash) await ctx.db.patch(s._id, { photoHash: hash });
  }
}

/** Keeps the first (newest) sticker of each picture, so the same picture never shows twice. */
async function onePerPicture(ctx: QueryCtx, rows: Doc<"stickers">[]) {
  const seen = new Set<string>();
  const kept: Doc<"stickers">[] = [];
  for (const s of rows) {
    const hash = await photoHash(ctx, s);
    if (hash && seen.has(hash)) continue;
    if (hash) seen.add(hash);
    kept.push(s);
  }
  return kept;
}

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
    // Sent to the live feed: waiting for a moderator, or already approved.
    sent: s.status !== undefined,
    approved: s.status === "approved",
    captioned: s.captioned === true,
    story: s.story ?? "",
    measure: s.measure ?? "",
    layout: s.layout ?? "side",
    downloaded: s.downloaded === true,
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
    const meta = await checkedPhoto(ctx, args.photo);
    checkVibe(args.vibe);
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
      photoHash: meta.sha256,
      ...(args.captioned ? { captioned: true } : {}),
      ...(args.product === "pc-story"
        ? {
            story: (args.story ?? "").trim().slice(0, MAX_STORY),
            measure: (args.measure ?? "").trim().slice(0, MAX_MEASURE),
            layout: args.layout ?? "side",
            // Uploading a story card sends it straight to the moderators; once approved it
            // joins the Stories carousel.
            status: "pending" as const,
          }
        : {}),
      // Anything else stays private until its maker presses "Send to live feed" (see sendToFeed).
    });
  },
});

/**
 * "Upload from your phone" on the live feed: a finished sticker someone already has, kept as it
 * is (no AI redraw). It goes into their library and straight to the moderators for review.
 */
export const uploadToFeed = mutation({
  args: { guestId, photo: v.id("_storage"), vibe: v.number() },
  handler: async (ctx, args): Promise<Id<"stickers">> => {
    assertGuest(args.guestId);
    const userId = await requireUser(ctx);
    const meta = await checkedPhoto(ctx, args.photo);
    checkVibe(args.vibe);
    return await ctx.db.insert("stickers", {
      guestId: args.guestId,
      userId,
      photo: args.photo,
      product: "sticker",
      occasion: "justBecause",
      vibe: args.vibe,
      text: "",
      info: "",
      saved: true,
      shared: false,
      photoHash: meta.sha256,
      // Already a finished sticker: the site draws no ring or caption over it.
      captioned: true,
      status: "pending",
    });
  },
});

/** An uploaded picture's file record, or an error (deleting the file) when it isn't a usable image. */
async function checkedPhoto(ctx: MutationCtx, photo: Id<"_storage">) {
  const meta = await ctx.db.system.get(photo);
  if (!meta) throw new ConvexError("Photo not found. Please upload it again.");
  if (!meta.contentType?.startsWith("image/") || meta.size > MAX_PHOTO_BYTES) {
    await ctx.storage.delete(photo);
    throw new ConvexError("Please upload a JPG, PNG or HEIC photo under 10 MB.");
  }
  return meta;
}

function checkVibe(vibe: number) {
  if (!Number.isInteger(vibe) || vibe < 0 || vibe >= VIBES.length) throw new ConvexError("Unknown vibe.");
}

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

/** The live feed: the newest shared stickers a moderator approved, each picture only once. */
export const feed = query({
  args: {},
  handler: async (ctx) => {
    // Read extra so the feed stays full after any repeated picture is dropped.
    const rows = await ctx.db
      .query("stickers")
      .withIndex("by_review", (q) => q.eq("shared", true).eq("status", "approved"))
      .order("desc")
      .take(FEED_SIZE * 2);
    const kept = (await onePerPicture(ctx, rows)).slice(0, FEED_SIZE);
    return await Promise.all(kept.map((s) => toPublic(ctx, s)));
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
    const rows = sizes.flat().sort((a, b) => (b.sharedAt ?? 0) - (a.sharedAt ?? 0));
    const kept = (await onePerPicture(ctx, rows)).slice(0, FEED_SIZE);
    return await Promise.all(kept.map((s) => toPublic(ctx, s)));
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

/** "Save": keeps the sticker in its maker's library. It stays private. */
export const save = mutation({
  args: { guestId, id: v.id("stickers") },
  handler: async (ctx, args) => {
    const s = await ownSticker(ctx, args.id, args.guestId);
    if (!s.saved) await ctx.db.patch(s._id, { saved: true });
    return null;
  },
});

/** "Send to live feed": puts the sticker in the moderators' review queue; approval makes it live. */
export const sendToFeed = mutation({
  args: { guestId, id: v.id("stickers") },
  handler: async (ctx, args) => {
    await requireUser(ctx);
    const s = await ownSticker(ctx, args.id, args.guestId);
    if (s.status === undefined) await ctx.db.patch(s._id, { status: "pending" });
    return null;
  },
});
