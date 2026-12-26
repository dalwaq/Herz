import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const product = v.union(
  v.literal("sticker"),
  v.literal("card-digital"),
  v.literal("pc-a6"),
  v.literal("pc-5x7"),
  v.literal("pc-story"),
  v.literal("ty-a6"),
  v.literal("invite"),
  v.literal("wed-5x7"),
  v.literal("baby-5x7"),
  v.literal("bag-20"),
  v.literal("mono-10"),
  v.literal("box-20"),
  v.literal("biz-card"),
  v.literal("pin-heart"),
  v.literal("wrap-a2"),
  v.literal("env-c6"),
  v.literal("env-a7"),
);

export const storyLayout = v.union(v.literal("side"), v.literal("top"));

export const paper = v.union(v.literal("sticker"), v.literal("normal"), v.literal("cardstock"));

// Originals: print sizes and frames (see originals.ts).
export const printSize = v.union(v.literal("a4"), v.literal("a3"), v.literal("a2"));
export const frame = v.union(v.literal("none"), v.literal("oak"), v.literal("walnut"), v.literal("black"), v.literal("white"));

export const occasion = v.union(
  v.literal("justBecause"),
  v.literal("eid"),
  v.literal("ramadan"),
  v.literal("gergean"),
  v.literal("birthday"),
  v.literal("thankYou"),
);

// A sticker goes to a moderator only when its maker presses "Send to live feed" (status
// "pending"); approving it puts it on the live feed (shared: true). No status: private, kept only
// for its maker (in their library once saved). Older rows without a status were never sent either.
export const reviewStatus = v.union(v.literal("pending"), v.literal("approved"));

export default defineSchema({
  // One account (Convex Auth). Sign-in details live in the auth components; this row is the
  // app's own record of the person, which their stickers point at.
  users: defineTable({
    method: v.string(),
    // "admin" opens the review and accounts pages. Everyone else has no role.
    role: v.optional(v.literal("admin")),
    // Set on a new account until its first sign-in, which shows the lollipop welcome once.
    // Accounts made before the welcome existed have none, so they don't get it.
    welcome: v.optional(v.boolean()),
    // The Google-verified address of an account made with "Continue with Google". Email + password
    // accounts keep theirs in the email component (verifiedEmails) instead.
    email: v.optional(v.string()),
  }),

  // The browser half of an emailed sign-up or password-reset link, kept here so the link works in
  // whichever browser or app opens it (authLinks.ts). Found by a hash of the link's code; deleted
  // once the link is used or has expired.
  authLinks: defineTable({
    kind: v.union(v.literal("signUp"), v.literal("recovery")),
    codeHash: v.string(),
    // Lowercased, the way the email component compares addresses.
    email: v.string(),
    // Set by the sign-up / reset request that sent the email, in the same transaction.
    browserSecret: v.optional(v.string()),
    expiresAt: v.number(),
  })
    .index("by_codeHash", ["codeHash"])
    .index("by_email", ["email"]),

  // A sticker (or postcard / invitation / envelope) made from one uploaded photo.
  stickers: defineTable({
    guestId: v.string(),
    photo: v.id("_storage"),
    product,
    occasion,
    vibe: v.number(),
    text: v.string(),
    info: v.string(),
    saved: v.boolean(),
    shared: v.boolean(),
    sharedAt: v.optional(v.number()),
    status: v.optional(reviewStatus),
    // The photo already has its caption (and ring) drawn in, as finished styled stickers do.
    captioned: v.optional(v.boolean()),
    // Story postcards only: the story under the title (text), the measurements and the layout.
    story: v.optional(v.string()),
    measure: v.optional(v.string()),
    layout: v.optional(storyLayout),
    // The account that made it. Older rows, made before sign-up was required, have none.
    userId: v.optional(v.id("users")),
    // The picture's fingerprint (sha256 of the stored file), so the same picture can't go on the
    // live feed twice. Older rows don't have it until a moderator's next approval fills it in.
    photoHash: v.optional(v.string()),
    // Digital greeting cards: its download (DOWNLOAD_COST) is paid, so it downloads again for free.
    downloaded: v.optional(v.boolean()),
  })
    .index("by_guest", ["guestId"])
    .index("by_review", ["shared", "status", "sharedAt"])
    .index("by_product_and_shared_and_status_and_sharedAt", ["product", "shared", "status", "sharedAt"])
    .index("by_status", ["status"])
    .index("by_photoHash_and_shared_and_status", ["photoHash", "shared", "status"])
    // An account's stickers, so deleting the account deletes them too.
    .index("by_userId", ["userId"]),

  // One AI restyle of a photo, counted against the daily limits (see styles.ts).
  restyles: defineTable({
    guestId: v.string(),
  }).index("by_guest", ["guestId"]),

  // Lollipop balance and unlocked templates. An account's wallet has userId; a
  // signed-out visitor's has guestId and moves into their account when they sign in.
  wallets: defineTable({
    guestId: v.optional(v.string()),
    userId: v.optional(v.id("users")),
    balance: v.number(),
    unlocked: v.array(product),
    // Sticker styles bought with lollipops (see vibeUnlockCost), by vibeKey. Missing = none.
    unlockedVibes: v.optional(v.array(v.string())),
    // Accounts only: the last Kuwait day (YYYY-MM-DD) the daily lollipop was given, set to the
    // sign-up day at sign-up so the first one comes the next day. Missing = not given yet.
    dailyOn: v.optional(v.string()),
    // Accounts only: monogram letter pairs ("ع ه") already drawn once. The first drawing of a
    // pair is free; drawing it again costs MONOGRAM_REDRAW_COST (see styles.drawMonogram).
    monoDrawn: v.optional(v.array(v.string())),
  })
    .index("by_guest", ["guestId"])
    .index("by_user", ["userId"]),

  // A print order. Payment (KNET or card) is not connected yet.
  orders: defineTable({
    guestId: v.string(),
    stickerId: v.id("stickers"),
    quantity: v.number(),
    paper,
    totalFils: v.number(),
    name: v.string(),
    phone: v.string(),
    status: v.literal("pending_payment"),
  }).index("by_guest", ["guestId"]),

  // An order for an artist's original print (originals.ts), framed or not. Payment is not
  // connected yet, so it waits as pending_payment like sticker print orders.
  printOrders: defineTable({
    guestId: v.string(),
    printId: v.string(),
    size: printSize,
    frame,
    quantity: v.number(),
    totalFils: v.number(),
    name: v.string(),
    phone: v.string(),
    status: v.literal("pending_payment"),
  }).index("by_guest", ["guestId"]),

  // Site visits, for the admin Stats page. A visitor is one browser (its anonymous guest
  // key); nothing else about them, such as their IP address, is stored.
  visitors: defineTable({
    guestId: v.string(),
    // The Kuwait day (YYYY-MM-DD) of their latest visit.
    lastDay: v.string(),
    visits: v.number(),
  }).index("by_guest", ["guestId"]),

  // Visit counts per Kuwait day (YYYY-MM-DD), plus one row with day "total" for all time.
  // visitors = different people that day (all time for "total"); newVisitors = first-ever visits.
  visitDays: defineTable({
    day: v.string(),
    visits: v.number(),
    visitors: v.number(),
    newVisitors: v.number(),
  }).index("by_day", ["day"]),
});
