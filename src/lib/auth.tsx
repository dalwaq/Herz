import { useConvexAuth } from "convex/react";
import { useRef, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useLang } from "../i18n";

/** Where to go after signing in: the `next` path the sign-up gate passed along, if it's ours. */
export function nextPath(search: string): string {
  const next = new URLSearchParams(search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/upload";
}

/** A Convex Auth user error as words, in the current language. */
export function useAuthError() {
  const { t } = useLang();
  return (error: string) => t.authErrors[error] ?? t.error;
}

/** Making anything needs an account: people who aren't signed in go to sign up first, then come back. */
export function RequireAccount({ children }: { children: ReactNode }) {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const { t } = useLang();
  const location = useLocation();
  // The page it guards, fixed at mount: while this page animates out it sees the login page's
  // location, which must not become the `next` of another redirect.
  const guarded = useRef(location.pathname + location.search).current;
  if (isLoading) return <p className="px-5 py-16 text-center text-slate">{t.loading}</p>;
  if (!isAuthenticated) {
    if (location.pathname + location.search !== guarded) return null;
    const next = encodeURIComponent(guarded);
    return <Navigate to={`/login?mode=signup&gate=1&next=${next}`} replace />;
  }
  return <>{children}</>;
}
