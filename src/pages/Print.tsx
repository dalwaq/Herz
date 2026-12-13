import { AnimatePresence, motion } from "framer-motion";
import { useAction, useMutation, useQuery } from "convex/react";
import { useState, type FormEvent } from "react";
import { useParams } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { MAX_QUANTITY, PAPERS, PRINT_PRICE_FILS, formatKD, type Paper } from "../../convex/catalog";
import { useLang } from "../i18n";
import { errorMessage } from "../lib/errors";
import { guestId } from "../lib/guest";
import { StickerArt } from "../components/StickerArt";
import { Arrow, BackButton, Button, ButtonLink, Pill } from "../components/ui";

export function Print() {
  const { id = "" } = useParams();
  const { t, lang } = useLang();
  const sticker = useQuery(api.stickers.get, { id, guestId });
  const createOrder = useMutation(api.orders.create);
  const payOrder = useAction(api.payments.payOrder);
  const [qty, setQty] = useState(1);
  const [paper, setPaper] = useState<Paper>("sticker");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<Id<"orders"> | null>(null);

  if (sticker === undefined) return <p className="p-10 text-center text-slate">{t.loading}</p>;
  if (sticker === null || !sticker.mine) {
    return (
      <div className="flex flex-col items-center gap-5 p-10 text-center">
        <p className="text-lg">{t.notFound}</p>
        <ButtonLink to="/upload">{t.startOver}</ButtonLink>
      </div>
    );
  }

  const total = PRINT_PRICE_FILS[sticker.product] * qty;

  /** Send them to Upay's page (KNET or card) for this order; Upay brings them back to /paid. */
  async function pay(oid: Id<"orders">) {
    setBusy(true);
    setError(null);
    try {
      window.location.assign(await payOrder({ guestId, orderId: oid, origin: window.location.origin, language: lang }));
    } catch (err) {
      // The order is saved: they can try paying again from the panel below.
      setError(errorMessage(err, t.error));
      setBusy(false);
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    let oid: Id<"orders">;
    try {
      oid = await createOrder({ guestId, stickerId: id as Id<"stickers">, quantity: qty, paper, name, phone });
    } catch (err) {
      setError(errorMessage(err, t.error));
      setBusy(false);
      return;
    }
    setOrderId(oid);
    await pay(oid);
  }

  const step = "flex size-11 items-center justify-center rounded-full border border-ink text-xl disabled:border-[#b8bccc] disabled:text-[#b8bccc]";
  return (
    <div className="mx-auto max-w-[1200px] px-5 pt-6 pb-12 sm:px-10">
      <BackButton to={`/sticker/${id}`} />
      <div className="mt-6 flex flex-wrap items-start gap-10 sm:mt-10 sm:gap-14">
        <div className={`flex min-w-0 flex-[1_1_420px] justify-center rounded-3xl p-8 ${sticker.product === "sticker" ? "" : "bg-moss"}`}>
          <StickerArt product={sticker.product} vibe={sticker.vibe} text={sticker.text} captioned={sticker.captioned} src={sticker.url} alt={sticker.text || t.occasions[sticker.occasion]} scale={1.1} story={sticker.story} measure={sticker.measure} layout={sticker.layout} />
        </div>
        <div className="min-w-0 flex-[1_1_380px]">
          <AnimatePresence mode="wait">
            {orderId ? (
              // The order is saved; this shows while the payment page opens, or if it couldn't.
              <motion.div key="done" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col gap-4">
                <h1 className="m-0 text-[28px] font-semibold sm:text-4xl">{t.orderTitle}</h1>
                <p className="m-0 text-[17px] leading-relaxed text-slate">{busy ? t.opening : t.orderUnpaid}</p>
                <p className="m-0 text-sm text-slate">{t.orderNo}: <span className="font-mono">{orderId.slice(-8).toUpperCase()}</span> · {formatKD(total)} {t.kd}</p>
                {error && <p role="alert" className="m-0 text-wine">{error}</p>}
                <Button disabled={busy} onClick={() => void pay(orderId)}>
                  {busy ? t.opening : t.payNow} {!busy && <Arrow />}
                </Button>
                <p className="m-0 text-center text-xs text-[#5a6080]">{t.payNote} {t.payRedirect}</p>
              </motion.div>
            ) : (
              <motion.form key="form" exit={{ opacity: 0 }} onSubmit={onSubmit} className="flex flex-col gap-6">
                <h1 className="m-0 text-[28px] font-semibold sm:text-4xl">{t.printTitle}</h1>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-semibold">{t.quantity}</span>
                  <div className="flex items-center gap-4">
                    <button type="button" aria-label={t.fewer} disabled={qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))} className={step}>−</button>
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span key={qty} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 8, opacity: 0 }} className="w-8 text-center text-xl font-semibold" aria-live="polite">
                        {qty}
                      </motion.span>
                    </AnimatePresence>
                    <button type="button" aria-label={t.more} disabled={qty >= MAX_QUANTITY} onClick={() => setQty((q) => Math.min(MAX_QUANTITY, q + 1))} className={step}>+</button>
                  </div>
                </div>
                <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
                  <legend className="mb-2.5 p-0 text-lg font-semibold">{t.paperType}</legend>
                  <div className="flex flex-wrap gap-2">
                    {PAPERS.map((p) => (
                      <Pill key={p} type="button" on={p === paper} onClick={() => setPaper(p)}>{t.papers[p]}</Pill>
                    ))}
                  </div>
                </fieldset>
                <div className="flex flex-col gap-2">
                  <label htmlFor="nm" className="text-lg font-semibold">{t.name}</label>
                  <input id="nm" required value={name} onChange={(e) => setName(e.target.value)} placeholder={t.namePh} autoComplete="name" className="h-[50px] rounded-[25px] border border-[#777e6f] bg-moss px-5" />
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="ph" className="text-lg font-semibold">{t.phone}</label>
                  <div dir="ltr" className="flex h-[50px] overflow-hidden rounded-[25px] border border-[#777e6f] bg-moss">
                    <span className="flex items-center border-e border-[#777e6f] px-4 font-medium">+965</span>
                    <input id="ph" required inputMode="tel" autoComplete="tel-national" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="5000 0000" className="min-w-0 flex-1 bg-transparent px-4 outline-none" />
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-line pt-5">
                  <span className="text-lg font-semibold">{t.total}</span>
                  <motion.span key={total} initial={{ scale: 1.15 }} animate={{ scale: 1 }} className="text-2xl font-semibold">{formatKD(total)} {t.kd}</motion.span>
                </div>
                {error && <p role="alert" className="m-0 text-wine">{error}</p>}
                <Button type="submit" disabled={busy}>
                  {busy ? t.placing : t.checkout} {!busy && <Arrow />}
                </Button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
