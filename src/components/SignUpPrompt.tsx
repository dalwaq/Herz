import { Link } from "react-router-dom";
import { SIGN_UP_LOLLIPOPS } from "../../convex/catalog";
import { useLang } from "../i18n";
import { GoogleSignIn } from "./GoogleSignIn";
import { Modal } from "./Modal";

/**
 * The pop-up a signed-out visitor sees when they try to make or share something: sign up (Google
 * or email) or log in, then come back to `next`. Render it inside <AnimatePresence>.
 */
export function SignUpPrompt({ next, onClose, title }: { next: string; onClose: () => void; title?: string }) {
  const { t } = useLang();
  const back = encodeURIComponent(next);
  return (
    <Modal title={title ?? t.signUpPromptTitle} onClose={onClose}>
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
    </Modal>
  );
}
