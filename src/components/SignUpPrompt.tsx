import { motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { SIGN_UP_LOLLIPOPS } from "../../convex/catalog";
import { useLang } from "../i18n";
import { GoogleSignIn } from "./GoogleSignIn";

/**
 * The pop-up a signed-out visitor sees when they try to make something: sign up (Google or email)
 * or log in, then come back to `next`. Render it inside <AnimatePresence> so it animates out.
 */
export function SignUpPrompt({ next, onClose }: { next: string; onClose: () => void }) {
  const { t } = useLang();
  const closeRef = useRef<HTMLButtonElement>(null);
  const back = encodeURIComponent(next);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-40 flex items-start justify-center bg-[rgba(20,20,30,0.45)] px-4 pt-[12vh]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="signup-prompt-title"
        className="flex w-[460px] max-w-full flex-col gap-4 rounded-3xl bg-white p-6"
        initial={{ y: 24, scale: 0.97 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 16, opacity: 0 }}
        transition={{ type: "spring", stiffness: 380, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id="signup-prompt-title" className="m-0 text-xl font-semibold">{t.signUpPromptTitle}</h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#f1f2f8]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-[#fbf3f6] px-4 py-3">
          <img src="/img/lollipop.png" alt="" className="h-12 w-auto" />
          <p className="m-0 text-[15px] leading-snug">{t.signUpPromptBody(SIGN_UP_LOLLIPOPS)}</p>
        </div>
        {/* Google comes back to this page signed in; the pop-up then closes by itself. */}
        <GoogleSignIn />
        <Link
          to={`/login?mode=signup&gate=1&next=${back}`}
          className="flex h-[50px] items-center justify-center rounded-full bg-black px-6 text-[16px] font-semibold text-white"
        >
          {t.signUpEmail}
        </Link>
        <p className="m-0 text-center text-[15px] text-slate">
          {t.haveAccount}{" "}
          <Link to={`/login?next=${back}`} className="font-semibold text-ink underline underline-offset-4">{t.login}</Link>
        </p>
      </motion.div>
    </motion.div>
  );
}
