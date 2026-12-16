import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import { SIGN_UP_LOLLIPOPS } from "../../convex/catalog";
import { useLang } from "../i18n";

// The welcome party for a new account: lollipops rain down the screen over the Create page,
// with a card saying the sign-up gift is in the wallet. Shown once per account, the first time
// it is signed in (from the confirm link, or a later log-in if the link opened elsewhere).

// One falling lollipop for each lollipop in the sign-up gift.
const DROPS = SIGN_UP_LOLLIPOPS;
const SHOW_MS = 5200;

// Kept across hot reloads, like LangContext in i18n.tsx.
const CelebrateContext: React.Context<() => void> =
  (import.meta.hot?.data.CelebrateContext as React.Context<() => void> | undefined) ?? createContext<() => void>(() => {});
if (import.meta.hot) import.meta.hot.data.CelebrateContext = CelebrateContext;

/** Start the lollipop rain. */
export function useCelebrate() {
  return useContext(CelebrateContext);
}

export function CelebrationProvider({ children }: { children: ReactNode }) {
  // Each celebration gets its own key, so the rain restarts from the top.
  const [run, setRun] = useState(0);
  const celebrate = useCallback(() => setRun((n) => n + 1), []);
  useEffect(() => {
    if (run === 0) return;
    const timer = window.setTimeout(() => setRun(0), SHOW_MS);
    return () => window.clearTimeout(timer);
  }, [run]);
  return (
    <CelebrateContext.Provider value={celebrate}>
      {children}
      <WelcomeWatcher onWelcome={celebrate} />
      <AnimatePresence>{run > 0 && <Rain key={run} />}</AnimatePresence>
    </CelebrateContext.Provider>
  );
}

/** Watches for a new account's first sign-in: rain, then straight to the Create page, once. */
function WelcomeWatcher({ onWelcome }: { onWelcome: () => void }) {
  const { isAuthenticated } = useConvexAuth();
  const me = useQuery(api.users.me, isAuthenticated ? {} : "skip");
  const finishWelcome = useMutation(api.users.finishWelcome);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const shownFor = useRef<string | null>(null);
  useEffect(() => {
    if (!me?.welcome || shownFor.current === me._id) return;
    shownFor.current = me._id;
    onWelcome();
    // Already on Create or one of its templates (where sign-up brought them back): stay there.
    if (!pathname.startsWith("/upload")) navigate("/upload", { replace: true });
    void finishWelcome({});
  }, [me, onWelcome, finishWelcome, navigate, pathname]);
  return null;
}

type Drop = { left: number; size: number; delay: number; duration: number; spin: number; sway: number };

function makeDrops(): Drop[] {
  return Array.from({ length: DROPS }, (_, i) => ({
    left: ((i + 0.15 + Math.random() * 0.7) / DROPS) * 96,
    size: 40 + Math.random() * 30,
    delay: Math.random() * 1.6,
    duration: 2.4 + Math.random() * 1.8,
    spin: (Math.random() < 0.5 ? -1 : 1) * (180 + Math.random() * 360),
    sway: (Math.random() - 0.5) * 80,
  }));
}

function Rain() {
  const { t } = useLang();
  const reduce = useReducedMotion();
  const drops = useMemo(makeDrops, []);
  return (
    <motion.div
      className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.4 } }}
    >
      {/* People who ask for less motion get the welcome card without the falling lollipops. */}
      {!reduce &&
        drops.map((d, i) => (
          <motion.img
            key={i}
            src="/img/lollipop.png"
            alt=""
            aria-hidden="true"
            className="absolute top-0 h-auto"
            style={{ left: `${d.left}%`, width: d.size }}
            initial={{ y: "-15vh", x: 0, rotate: 0 }}
            animate={{ y: "110vh", x: d.sway, rotate: d.spin }}
            transition={{ duration: d.duration, delay: d.delay, ease: "easeIn" }}
          />
        ))}
      <div className="absolute inset-0 flex items-center justify-center px-6">
        <motion.div
          role="status"
          aria-live="polite"
          className="rounded-3xl bg-white px-7 py-6 text-center shadow-[0_12px_40px_rgba(0,0,0,0.18)]"
          initial={{ opacity: 0, scale: 0.85, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 22, delay: 0.2 }}
        >
          <img src="/img/lollipop.png" alt="" className="mx-auto h-14 w-auto" />
          <p className="m-0 mt-3 text-[22px] font-semibold">{t.welcomeTitle}</p>
          <p className="m-0 mt-1 text-[16px] text-slate">{t.welcomeGift(SIGN_UP_LOLLIPOPS)}</p>
        </motion.div>
      </div>
    </motion.div>
  );
}
