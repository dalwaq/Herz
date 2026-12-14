import { useCompleteChangeEmail } from "@convex-dev/auth/methods/email-password/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import { useLang } from "../i18n";
import { useAuthError } from "../lib/auth";
import { Button, ButtonLink } from "../components/ui";

// Landing pages for the links Convex Auth emails. Each link carries `?code=`. Sign-up and
// password-reset links work in any browser or app: the server keeps the other half of the
// secret (convex/authLinks.ts). A change-of-email link still only works in the browser that
// asked for it.

type LinkState = { status: "loading" } | { status: "complete" } | { status: "error"; error: string };
// The link errors that mean "this link can't be used any more", rather than a bad new password.
const LINK_ERRORS = new Set(["INVALID_CHALLENGE", "INCORRECT_CODE"]);

function Shell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-[480px] flex-col gap-5 px-5 pt-12 pb-12">
      <h1 className="m-0 text-[28px] font-semibold sm:text-4xl">{title}</h1>
      {children}
    </div>
  );
}

function useLinkError() {
  const { t } = useLang();
  const authError = useAuthError();
  return (error: string) => (error === "MISSING_SECRET" ? t.otherBrowser : t.authErrors[error] ? authError(error) : t.badLink);
}

/**
 * Opened from the sign-up email: confirms the address and signs the person in, then goes
 * straight to the Create page, where lollipops rain down to welcome them (their sign-up gift).
 */
export function VerifyEmail() {
  const { t } = useLang();
  const [params] = useSearchParams();
  const emailCode = params.get("code") ?? "";
  const completeSignUp = useMutation(api.authLinks.completeSignUp);
  const { setSession } = useAuthActions();
  const linkError = useLinkError();
  const { isLoading, isAuthenticated } = useConvexAuth();
  const navigate = useNavigate();
  const welcomed = useRef(false);
  const [state, setState] = useState<LinkState>(emailCode ? { status: "loading" } : { status: "error", error: "INVALID_CHALLENGE" });
  // Confirm once, as soon as the auth client has loaded (opening the link is the confirmation).
  const started = useRef(false);
  useEffect(() => {
    if (isLoading || started.current || !emailCode) return;
    started.current = true;
    void (async () => {
      try {
        const res = await completeSignUp({ emailCode });
        if (res.status !== "complete") return setState({ status: "error", error: res.userError.error });
        await setSession(res.tokens);
        setState({ status: "complete" });
      } catch (err) {
        console.error(err);
        setState({ status: "error", error: "OTHER_ERROR" });
      }
    })();
  }, [isLoading, emailCode, completeSignUp, setSession]);
  // Wait for the new session too, so the Create page doesn't send them back to log in.
  useEffect(() => {
    if (state.status !== "complete" || !isAuthenticated || welcomed.current) return;
    welcomed.current = true;
    // The lollipop rain starts on its own for a new account's first sign-in (WelcomeWatcher).
    navigate("/upload", { replace: true });
  }, [state.status, isAuthenticated, navigate]);
  return (
    <Shell title={t.confirmEmailTitle}>
      {state.status === "loading" && <p role="status" className="m-0 text-slate">{t.confirming}</p>}
      {state.status === "complete" && (
        <>
          <p role="status" className="m-0 text-[17px]">{t.confirmed}</p>
          <ButtonLink to="/upload">{t.startMaking}</ButtonLink>
        </>
      )}
      {state.status === "error" && (
        <>
          <p role="alert" className="m-0 text-wine">{linkError(state.error)}</p>
          <ButtonLink to="/login?mode=signup" variant="secondary">{t.signup}</ButtonLink>
        </>
      )}
    </Shell>
  );
}

/** Opened from the password-reset email, in any browser: sets a new password and signs the person in. */
export function ResetPassword() {
  const { t } = useLang();
  const [params] = useSearchParams();
  const emailCode = params.get("code") ?? "";
  const check = useQuery(api.authLinks.checkRecovery, emailCode ? { emailCode } : "skip");
  const completeRecovery = useMutation(api.authLinks.completeRecovery);
  const { setSession } = useAuthActions();
  const linkError = useLinkError();
  const authError = useAuthError();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  // Once the reset is done (or the link turns out dead), that wins over the live check,
  // which reports a used link as dead.
  const [outcome, setOutcome] = useState<LinkState | null>(null);
  const state: LinkState | { status: "ready" } =
    outcome ??
    (!emailCode
      ? { status: "error", error: "INVALID_CHALLENGE" }
      : check === undefined
        ? { status: "loading" }
        : check.success
          ? { status: "ready" }
          : { status: "error", error: check.userError.error });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (state.status !== "ready") return;
    setError(null);
    setPending(true);
    try {
      const res = await completeRecovery({ emailCode, newPassword: password });
      if (res.status === "complete") {
        await setSession(res.tokens);
        setOutcome({ status: "complete" });
      } else if (LINK_ERRORS.has(res.userError.error)) {
        setOutcome({ status: "error", error: res.userError.error });
      } else {
        setError(authError(res.userError.error));
      }
    } catch (err) {
      console.error(err);
      setError(t.error);
    } finally {
      setPending(false);
    }
  }

  return (
    <Shell title={t.setNewPassword}>
      {state.status === "loading" && <p role="status" className="m-0 text-slate">{t.loading}</p>}
      {state.status === "ready" && (
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <label htmlFor="new-password" className="font-semibold">{t.newPassword}</label>
          <input id="new-password" type="password" dir="ltr" autoComplete="new-password" required minLength={10} value={password} onChange={(e) => setPassword(e.target.value)} disabled={pending} className="h-[50px] rounded-[25px] border border-[#777e6f] bg-moss px-5 text-base" />
          <span className="text-sm text-slate">{t.passwordNote}</span>
          {error && <p role="alert" className="m-0 text-wine">{error}</p>}
          <Button type="submit" disabled={pending}>{pending ? t.loading : t.savePassword}</Button>
        </form>
      )}
      {state.status === "complete" && (
        <>
          <p role="status" className="m-0 text-[17px]">{t.passwordSaved}</p>
          <ButtonLink to="/upload">{t.startMaking}</ButtonLink>
        </>
      )}
      {state.status === "error" && (
        <>
          <p role="alert" className="m-0 text-wine">{linkError(state.error)}</p>
          <ButtonLink to="/login" variant="secondary">{t.backToLogin}</ButtonLink>
        </>
      )}
    </Shell>
  );
}

/** Opened from the change-of-email message: confirms the new address. */
export function ConfirmEmail() {
  const { t } = useLang();
  const [params] = useSearchParams();
  const state = useCompleteChangeEmail(api.auth, { emailCode: params.get("code") ?? "" });
  const linkError = useLinkError();
  return (
    <Shell title={t.email}>
      {state.status === "loading" && <p role="status" className="m-0 text-slate">{t.confirming}</p>}
      {state.status === "complete" && <p role="status" className="m-0 text-[17px]">{t.emailChanged}</p>}
      {state.status === "error" && <p role="alert" className="m-0 text-wine">{linkError(state.userError.error)}</p>}
    </Shell>
  );
}
