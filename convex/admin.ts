import { paginationOptsValidator } from "convex/server";
import { ConvexError, v } from "convex/values";
import { components } from "./_generated/api";
import { internalMutation, mutation, query } from "./_generated/server";
import { requireAdmin } from "./users";

// The accounts page: admins see every account and can make other accounts admins.

/** The primary (else first) verified address of a user, or null until their sign-up is confirmed. */
function primary(emails: { email: string; isPrimary: boolean }[]): string | null {
  return (emails.find((e) => e.isPrimary) ?? emails[0])?.email ?? null;
}

/**
 * Every account, newest first, with its email address. The address lives in the email
 * component (verifiedEmails) and is recorded only once the person opens the confirmation
 * link, so an account whose sign-up isn't confirmed yet has no email (null).
 */
export const accounts = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    const me = await requireAdmin(ctx);
    const result = await ctx.db.query("users").order("desc").paginate(args.paginationOpts);
    const page = await Promise.all(
      result.page.map(async (user) => {
        const emails = await ctx.runQuery(components.authEmail.verifiedEmails.getEmails, { userId: user._id });
        const email = primary(emails);
        const wallet = await ctx.db
          .query("wallets")
          .withIndex("by_user", (q) => q.eq("userId", user._id))
          .first();
        return {
          _id: user._id,
          joinedAt: user._creationTime,
          email,
          otherEmails: emails.map((e) => e.email).filter((e) => e !== email),
          lollipops: wallet?.balance ?? 0,
          isAdmin: user.role === "admin",
          isYou: user._id === me,
        };
      }),
    );
    return { ...result, page };
  },
});

/** Make an account an admin, or take that away. Admins can't remove their own role, so one always remains. */
export const setAdmin = mutation({
  args: { userId: v.id("users"), admin: v.boolean() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const me = await requireAdmin(ctx);
    if (args.userId === me && !args.admin) throw new ConvexError("You can't remove your own admin role.");
    const user = await ctx.db.get(args.userId);
    if (!user) throw new ConvexError("Account not found.");
    await ctx.db.patch(user._id, { role: args.admin ? "admin" : undefined });
    return null;
  },
});

/**
 * Make the account with this (confirmed) email address an admin. For the first admin, run from
 * the Convex dashboard (Functions › admin:makeAdminByEmail) after they have signed up and
 * opened the confirmation link. Checks accounts one by one, which is fine for a small site.
 */
export const makeAdminByEmail = internalMutation({
  args: { email: v.string() },
  returns: v.id("users"),
  handler: async (ctx, args) => {
    const wanted = args.email.trim().toLowerCase();
    for await (const user of ctx.db.query("users")) {
      const emails = await ctx.runQuery(components.authEmail.verifiedEmails.getEmails, { userId: user._id });
      if (emails.some((e) => e.email.trim().toLowerCase() === wanted)) {
        await ctx.db.patch(user._id, { role: "admin" });
        return user._id;
      }
    }
    throw new ConvexError("No account has confirmed this email address. Sign up and open the confirmation link first.");
  },
});
