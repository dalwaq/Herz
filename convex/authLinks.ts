import { v } from "convex/values";
import type {
  CheckPasswordRecoveryResult as CheckRecoveryResult,
  CompletePasswordRecoveryResult as CompleteRecoveryResult,
  CompleteSignUpResult,
  SignUpResult,
  StartPasswordRecoveryResult as StartRecoveryResult,
} from "@convex-dev/auth/methods/email-password/server";
import { api, components, internal } from "./_generated/api";
import type { Doc } from "./_generated/dataModel";
import { internalMutation, mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import { LINK_PAGES } from "./site";

// Links that work in any browser.
//
// Convex Auth's sign-up and password-reset links need two halves: the code in the emailed link
// and a secret the starting browser keeps. On its own, a link opened anywhere else (the mail
// app's built-in browser, or a phone after signing up on a laptop) fails. So we keep the
// secret here instead, found by a hash of the link's code, and finish the flow on the server:
// opening the link is all it takes, like any "confirm your email" link.
//
// 1. Every auth email passes through `sendAuthEmail` (the method's email sender). For a sign-up
//    or reset link it saves a row for the code and rewrites the email, then hands it to Resend.
// 2. `signUp` / `startPasswordRecovery` wrap the method's mutations and, in the same
//    transaction, put the returned secret on that row.
// 3. The landing pages call `completeSignUp` / `checkRecovery` / `completeRecovery` with the
//    code alone; these look the secret up and run the method's own completion with it.
//
// The trade-off: whoever has the link can use it (for an hour, or 10 minutes for a reset),
// which is how most sites' email links work.

type Kind = Doc<"authLinks">["kind"];

/** How long each link works (the email component's own limits). */
const TTL_MS: Record<Kind, number> = { signUp: 60 * 60 * 1000, recovery: 10 * 60 * 1000 };

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

const normalize = (email: string) => email.toLowerCase().normalize("NFC");

/** The sign-up or reset link in an email's text, if it has one. */
function findLink(text: string): { kind: Kind; link: string; code: string } | null {
  for (const candidate of text.match(/https?:\/\/\S+/g) ?? []) {
    let url: URL;
    try {
      url = new URL(candidate);
    } catch {
      continue;
    }
    const code = url.searchParams.get("code");
    if (!code) continue;
    if (url.pathname === LINK_PAGES.signUp) return { kind: "signUp", link: candidate, code };
    if (url.pathname === LINK_PAGES.recovery) return { kind: "recovery", link: candidate, code };
  }
  return null;
}

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Our copy for each link email, in English and Arabic (we don't know the reader's language here). */
const COPY: Record<Kind, { subject: string; en: [string, string, string]; ar: [string, string, string] }> = {
  signUp: {
    subject: "Confirm your email for 7erz · أكّد بريدك في حِرز",
    en: ["Welcome to 7erz!", "Tap the button to confirm your email. You'll be signed in and your free lollipops will be waiting.", "Confirm my email"],
    ar: ["أهلاً بك في حِرز!", "اضغط الزر لتأكيد بريدك. ستُسجَّل دخولك وستجد مصاصاتك المجانية بانتظارك.", "تأكيد بريدي"],
  },
  recovery: {
    subject: "Reset your 7erz password · إعادة تعيين كلمة مرور حِرز",
    en: ["Reset your password", "Tap the button to choose a new password. The link works for 10 minutes.", "Set a new password"],
    ar: ["إعادة تعيين كلمة المرور", "اضغط الزر لاختيار كلمة مرور جديدة. يعمل الرابط لمدة 10 دقائق.", "تعيين كلمة مرور جديدة"],
  },
};
const IGNORE = {
  en: "If you didn't ask for this, you can ignore this email.",
  ar: "إذا لم تطلب ذلك، يمكنك تجاهل هذه الرسالة.",
};

function linkEmail(kind: Kind, link: string) {
  const { subject, en, ar } = COPY[kind];
  const text = [en[0], en[1], link, IGNORE.en, "", "—", "", ar[0], ar[1], link, IGNORE.ar].join("\n\n");
  const href = escapeHtml(link);
  const block = (lang: "en" | "ar", [title, body, button]: [string, string, string]) => `
    <div dir="${lang === "ar" ? "rtl" : "ltr"}" lang="${lang}" style="padding:28px 24px;text-align:${lang === "ar" ? "right" : "left"}">
      <h1 style="margin:0 0 12px;font-size:24px;color:#15152a">${escapeHtml(title)}</h1>
      <p style="margin:0 0 24px;font-size:16px;line-height:1.5;color:#4a4f6a">${escapeHtml(body)}</p>
      <a href="${href}" style="display:inline-block;padding:14px 28px;border-radius:25px;background:#6b1d3a;color:#ffffff;font-size:16px;font-weight:600;text-decoration:none">${escapeHtml(button)}</a>
      <p style="margin:24px 0 0;font-size:13px;color:#4a4f6a">${escapeHtml(IGNORE[lang])}</p>
    </div>`;
  const html = `<!doctype html><html><body style="margin:0;background:#f5f1e6;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif">
  <div style="max-width:520px;margin:0 auto;background:#ffffff">${block("en", en)}<hr style="border:none;border-top:1px solid #eceef5;margin:0">${block("ar", ar)}</div>
</body></html>`;
  return { subject, text, html };
}

/**
 * The email sender Convex Auth calls for every auth email (set in auth.ts). Takes the same
 * arguments as Resend's `sendEmail` and passes the email on to it; a sign-up or reset link is
 * recorded first and its email gets our copy.
 */
export const sendAuthEmail = internalMutation({
  args: {
    options: v.any(),
    from: v.string(),
    to: v.array(v.string()),
    subject: v.optional(v.string()),
    html: v.optional(v.string()),
    text: v.optional(v.string()),
  },
  returns: v.string(),
  handler: async (ctx, args): Promise<string> => {
    const found = args.text === undefined ? null : findLink(args.text);
    if (found === null || args.to.length !== 1) {
      return await ctx.runMutation(components.resend.lib.sendEmail, args);
    }
    const expiresAt = Date.now() + TTL_MS[found.kind];
    const id = await ctx.db.insert("authLinks", {
      kind: found.kind,
      codeHash: await sha256Hex(found.code),
      email: normalize(args.to[0]!),
      expiresAt,
    });
    await ctx.scheduler.runAt(expiresAt, internal.authLinks.forget, { id });
    return await ctx.runMutation(components.resend.lib.sendEmail, { ...args, ...linkEmail(found.kind, found.link) });
  },
});

/** Drops a link's row once it has expired. */
export const forget = internalMutation({
  args: { id: v.id("authLinks") },
  handler: async (ctx, { id }) => {
    if (await ctx.db.get(id)) await ctx.db.delete(id);
  },
});

/** Puts the secret on the row `sendAuthEmail` just made for this address, in this transaction. */
async function keepSecret(ctx: MutationCtx, kind: Kind, email: string, browserSecret: string) {
  const rows = await ctx.db
    .query("authLinks")
    .withIndex("by_email", (q) => q.eq("email", normalize(email)))
    .order("desc")
    .take(20);
  const row = rows.find((r) => r.kind === kind && r.browserSecret === undefined);
  if (row) await ctx.db.patch(row._id, { browserSecret });
  else console.error(`No ${kind} link row to keep the secret on; the emailed link won't work in another browser.`);
}

/** The live row for a link's code, with its secret. */
async function findRow(ctx: QueryCtx, kind: Kind, emailCode: string) {
  const codeHash = await sha256Hex(emailCode);
  const row = await ctx.db
    .query("authLinks")
    .withIndex("by_codeHash", (q) => q.eq("codeHash", codeHash))
    .unique();
  if (!row || row.kind !== kind || row.browserSecret === undefined || row.expiresAt <= Date.now()) return null;
  return { ...row, browserSecret: row.browserSecret };
}

const deadLink = { error: "INVALID_CHALLENGE" as const };

//------------------------------------------------------------------------------
// Sign-up
//------------------------------------------------------------------------------

/** Create an account and email its confirmation link (Convex Auth's sign-up, link kept here). */
export const signUp = mutation({
  args: { email: v.string(), password: v.string() },
  handler: async (ctx, args): Promise<{ success: true } | Extract<SignUpResult, { success: false }>> => {
    const res: SignUpResult = await ctx.runMutation(api.auth.signUpWithEmailPassword, args);
    if (!res.success) return res;
    await keepSecret(ctx, "signUp", args.email, res.browserSecret);
    return { success: true };
  },
});

/** Opened from the sign-up email, in any browser: confirm the address and sign the person in. */
export const completeSignUp = mutation({
  args: { emailCode: v.string() },
  handler: async (ctx, { emailCode }): Promise<CompleteSignUpResult> => {
    const row = await findRow(ctx, "signUp", emailCode);
    if (!row) return { status: "error", userError: deadLink };
    const res: CompleteSignUpResult = await ctx.runMutation(api.auth.completeSignUpWithEmailPassword, {
      emailCode,
      browserSecret: row.browserSecret,
    });
    if (res.status === "complete") await ctx.db.delete(row._id);
    return res;
  },
});

//------------------------------------------------------------------------------
// Password recovery
//------------------------------------------------------------------------------

/** Email a password-reset link (Convex Auth's recovery, link kept here). */
export const startPasswordRecovery = mutation({
  args: { email: v.string() },
  handler: async (ctx, args): Promise<{ success: true; sentTo: string } | Extract<StartRecoveryResult, { success: false }>> => {
    const res: StartRecoveryResult = await ctx.runMutation(api.auth.startPasswordRecovery, args);
    if (!res.success) return res;
    await keepSecret(ctx, "recovery", res.sentTo, res.browserSecret);
    return { success: true, sentTo: res.sentTo };
  },
});

/** Whether a reset link still works, before the person types a new password. */
export const checkRecovery = query({
  args: { emailCode: v.string() },
  handler: async (ctx, { emailCode }): Promise<CheckRecoveryResult> => {
    const row = await findRow(ctx, "recovery", emailCode);
    if (!row) return { success: false, userError: deadLink };
    return await ctx.runQuery(api.auth.checkPasswordRecovery, { emailCode, browserSecret: row.browserSecret });
  },
});

/** Set the new password from a reset link, in any browser, and sign the person in. */
export const completeRecovery = mutation({
  args: { emailCode: v.string(), newPassword: v.string() },
  handler: async (ctx, { emailCode, newPassword }): Promise<CompleteRecoveryResult> => {
    const row = await findRow(ctx, "recovery", emailCode);
    if (!row) return { status: "error", userError: deadLink };
    const res: CompleteRecoveryResult = await ctx.runMutation(api.auth.completePasswordRecovery, {
      emailCode,
      browserSecret: row.browserSecret,
      newPassword,
    });
    if (res.status === "complete") await ctx.db.delete(row._id);
    return res;
  },
});
