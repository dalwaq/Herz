// Convex provides process.env at runtime; the browser build also reads this file for types.
declare const process: { env: Record<string, string | undefined> };

/** The website people open the emailed links on (Settings › Environment variables: SITE_URL). */
export const SITE_URL = (process.env.SITE_URL ?? "http://localhost:5173").replace(/\/+$/, "");

/** The pages the emailed links open (see src/pages/AuthLinks.tsx). */
export const LINK_PAGES = {
  signUp: "/verify-email",
  changeEmail: "/confirm-email",
  recovery: "/reset-password",
} as const;
