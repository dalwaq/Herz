import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError, v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { internal } from "./_generated/api";
import { SIGN_UP_LOLLIPOPS } from "./catalog";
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
    await ctx.db.insert("wallets", { userId, balance: SIGN_UP_LOLLIPOPS, unlocked: [] });
    return userId;
  },
});

/** Whether the caller is signed in (and an admin), for the header, the sign-up gate and admin pages. */
export const me = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;
    const user = await ctx.db.get(userId);
    return { _id: userId, isAdmin: user?.role === "admin", welcome: user?.welcome === true };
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

/** The signed-in admin's id, or null for anyone else (signed out or not an admin). */
export async function adminId(ctx: QueryCtx | MutationCtx): Promise<Id<"users"> | null> {
  const userId = await getAuthUserId(ctx);
  if (userId === null) return null;
  const user = await ctx.db.get(userId);
  return user?.role === "admin" ? userId : null;
}

/** {@link adminId}, refusing anyone who isn't an admin. */
export async function requireAdmin(ctx: QueryCtx | MutationCtx): Promise<Id<"users">> {
  const userId = await adminId(ctx);
  if (userId === null) throw new ConvexError(ADMINS_ONLY);
  return userId;
}
