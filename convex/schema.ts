import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const product = v.union(
  v.literal("sticker"),
  v.literal("pc-a6"),
  v.literal("pc-5x7"),
  v.literal("pc-story"),
  v.literal("invite"),
  v.literal("env-c6"),
  v.literal("env-a7"),
);

export const storyLayout = v.union(v.literal("side"), v.literal("top"));

export const paper = v.union(v.literal("sticker"), v.literal("normal"), v.literal("cardstock"));

export const occasion = v.union(
  v.literal("justBecause"),
  v.literal("eid"),
  v.literal("ramadan"),
  v.literal("gergean"),
  v.literal("birthday"),
  v.literal("thankYou"),
);

// Every upload waits for a moderator; approving it puts it on the live feed (shared: true).
// Rows made before every upload was reviewed may have no status; they count as pending.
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
    // Accounts only: the last Kuwait day (YYYY-MM-DD) the daily lollipop was given, set to the
    // sign-up day at sign-up so the first one comes the next day. Missing = not given yet.
    dailyOn: v.optional(v.string()),
  })
    .index("by_guest", ["guestId"])
    .index("by_user", ["userId"]),

  // A print order. It waits as pending_payment until Upay confirms its payment (payments.ts).
  orders: defineTable({
    guestId: v.string(),
    stickerId: v.id("stickers"),
    quantity: v.number(),
    paper,
    totalFils: v.number(),
    name: v.string(),
    phone: v.string(),
    status: v.union(v.literal("pending_payment"), v.literal("paid")),
  }).index("by_guest", ["guestId"]),

  // One online payment through Upay (KNET or card): a lollipop pack or a print order. It is
  // marked paid only after Upay's own status check says the money was captured (payments.ts).
  payments: defineTable({
    kind: v.union(v.literal("lollipops"), v.literal("print")),
    // Who it's for: an account, or a signed-out visitor's browser (lollipops move in at sign-in).
    userId: v.optional(v.id("users")),
    guestId: v.optional(v.string()),
    lollipops: v.optional(v.number()),
    orderId: v.optional(v.id("orders")),
    amountFils: v.number(),
    status: v.union(v.literal("pending"), v.literal("paid")),
    // Upay's id for the payment page, used to ask Upay whether it was paid.
    sessionId: v.optional(v.string()),
    paidAt: v.optional(v.number()),
  }),
});
