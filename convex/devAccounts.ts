import { ConvexError, v } from "convex/values";
import { createFunctionHandle } from "convex/server";
import { components, internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { internalMutation } from "./_generated/server";
import { SIGN_UP_LOLLIPOPS, lollipopDay } from "./catalog";
import { LINK_PAGES, SITE_URL } from "./site";
import { userIdByEmail } from "./users";

// Ready-to-use email + password accounts, made without the confirmation email: the first admin,
// and the test account people sign in with in Preview (whose deployment sends no email). Cortex
// calls `createAccount` from its accounts card; nobody else can, as it is internal.
//
// The account is made the way sign-up makes it (auth.ts): the app's user and wallet, recorded
// with the auth core, the email confirmed through the email component's own sign-up challenge,
// and the password stored (hashed) by the password component.

/** The email + password method's minimum password length. */
const MIN_PASSWORD_LENGTH = 10;
/** Marks the passing row `keepCode` leaves in authLinks; it never outlives the transaction. */
const CODE_MARK = "devAccounts:";

const normalize = (email: string) => email.trim().toLowerCase().normalize("NFC");

/**
 * Make (or update) an account: an admin, or an ordinary user for testing. An existing address
 * gets the new password and role instead. Never logs or returns its arguments.
 */
export const createAccount = internalMutation({
  args: { email: v.string(), password: v.string(), role: v.union(v.literal("admin"), v.literal("tester")) },
  returns: v.null(),
  handler: async (ctx, args) => {
    const email = normalize(args.email);
    let userId: Id<"users"> | null = await userIdByEmail(ctx, email);
    if (userId === null) {
      userId = await ctx.db.insert("users", { method: "emailPassword", welcome: true });
      await ctx.db.insert("wallets", { userId, balance: SIGN_UP_LOLLIPOPS, unlocked: [], dailyOn: lollipopDay(Date.now()) });
      await ctx.runMutation(components.auth.public.markUserIdCreated, { userId });

      // Confirm the address: start the sign-up challenge with `keepCode` as its email sender
      // (so nothing is sent), then complete it with the code from that email.
      const start = await ctx.runMutation(components.authEmail.challenge.signUp._internal_dangerous_start, {
        email,
        userId,
        url: `${SITE_URL}${LINK_PAGES.signUp}`,
        emailSender: {
          kind: "resend",
          apiKey: "",
          from: "7erz <accounts@7erz.com>",
          initialBackoffMs: 30_000,
          retryAttempts: 0,
          sendEmailHandle: await createFunctionHandle(internal.devAccounts.keepCode),
        },
      });
      if (!start.success) throw new ConvexError(`Couldn't use this email address (${start.userError.error}).`);
      const kept = await ctx.db
        .query("authLinks")
        .withIndex("by_email", (q) => q.eq("email", email))
        .filter((q) => q.gte(q.field("codeHash"), CODE_MARK))
        .collect();
      const row = kept.find((r) => r.codeHash.startsWith(CODE_MARK));
      if (!row) throw new Error("The confirmation code wasn't captured.");
      await ctx.db.delete(row._id);
      const done = await ctx.runMutation(components.authEmail.challenge.signUp.complete, {
        browserSecret: start.browserSecret,
        emailCode: row.codeHash.slice(CODE_MARK.length),
      });
      if (!done.success) throw new Error(`Couldn't confirm the email address (${done.userError.error}).`);
    }

    const set = await ctx.runMutation(components.authPassword.public._internal_dangerous_setPassword, {
      userId,
      password: args.password,
      minimumLength: MIN_PASSWORD_LENGTH,
    });
    if (!set.success) {
      throw new ConvexError(
        set.userError.error === "PASSWORD_TOO_SHORT"
          ? `The password needs at least ${MIN_PASSWORD_LENGTH} characters.`
          : "That password can't be used.",
      );
    }
    await ctx.db.patch(userId, { role: args.role === "admin" ? "admin" : undefined });
    return null;
  },
});

/**
 * The email sender for `createAccount`'s sign-up challenge: instead of sending the email, it
 * keeps the code from its link in a marked authLinks row, which `createAccount` reads and
 * deletes in the same transaction.
 */
export const keepCode = internalMutation({
  args: { options: v.any(), from: v.string(), to: v.array(v.string()), subject: v.string(), text: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const link = (args.text.match(/https?:\/\/\S+/g) ?? []).map((s) => new URL(s)).find((u) => u.searchParams.has("code"));
    const code = link?.searchParams.get("code");
    const to = args.to[0];
    if (!code || !to) throw new Error("The confirmation email had no code.");
    await ctx.db.insert("authLinks", { kind: "signUp", codeHash: `${CODE_MARK}${code}`, email: normalize(to), expiresAt: Date.now() });
    return null;
  },
});
