import { AnimatePresence, motion } from "framer-motion";
import { useConvexAuth } from "convex/react";
import { useSignInWithEmailPassword, useSignUpWithEmailPassword, useStartPasswordRecovery } from "@convex-dev/auth/methods/email-password/react";
import { useOauth, useSignInWithGoogle } from "@convex-dev/auth/methods/google/react";
import { useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import { useLang } from "../i18n";
import { nextPath, useAuthError } from "../lib/auth";
import { BackButton, Button } from "../components/ui";

type Mode = "login" | "signup" | "forgot";
const field = "h-[50px] rounded-[25px] border border-[#777e6f] bg-moss px-5 text-base";

/** Log in or sign up with email and password. A new account confirms its email through a link first. */
export function Login() {
  const { t } = useLang();
  const location = useLocation();
  const [params] = useSearchParams();
  const { isAuthenticated } = useConvexAuth();
  const authError = useAuthError();
  const { signIn, pending: signingIn } = useSignInWithEmailPassword(api.auth);
  const { signUp, pending: signingUp } = useSignUpWithEmailPassword(api.auth);
  const { startPasswordRecovery, pending: sending } = useStartPasswordRecovery(api.auth);

  const [mode, setMode] = useState<Mode>(params.get("mode") === "signup" ? "signup" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  const gated = params.get("gate") === "1";
  const busy = signingIn || signingUp || sending;

  if (isAuthenticated) return <Navigate to={nextPath(location.search)} replace />;

  function switchTo(m: Mode) {
    setMode(m);
    setError(null);
    setSent(null);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (mode === "login") {
      const res = await signIn({ email, password });
      // On success the session is set and the redirect above takes over.
      if (res.status === "error") setError(authError(res.userError.error));
    } else if (mode === "signup") {
      const res = await signUp({ email, password });
      if (res.success) setSent(t.checkInbox(email));
      else setError(authError(res.userError.error));
    } else {
      const res = await startPasswordRecovery({ email });
      if (res.success) setSent(t.resetSent(res.sentTo));
      else setError(authError(res.userError.error));
    }
  }

  const title = mode === "login" ? t.welcomeBack : mode === "signup" ? t.createAccount : t.forgotTitle;
  return (
    <div className="mx-auto max-w-[480px] px-5 pt-6 pb-12">
      <BackButton to="/feed" />
      <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-5">
        <div>
          <h1 className="m-0 text-[28px] font-semibold sm:text-4xl">{title}</h1>
          <p className="mt-2 text-[17px] leading-relaxed text-slate">{mode === "forgot" ? t.forgotSub : gated ? t.signUpFirst : t.loginSub}</p>
        </div>
        {mode === "signup" && !sent && (
          <p className="m-0 rounded-2xl bg-[#fbf3f6] px-4 py-3 text-center text-[16px] font-semibold">{t.signUpGift}</p>
        )}

        {mode !== "forgot" && (
          <div role="tablist" className="flex rounded-full bg-[#eef0eb] p-1">
            {(["login", "signup"] as const).map((m) => (
              <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => switchTo(m)} className={`relative h-11 flex-1 rounded-full text-[15px] ${mode === m ? "font-semibold text-ink" : "text-[#555b4e]"}`}>
                {mode === m && <motion.span layoutId="login-tab" className="absolute inset-0 rounded-full bg-white shadow-[0_1px_4px_rgba(21,21,42,0.12)]" />}
                <span className="relative">{m === "login" ? t.login : t.signup}</span>
              </button>
            ))}
          </div>
        )}

        {mode !== "forgot" && !sent && <GoogleSignIn disabled={busy} />}

        <AnimatePresence mode="wait" initial={false}>
          {sent ? (
            <motion.p key="sent" role="status" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="m-0 rounded-2xl bg-[#eef0eb] px-5 py-4 text-[16px] leading-relaxed">
              {sent}
            </motion.p>
          ) : (
            <motion.div key={mode} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label htmlFor="email" className="font-semibold">{t.email}</label>
                <input id="email" type="email" dir="ltr" autoComplete={mode === "signup" ? "email" : "username"} required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t.emailPh} disabled={busy} className={field} />
              </div>
              {mode !== "forgot" && (
                <div className="flex flex-col gap-2">
                  <label htmlFor="password" className="font-semibold">{t.password}</label>
                  <input id="password" type="password" dir="ltr" autoComplete={mode === "signup" ? "new-password" : "current-password"} required minLength={mode === "signup" ? 10 : undefined} value={password} onChange={(e) => setPassword(e.target.value)} disabled={busy} className={field} />
                  {mode === "signup" && <span className="text-sm text-slate">{t.passwordNote}</span>}
                </div>
              )}
              {error && <p role="alert" className="m-0 text-wine">{error}</p>}
              <Button type="submit" disabled={busy}>
                {busy ? t.loading : mode === "login" ? t.login : mode === "signup" ? t.signup : t.sendReset}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {mode === "login" && !sent && (
          <button type="button" onClick={() => switchTo("forgot")} className="self-center text-[15px] underline underline-offset-4">{t.forgot}</button>
        )}
        {mode === "forgot" && (
          <button type="button" onClick={() => switchTo("login")} className="self-center text-[15px] underline underline-offset-4">{t.backToLogin}</button>
        )}
      </form>
      {sent && mode !== "login" && <PasteLink path={mode === "signup" ? "/verify-email" : "/reset-password"} />}
    </div>
  );
}

/**
 * "Continue with Google": goes to Google and comes back to this page signed in (Convex Auth
 * finishes the flow on return; the redirect at the top of Login then takes over). A new account
 * gets the same welcome and lollipops as an email sign-up, with no confirmation email.
 */
function GoogleSignIn({ disabled }: { disabled: boolean }) {
  const { t } = useLang();
  const { signIn } = useSignInWithGoogle(api.auth);
  const { flowError } = useOauth();
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);

  async function start() {
    setStartError(null);
    setStarting(true);
    const res = await signIn();
    if (res.status === "redirect") return; // The browser is on its way to Google.
    console.error("Google sign-in failed to start:", res.userError);
    setStartError(t.googleStartFailed);
    setStarting(false);
  }

  const error = startError ?? (flowError ? t.googleErrors[flowError.error] ?? t.googleErrors.OTHER_ERROR : null);
  return (
    <div className="flex flex-col gap-4">
      <Button type="button" variant="secondary" onClick={() => void start()} disabled={disabled || starting} className="gap-3">
        <GoogleMark />
        {starting ? t.loading : t.continueGoogle}
      </Button>
      {error && <p role="alert" className="m-0 text-wine">{error}</p>}
      <div className="flex items-center gap-3 text-[15px] text-slate" aria-hidden="true">
        <span className="h-px flex-1 bg-[#d9dcd3]" />
        {t.orEmail}
        <span className="h-px flex-1 bg-[#d9dcd3]" />
      </div>
    </div>
  );
}

/** Google's "G" mark, in its brand colours. */
function GoogleMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

/** The `code` from an emailed link, even when a mail app wrapped the link in its own (encoded) link. */
function codeFromLink(text: string): string | null {
  let s = text.trim();
  for (let i = 0; i < 3; i++) {
    const match = /[?&]code=([^&#\s"']+)/.exec(s);
    if (match?.[1]) return decodeURIComponent(match[1]);
    try {
      const decoded = decodeURIComponent(s);
      if (decoded === s) break;
      s = decoded;
    } catch {
      break;
    }
  }
  return null;
}

/**
 * The emailed link only works in the browser that started sign-up (it holds the other half of
 * the secret). When the mail app opens it somewhere else, paste it here, in this window.
 */
function PasteLink({ path }: { path: string }) {
  const { t } = useLang();
  const navigate = useNavigate();
  const [link, setLink] = useState("");
  const [bad, setBad] = useState(false);

  function submit(e: FormEvent) {
    e.preventDefault();
    const code = codeFromLink(link);
    if (!code) return setBad(true);
    navigate(`${path}?code=${encodeURIComponent(code)}`);
  }

  return (
    <form onSubmit={submit} className="mx-auto flex max-w-[460px] flex-col gap-3 px-5 pb-12">
      <p className="m-0 font-semibold">{t.pasteLinkTitle}</p>
      <p className="m-0 text-[15px] text-slate">{t.pasteLinkHelp}</p>
      <label htmlFor="paste-link" className="sr-only">{t.pasteLinkLabel}</label>
      <input
        id="paste-link"
        dir="ltr"
        value={link}
        onChange={(e) => {
          setLink(e.target.value);
          setBad(false);
        }}
        placeholder={t.pasteLinkLabel}
        className={field}
      />
      {bad && <p role="alert" className="m-0 text-wine">{t.pasteLinkBad}</p>}
      <Button type="submit" variant="secondary" disabled={!link.trim()}>{t.pasteLinkButton}</Button>
    </form>
  );
}
