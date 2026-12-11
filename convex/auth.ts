import { setupConvexAuth } from "@convex-dev/auth/server";
import { setupEmailPassword } from "@convex-dev/auth/methods/email-password/server";
import { components, internal } from "./_generated/api";

// Convex provides process.env at runtime; the browser build also reads this file for types.
declare const process: { env: Record<string, string | undefined> };

/** The website people open the emailed links on (Settings › Environment variables: SITE_URL). */
const SITE_URL = (process.env.SITE_URL ?? "http://localhost:5173").replace(/\/+$/, "");

const auth = setupConvexAuth({ component: components.auth });
export const { signOut, refreshSession, isAuthenticated } = auth;

// Email + password. Sign-up sends a link to confirm the address before the first sign-in;
// a forgotten password is reset through a link too. Emails go out through Resend from a
// domain verified there (RESEND_API_KEY, AUTH_EMAIL_FROM such as "HERZ <hello@example.com>").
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
    sendEmail: components.resend.lib.sendEmail,
    apiKey: process.env.RESEND_API_KEY ?? "",
    from: process.env.AUTH_EMAIL_FROM ?? "HERZ <onboarding@resend.dev>",
  },
  urls: {
    signUp: `${SITE_URL}/verify-email`,
    changeEmail: `${SITE_URL}/confirm-email`,
    recovery: `${SITE_URL}/reset-password`,
  },
}).attachUserCallbacks({ createUser: internal.users.createEmailPasswordUser });
