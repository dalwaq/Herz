import { paginationOptsValidator } from "convex/server";
import { ConvexError, v } from "convex/values";
import { components } from "./_generated/api";
import { query } from "./_generated/server";
import { passwordOk } from "./moderation";

// The accounts page, unlocked with the moderator password (see moderation.ts).

/** Whether the moderator password is right, so the page can ask again before loading anything. */
export const unlocked = query({
  args: { password: v.string() },
  returns: v.boolean(),
  handler: async (_ctx, args) => passwordOk(args.password),
});

/**
 * Every account, newest first, with its email address. The address lives in the email
 * component (verifiedEmails) and is recorded only once the person opens the confirmation
 * link, so an account whose sign-up isn't confirmed yet has no email (null).
 */
export const accounts = query({
  args: { password: v.string(), paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    if (!passwordOk(args.password)) throw new ConvexError("That password didn't work.");
    const result = await ctx.db.query("users").order("desc").paginate(args.paginationOpts);
    const page = await Promise.all(
      result.page.map(async (user) => {
        const emails = await ctx.runQuery(components.authEmail.verifiedEmails.getEmails, { userId: user._id });
        const wallet = await ctx.db
          .query("wallets")
          .withIndex("by_user", (q) => q.eq("userId", user._id))
          .first();
        return {
          _id: user._id,
          joinedAt: user._creationTime,
          email: (emails.find((e) => e.isPrimary) ?? emails[0])?.email ?? null,
          otherEmails: emails.filter((e) => !e.isPrimary).map((e) => e.email),
          lollipops: wallet?.balance ?? 0,
        };
      }),
    );
    return { ...result, page };
  },
});
