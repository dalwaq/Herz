import { defineApp } from "convex/server";
import { v } from "convex/values";
import auth from "@convex-dev/auth/convex.config.js";
import authEmail from "@convex-dev/auth/components/email/convex.config.js";
import authPassword from "@convex-dev/auth/components/password/convex.config.js";
import authGoogle from "@convex-dev/auth/components/google/convex.config.js";
import resend from "@convex-dev/resend/convex.config.js";

// Sign-in (Convex Auth): the core sessions component, plus email + password accounts whose
// address is confirmed by a link sent through Resend, plus "Continue with Google". See auth.ts.
const app = defineApp({
  env: {
    // The Google OAuth client (Google Cloud Console › Credentials). Its authorised redirect URI
    // is <this deployment's convex.site URL>/oauth/google/callback. Both must be set on a
    // deployment before code with Google sign-in is pushed to it.
    AUTH_GOOGLE_CLIENT_ID: v.string(),
    AUTH_GOOGLE_CLIENT_SECRET: v.string(),
  },
});
app.use(auth);
app.use(authEmail);
app.use(authPassword);
app.use(authGoogle, {
  httpPrefix: "/oauth/google",
  env: {
    CLIENT_ID: app.env.AUTH_GOOGLE_CLIENT_ID,
    CLIENT_SECRET: app.env.AUTH_GOOGLE_CLIENT_SECRET,
  },
});
app.use(resend);

export default app;
