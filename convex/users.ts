import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError, v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { internal } from "./_generated/api";
import { SIGN_UP_LOLLIPOPS } from "./catalog";
import { internalMutation, internalQuery, query, type ActionCtx, type MutationCtx, type QueryCtx } from "./_generated/server";

/**
 * Creates the app's user for a new email + password account (called by Convex Auth on sign-up),
 * with a wallet holding the sign-up gift. Other sign-in methods should create users the same way.
 */
export const createEmailPasswordUser = internalMutation({
  args: { method: v.object({ name: v.literal("emailPassword"), profile: v.object({}) }) },
  returns: v.id("users"),
  handler: async (ctx, args) => {
    const userId = await ctx.db.insert("users", { method: args.method.name });
    await ctx.db.insert("wallets", { userId, balance: SIGN_UP_LOLLIPOPS, unlocked: [] });
    return userId;
  },
});

/** Whether the caller is signed in, for the header and the sign-up gate. */
export const me = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    return userId === null ? null : { _id: userId };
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
