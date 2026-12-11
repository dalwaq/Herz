import { AnimatePresence, motion } from "framer-motion";
import { useConvexAuth } from "convex/react";
import { useSignInWithEmailPassword, useSignUpWithEmailPassword, useStartPasswordRecovery } from "@convex-dev/auth/methods/email-password/react";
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
