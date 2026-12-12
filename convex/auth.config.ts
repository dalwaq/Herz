import type { AuthConfig } from "convex/server";
import { convexAuthProvider } from "@convex-dev/auth/server";

// Lets Convex accept the sign-in tokens our auth component issues. Without it every sign-in
// (email or Google) "succeeds" but the browser is never treated as signed in.
export default {
  providers: [convexAuthProvider()],
} satisfies AuthConfig;
