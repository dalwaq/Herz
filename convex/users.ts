import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError, v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import { vGoogleProfile } from "@convex-dev/auth/methods/google/server";
import { components, internal } from "./_generated/api";
import { SIGN_UP_LOLLIPOPS, lollipopDay } from "./catalog";
import { internalMutation, internalQuery, mutation, query, type ActionCtx, type MutationCtx, type QueryCtx } from "./_generated/server";

/**
 * Creates the app's user for a new email + password account (called by Convex Auth on sign-up),
 * with a wallet holding the sign-up gift. Other sign-in methods should create users the same way.
 */
export const createEmailPasswordUser = internalMutation({
  args: { method: v.object({ name: v.literal("emailPassword"), profile: v.object({}) }) },
  returns: v.id("users"),
  handler: async (ctx, args) => {
    const userId = await ctx.db.insert("users", { method: args.method.name, welcome: true });
    await ctx.db.insert("wallets", { userId, balance: SIGN_UP_LOLLIPOPS, unlocked: [], dailyOn: lollipopDay(Date.now()) });
    return userId;
  },
});

/**
 * The app's user for a Google account, the first time it signs in (Convex Auth calls this).
 * If Google has verified the address and an existing account already uses it (a confirmed
 * email + password account, or another Google sign-in), the Google account joins that user, so
 * the person keeps their lollipops and admin role. Otherwise a new user gets the sign-up gift.
 */
export const createGoogleUser = internalMutation({
  args: { method: v.object({ name: v.literal("google"), profile: vGoogleProfile }) },
  returns: v.id("users"),
  handler: async (ctx, { method: { profile } }) => {
    const email = profile.emailVerified && profile.email ? profile.email.trim().toLowerCase() : undefined;
    if (email) {
      const existing = await userIdByEmail(ctx, email);
      if (existing !== null) return existing;
    }
    const userId = await ctx.db.insert("users", { method: "google", welcome: true, email });
    await ctx.db.insert("wallets", { userId, balance: SIGN_UP_LOLLIPOPS, unlocked: [], dailyOn: lollipopDay(Date.now()) });
    return userId;
  },
});

/**
 * The user who owns this (lowercase) address: confirmed through an email + password sign-up, or
 * verified by Google. Checks accounts one by one, which is fine for a small site.
 */
export async function userIdByEmail(ctx: MutationCtx, email: string): Promise<Id<"users"> | null> {
  for await (const user of ctx.db.query("users")) {
    if (user.email?.toLowerCase() === email) return user._id;
    const emails = await ctx.runQuery(components.authEmail.verifiedEmails.getEmails, { userId: user._id });
    if (emails.some((e) => e.email.trim().toLowerCase() === email)) return user._id;
  }
  return null;
}

/** Whether the caller is signed in (and an admin), for the header, the sign-up gate and admin pages. */
export const me = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;
    const user = await ctx.db.get(userId);
    return { _id: userId, isAdmin: isAdminUser(user), welcome: user?.welcome === true };
  },
});

/** The welcome has been shown (first sign-in of a new account), so it isn't shown again. */
export const finishWelcome = mutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;
    const user = await ctx.db.get(userId);
    if (user?.welcome) await ctx.db.patch(userId, { welcome: undefined });
    return null;
  },
});

/** The caller's user id or null, for actions (which check sign-in through this query). */
export const currentUserId = internalQuery({
  args: {},
  handler: async (ctx) => await getAuthUserId(ctx),
});

const SIGN_UP_FIRST = "Please sign up or log in to make a sticker.";

/** The signed-in user's id; making anything requires an account. */
export async function requireUser(ctx: QueryCtx | MutationCtx): Promise<Id<"users">> {
  const userId = await getAuthUserId(ctx);
  if (userId === null) throw new ConvexError(SIGN_UP_FIRST);
  return userId;
}

/** {@link requireUser} for actions. */
export async function requireUserInAction(ctx: ActionCtx): Promise<Id<"users">> {
  const userId = await ctx.runQuery(internal.users.currentUserId, {});
  if (userId === null) throw new ConvexError(SIGN_UP_FIRST);
  return userId;
}

const ADMINS_ONLY = "This page is for admins.";

// Convex provides process.env at runtime.
declare const process: { env: Record<string, string | undefined> };

/**
 * Whether this address is listed in the ADMIN_EMAILS setting (Settings › Environment variables,
 * comma-separated). It lets the owner become an admin without running a function by hand.
 */
export function isListedAdminEmail(email: string | undefined): boolean {
  if (!email) return false;
  const listed = (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase());
  return listed.includes(email.trim().toLowerCase());
}

/**
 * Admins have role "admin", or a Google account whose address is in ADMIN_EMAILS. Only Google
 * accounts keep an address on the user row, and only one Google has verified, so typing an
 * address somewhere can't make anyone an admin.
 */
export function isAdminUser(user: Doc<"users"> | null): boolean {
  if (!user) return false;
  return user.role === "admin" || isListedAdminEmail(user.email);
}

/** The signed-in admin's id, or null for anyone else (signed out or not an admin). */
export async function adminId(ctx: QueryCtx | MutationCtx): Promise<Id<"users"> | null> {
  const userId = await getAuthUserId(ctx);
  if (userId === null) return null;
  const user = await ctx.db.get(userId);
  return isAdminUser(user) ? userId : null;
}

/** {@link adminId}, refusing anyone who isn't an admin. */
export async function requireAdmin(ctx: QueryCtx | MutationCtx): Promise<Id<"users">> {
  const userId = await adminId(ctx);
  if (userId === null) throw new ConvexError(ADMINS_ONLY);
  return userId;
}
