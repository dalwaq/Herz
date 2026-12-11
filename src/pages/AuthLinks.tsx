import { useCompleteChangeEmail, useCompletePasswordRecovery, useCompleteSignUpWithEmailPassword } from "@convex-dev/auth/methods/email-password/react";
import { useConvexAuth } from "convex/react";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import { useLang } from "../i18n";
import { useAuthError } from "../lib/auth";
import { Button, ButtonLink } from "../components/ui";
import { useCelebrate } from "../components/LollipopRain";

// Landing pages for the links Convex Auth emails. Each link carries `?code=` and only works
// in the browser that started the flow, which kept its secret.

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
 * straight to the Create page while lollipops rain down to welcome them (their sign-up gift).
 */
export function VerifyEmail() {
  const { t } = useLang();
  const [params] = useSearchParams();
  const state = useCompleteSignUpWithEmailPassword(api.auth, { emailCode: params.get("code") ?? "" });
  const linkError = useLinkError();
  const { isAuthenticated } = useConvexAuth();
  const celebrate = useCelebrate();
  const navigate = useNavigate();
  const welcomed = useRef(false);
  // Wait for the new session too, so the Create page doesn't send them back to log in.
  useEffect(() => {
    if (state.status !== "complete" || !isAuthenticated || welcomed.current) return;
    welcomed.current = true;
    celebrate();
    navigate("/upload", { replace: true });
  }, [state.status, isAuthenticated, celebrate, navigate]);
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
          <p role="alert" className="m-0 text-wine">{linkError(state.userError.error)}</p>
          <ButtonLink to="/login?mode=signup" variant="secondary">{t.signup}</ButtonLink>
        </>
      )}
    </Shell>
  );
}

/** Opened from the password-reset email: sets a new password and signs the person in. */
export function ResetPassword() {
  const { t } = useLang();
  const [params] = useSearchParams();
  const state = useCompletePasswordRecovery(api.auth, { emailCode: params.get("code") ?? "" });
  const linkError = useLinkError();
  const authError = useAuthError();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (state.status !== "ready") return;
    setError(null);
    const res = await state.completePasswordRecovery({ newPassword: password });
    if (res.status === "error") setError(authError(res.userError.error));
  }

  return (
    <Shell title={t.setNewPassword}>
      {state.status === "loading" && <p role="status" className="m-0 text-slate">{t.loading}</p>}
      {state.status === "ready" && (
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <label htmlFor="new-password" className="font-semibold">{t.newPassword}</label>
          <input id="new-password" type="password" dir="ltr" autoComplete="new-password" required minLength={10} value={password} onChange={(e) => setPassword(e.target.value)} disabled={state.pending} className="h-[50px] rounded-[25px] border border-[#777e6f] bg-moss px-5 text-base" />
          <span className="text-sm text-slate">{t.passwordNote}</span>
          {error && <p role="alert" className="m-0 text-wine">{error}</p>}
          <Button type="submit" disabled={state.pending}>{state.pending ? t.loading : t.savePassword}</Button>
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
          <p role="alert" className="m-0 text-wine">{linkError(state.userError.error)}</p>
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
