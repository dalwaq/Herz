import { setupConvexAuth } from "@convex-dev/auth/server";
import { makeFunctionReference } from "convex/server";
import { setupEmailPassword } from "@convex-dev/auth/methods/email-password/server";
import { setupGoogle } from "@convex-dev/auth/methods/google/server";
import { components, internal } from "./_generated/api";
import { LINK_PAGES, SITE_URL } from "./site";

// Convex provides process.env at runtime; the browser build also reads this file for types.
declare const process: { env: Record<string, string | undefined> };

const auth = setupConvexAuth({ component: components.auth });
export const { signOut, refreshSession, isAuthenticated } = auth;

// Email + password. Sign-up sends a link to confirm the address before the first sign-in;
// a forgotten password is reset through a link too. Emails go out through Resend from a
// domain verified there (RESEND_API_KEY, AUTH_EMAIL_FROM such as "7erz <hello@example.com>").
// They pass through authLinks.sendAuthEmail first, which writes our own copy and lets the
// sign-up and reset links work in whichever browser or app opens them (see authLinks.ts).
export const {
  signUpWithEmailPassword,
  completeSignUpWithEmailPassword,
  signInWithEmailPassword,
  changePassword,
  startPasswordRecovery,
  checkPasswordRecovery,
  completePasswordRecovery,
  startChangeEmail,
  completeChangeEmail,
} = setupEmailPassword(auth, {
  component: components.authEmail,
  passwordComponent: components.authPassword,
  emailSender: {
    kind: "resend",
    // authLinks.sendAuthEmail takes Resend's sendEmail arguments. Referenced by name: a typed
    // `internal` reference would make this file's types depend on authLinks.ts, which uses them.
    sendEmail: makeFunctionReference<"mutation">("authLinks:sendAuthEmail") as unknown as typeof components.resend.lib.sendEmail,
    apiKey: process.env.RESEND_API_KEY ?? "",
    from: process.env.AUTH_EMAIL_FROM ?? "7erz <onboarding@resend.dev>",
  },
  urls: {
    signUp: `${SITE_URL}${LINK_PAGES.signUp}`,
    changeEmail: `${SITE_URL}${LINK_PAGES.changeEmail}`,
    recovery: `${SITE_URL}${LINK_PAGES.recovery}`,
  },
}).attachUserCallbacks({ createUser: internal.users.createEmailPasswordUser });

// "Continue with Google": no password and no confirmation email. The flow returns to the page it
// started on, which must be on one of these sites (the live site answers on several addresses).
export const { startSignInWithGoogle, completeSignInWithGoogle } = setupGoogle(auth, {
  component: components.authGoogle,
  allowedRedirectOrigins: [
    ...new Set([
      new URL(SITE_URL).origin,
      "https://www.7erz.com",
      "https://7erz.com",
      "https://herz.gocortex.app",
      "https://herz.preview.gocortex.app",
      "http://localhost:5173",
    ]),
  ],
}).attachUserCallbacks({ createUser: internal.users.createGoogleUser });
