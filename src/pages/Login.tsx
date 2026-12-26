import { AnimatePresence, motion } from "framer-motion";
import { useConvexAuth, useMutation } from "convex/react";
import { useSignInWithEmailPassword } from "@convex-dev/auth/methods/email-password/react";
import { useState, type FormEvent } from "react";
import { Navigate, useLocation, useSearchParams } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import { useLang } from "../i18n";
import { nextPath, useAuthError } from "../lib/auth";
import { suggestEmail } from "../lib/emailTypo";
import { BackButton, Button } from "../components/ui";
import { GoogleSignIn } from "../components/GoogleSignIn";

type Mode = "login" | "signup" | "forgot";
const field = "h-[50px] rounded-[25px] border border-[#777e6f] bg-moss px-5 text-base";

/**
 * Log in or sign up with email and password. A new account confirms its email through a link
 * first; the link (and a password-reset link) works in any browser or app (convex/authLinks.ts).
 */
export function Login() {
  const { t } = useLang();
  const location = useLocation();
  const [params] = useSearchParams();
  const { isAuthenticated } = useConvexAuth();
  const authError = useAuthError();
  const { signIn, pending: signingIn } = useSignInWithEmailPassword(api.auth);
  const signUp = useMutation(api.authLinks.signUp);
  const startPasswordRecovery = useMutation(api.authLinks.startPasswordRecovery);
  const [sending, setSending] = useState(false);

  const [mode, setMode] = useState<Mode>(params.get("mode") === "signup" ? "signup" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  const gated = params.get("gate") === "1";
  const busy = signingIn || sending;
  const suggestion = suggestEmail(email);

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
      return;
    }
    setSending(true);
    try {
      if (mode === "signup") {
        const res = await signUp({ email, password });
        if (res.success) setSent(t.checkInbox(email));
        else setError(authError(res.userError.error));
      } else {
        const res = await startPasswordRecovery({ email });
        if (res.success) setSent(t.resetSent(res.sentTo));
        else setError(authError(res.userError.error));
      }
    } catch (err) {
      console.error(err);
      setError(t.error);
    } finally {
      setSending(false);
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
                <input id="email" type="email" dir="ltr" autoComplete={mode === "signup" ? "email" : "username"} required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t.emailPh} disabled={busy} aria-describedby={suggestion ? "email-suggestion" : undefined} className={field} />
                {suggestion && (
                  <p id="email-suggestion" role="status" className="m-0 px-2 text-[15px] text-slate">
                    {t.didYouMean}{" "}
                    <button type="button" dir="ltr" onClick={() => setEmail(suggestion)} disabled={busy} className="font-semibold text-ink underline underline-offset-4">
                      {suggestion}
                    </button>
                    {t.didYouMeanEnd}
                  </p>
                )}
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
    </div>
  );
}
