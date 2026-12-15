import { AnimatePresence, motion } from "framer-motion";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { Link } from "react-router-dom";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { api } from "../../convex/_generated/api";
import { LOLLIPOP_PACKS, formatKD, unlockCost } from "../../convex/catalog";
import { useLang } from "../i18n";
import { guestId } from "../lib/guest";
import { errorMessage } from "../lib/errors";
import { useToast } from "./Toast";

type Ctx = { open: () => void; balance: number | undefined; unlocked: readonly string[] };
// Kept across hot reloads (as in i18n.tsx): a reload of this file must not swap in a new context
// while the app is still wrapped in the old provider ("useLollipops must be used inside...").
const SheetContext: React.Context<Ctx | null> =
  (import.meta.hot?.data.SheetContext as React.Context<Ctx | null> | undefined) ?? createContext<Ctx | null>(null);
if (import.meta.hot) import.meta.hot.data.SheetContext = SheetContext;

export function useLollipops(): Ctx {
  const ctx = useContext(SheetContext);
  if (!ctx) throw new Error("useLollipops must be used inside LollipopProvider");
  return ctx;
}

export function LollipopProvider({ children }: { children: ReactNode }) {
  const wallet = useQuery(api.wallet.get, { guestId });
  const { isAuthenticated } = useConvexAuth();
  const claim = useMutation(api.wallet.claimGuestWallet);
  const claimDaily = useMutation(api.wallet.claimDaily);
  const toast = useToast();
  const { t } = useLang();
  const tRef = useRef(t);
  tRef.current = t;
  // Lollipops bought before signing in move into the account, and the day's lollipop is added
  // (the server gives it at most once a day, so repeat calls add nothing).
  useEffect(() => {
    if (!isAuthenticated) return;
    void claim({ guestId }).catch(() => {});
    void claimDaily({})
      .then((n) => n > 0 && toast(tRef.current.dailyGift(n)))
      .catch(() => {});
  }, [isAuthenticated, claim, claimDaily, toast]);
  const [isOpen, setOpen] = useState(false);
  const open = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);
  const value = useMemo(
    () => ({ open, balance: wallet?.balance, unlocked: wallet?.unlocked ?? [] }),
    [open, wallet],
  );
  return (
    <SheetContext.Provider value={value}>
      {children}
      <AnimatePresence>{isOpen && <Sheet balance={wallet?.balance ?? 0} onClose={close} />}</AnimatePresence>
    </SheetContext.Provider>
  );
}

function Sheet({ balance, onClose }: { balance: number; onClose: () => void }) {
  const { t } = useLang();
  const { isAuthenticated } = useConvexAuth();
  const toast = useToast();
  const buy = useMutation(api.wallet.buyPack);
  const [busy, setBusy] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function onBuy(n: number) {
    setBusy(n);
    try {
      await buy({ guestId, lollipops: n });
      toast(t.added(n));
      onClose();
    } catch (err) {
      toast(errorMessage(err, t.error));
    } finally {
      setBusy(null);
    }
  }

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
        aria-label={t.getLollipops}
        className="flex w-[460px] max-w-full flex-col gap-3 rounded-3xl bg-white p-6"
        initial={{ y: 24, scale: 0.97 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 16, opacity: 0 }}
        transition={{ type: "spring", stiffness: 380, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">{t.getLollipops}</h2>
          <button
            ref={closeRef}
            onClick={onClose}
            aria-label={t.close}
            className="flex size-11 items-center justify-center rounded-full bg-[#f1f2f8]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <div className="flex items-center gap-3">
          <img src="/img/lollipop.png" alt="" className="h-16 w-auto" />
          <div className="flex flex-col gap-1">
            <p className="text-sm leading-normal text-slate">{t.sheetBody}</p>
            <p className="text-sm leading-normal text-slate">{t.rule2} <LollipopCost n={unlockCost("pc-a6")} className="align-middle font-semibold text-ink" /></p>
            <p className="text-sm leading-normal text-slate">{t.rule3} <LollipopCost n={unlockCost("invite")} className="align-middle font-semibold text-ink" /></p>
            <p className="text-sm leading-normal text-slate">{t.rule4} <LollipopCost n={unlockCost("wrap-a2")} className="align-middle font-semibold text-ink" /></p>
            <p className="text-sm font-semibold">{t.youHave(balance)}</p>
          </div>
        </div>
        {!isAuthenticated && (
          <Link to="/login?mode=signup" onClick={onClose} className="rounded-2xl bg-[#fbf3f6] px-3.5 py-3 text-center text-[15px] font-semibold underline-offset-4 hover:underline">
            {t.signUpGift}
          </Link>
        )}
        {LOLLIPOP_PACKS.map((p) => (
          <div key={p.lollipops} className="flex items-center gap-3 rounded-2xl border border-[#e3e5ee] px-3.5 py-3">
            <img src="/img/lollipop.png" alt="" className="h-10 w-auto" />
            <div className="flex grow flex-col gap-0.5">
              <span className="font-semibold">{p.lollipops} {t.lollipops}</span>
              {"popular" in p && p.popular && <span className="text-xs font-semibold text-wine">{t.popular}</span>}
            </div>
            <span className="text-[15px] font-medium whitespace-nowrap">{formatKD(p.priceFils)} {t.kd}</span>
            <button
              onClick={() => onBuy(p.lollipops)}
              disabled={busy !== null}
              className="h-10 rounded-full bg-black px-[18px] text-[15px] font-semibold text-white disabled:opacity-50"
            >
              {t.buy}
            </button>
          </div>
        ))}
        <p className="text-center text-xs text-[#5a6080]">{t.payNote} {t.previewPay}</p>
      </motion.div>
    </motion.div>
  );
}

/** A template's price: the number with the lollipop picture in place of the word. */
export function LollipopCost({ n, className = "" }: { n: number; className?: string }) {
  const { t } = useLang();
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap ${className}`}>
      {n}
      <img src="/img/lollipop.png" alt={t.lollipops} className="h-[1.4em] w-auto" />
    </span>
  );
}

/** The balance pill in the header. */
export function BalanceButton() {
  const { t } = useLang();
  const { open, balance } = useLollipops();
  return (
    <motion.button
      onClick={open}
      aria-label={`${t.yourLollipops}: ${balance ?? 0}`}
      whileTap={{ scale: 0.94 }}
      className="flex h-10 items-center gap-1.5 rounded-full border border-[#e3d6dc] bg-[#fbf3f6] ps-2 pe-3 text-[15px] font-semibold"
    >
      <img src="/img/lollipop.png" alt="" className="h-[26px] w-auto" />
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={balance ?? "-"} initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 10, opacity: 0 }}>
          {balance ?? "·"}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
