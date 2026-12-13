import { motion } from "framer-motion";
import { useAction, useQuery } from "convex/react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import { formatKD } from "../../convex/catalog";
import { useLang } from "../i18n";
import { errorMessage } from "../lib/errors";
import { guestId } from "../lib/guest";
import { useLollipops } from "../components/Lollipops";
import { Arrow, Button, ButtonLink } from "../components/ui";

// Checks while the bank's answer may still be on its way: now, then after 3, 8 and 15 seconds.
const RETRY_MS = [0, 3000, 8000, 15000];

/**
 * Where Upay sends people back after paying (or cancelling). It asks the server to check the
 * payment with Upay; the lollipops or the paid order appear as soon as Upay confirms.
 */
export function Paid() {
  const { t, lang } = useLang();
  const [params] = useSearchParams();
  const paymentId = params.get("payment") ?? "";
  const cancelled = params.get("cancelled") === "1";
  const info = useQuery(api.payments.get, paymentId ? { paymentId, guestId } : "skip");
  const confirm = useAction(api.payments.confirm);
  const payOrder = useAction(api.payments.payOrder);
  const { open } = useLollipops();
  const [outcome, setOutcome] = useState<"checking" | "pending" | "failed">("checking");
  const [round, setRound] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!paymentId) return;
    let stop = false;
    const timers: number[] = [];
    // A cancelled payment is checked once (Upay also sends failed payments here); otherwise keep
    // checking a few times while the answer is still pending.
    const plan = cancelled ? [0] : RETRY_MS;
    setOutcome("checking");
    plan.forEach((ms, i) =>
      timers.push(
        window.setTimeout(async () => {
          if (stop) return;
          const result = await confirm({ paymentId }).catch(() => "pending" as const);
          if (stop || result === "paid") return;
          if (result === "failed") {
            stop = true;
            setOutcome("failed");
          } else if (i === plan.length - 1) {
            setOutcome(cancelled ? "failed" : "pending");
          }
        }, ms),
      ),
    );
    return () => {
      stop = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [paymentId, cancelled, confirm, round]);

  async function tryAgain() {
    if (!info) return;
    if (info.kind === "lollipops" || !info.orderId) return open();
    setBusy(true);
    setError(null);
    try {
      window.location.assign(await payOrder({ guestId, orderId: info.orderId, origin: window.location.origin, language: lang }));
    } catch (err) {
      setError(errorMessage(err, t.error));
      setBusy(false);
    }
  }

  const paid = info?.status === "paid";
  let title: string;
  let body: string;
  if (!paymentId || info === null) {
    title = t.paymentNotFound;
    body = "";
  } else if (paid) {
    title = info.kind === "lollipops" ? t.paidTitle : t.orderPaidTitle;
    body = info.kind === "lollipops" ? t.paidLollipops(info.lollipops) : t.orderBody;
  } else if (outcome === "failed") {
    title = t.payFailedTitle;
    body = t.payFailedBody;
  } else if (outcome === "pending") {
    title = t.payPendingTitle;
    body = t.payPendingBody;
  } else {
    title = t.payChecking;
    body = "";
  }

  return (
    <div className="mx-auto flex max-w-[640px] flex-col items-center gap-5 px-5 pt-12 pb-16 text-center sm:px-10">
      <motion.img
        src="/img/lollipop.png"
        alt=""
        className="h-24 w-auto"
        animate={paid ? { rotate: [0, -10, 10, -5, 0], scale: [1, 1.1, 1] } : { opacity: outcome === "checking" ? [1, 0.5, 1] : 1 }}
        transition={paid ? { duration: 0.9 } : { duration: 1.4, repeat: outcome === "checking" ? Infinity : 0 }}
      />
      <h1 className="m-0 text-[28px] font-semibold sm:text-4xl" aria-live="polite">{title}</h1>
      {body && <p className="m-0 text-[17px] leading-relaxed text-slate">{body}</p>}
      {info && (
        <p className="m-0 text-sm text-slate">
          {info.kind === "print" && info.orderId && <>{t.orderNo}: <span className="font-mono">{info.orderId.slice(-8).toUpperCase()}</span> · </>}
          {formatKD(info.amountFils)} {t.kd}
        </p>
      )}
      {error && <p role="alert" className="m-0 text-wine">{error}</p>}
      <div className="flex flex-wrap justify-center gap-3">
        {info && !paid && outcome === "failed" && (
          <Button disabled={busy} onClick={() => void tryAgain()}>
            {busy ? t.opening : t.tryAgain} {!busy && <Arrow />}
          </Button>
        )}
        {info && !paid && outcome === "pending" && (
          <Button onClick={() => setRound((r) => r + 1)}>{t.checkAgain}</Button>
        )}
        {(paid || !info || outcome !== "checking") && (
          <ButtonLink to={info?.kind === "lollipops" ? "/upload" : "/feed"} variant="secondary">
            {info?.kind === "lollipops" ? t.createTitle : t.feed}
          </ButtonLink>
        )}
      </div>
    </div>
  );
}
