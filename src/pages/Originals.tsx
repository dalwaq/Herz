import { AnimatePresence, motion } from "framer-motion";
import { useMutation } from "convex/react";
import { useState, type FormEvent } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import { MAX_QUANTITY, formatKD } from "../../convex/catalog";
import {
  FRAMES,
  FRAME_FINISH,
  ORIGINAL_PRINTS,
  PRINT_ARTISTS,
  PRINT_SIZE_CM,
  findPrint,
  findPrintArtist,
  originalPriceFils,
  type Frame,
  type OriginalPrint,
  type PrintSize,
} from "../../convex/originals";
import { useLang } from "../i18n";
import { errorMessage } from "../lib/errors";
import { guestId } from "../lib/guest";
import { Arrow, BackButton, Button, ButtonLink, Pill } from "../components/ui";

/** The artwork on its white mount, inside the chosen frame (or none). Drawn with CSS only. */
function FramedPrint({ print, alt, frame }: { print: OriginalPrint; alt: string; frame: Frame }) {
  const framed = frame !== "none";
  return (
    <div
      data-frame={frame}
      className="w-full shadow-[0_10px_30px_rgba(21,21,42,0.18)] transition-[padding,background] duration-300"
      style={{ background: framed ? FRAME_FINISH[frame] : "transparent", padding: framed ? "5.5%" : 0 }}
    >
      <div className={`bg-white ${framed ? "p-[8%] shadow-[inset_0_2px_6px_rgba(0,0,0,0.18)]" : ""}`}>
        <img src={print.image} alt={alt} className="block aspect-[1/1.414] w-full object-cover" />
      </div>
    </div>
  );
}

function fromPriceFils(print: OriginalPrint): number {
  return Math.min(...print.sizes.map((s) => originalPriceFils(print, s, "none")));
}

/** All original prints, filterable by artist (?artist=<id>). */
export function Originals() {
  const { t, lang } = useLang();
  const [params, setParams] = useSearchParams();
  const artistId = params.get("artist");
  const artist = artistId ? findPrintArtist(artistId) : undefined;
  const prints = artist ? ORIGINAL_PRINTS.filter((p) => p.artistId === artist.id) : ORIGINAL_PRINTS;

  return (
    <div className="mx-auto max-w-[1200px] px-5 pt-8 pb-14 sm:px-10">
      <h1 className="m-0 text-[32px] leading-tight font-semibold sm:text-[40px]">{t.originals}</h1>
      <p className="mt-2 mb-7 max-w-[640px] text-[17px] leading-relaxed text-slate">{t.originalsSub}</p>

      <div role="group" aria-label={t.originalsAll} className="mb-8 flex flex-wrap gap-2">
        <Pill tone="sage" type="button" on={!artist} onClick={() => setParams({})}>{t.originalsAll}</Pill>
        {PRINT_ARTISTS.map((a) => (
          <Pill tone="sage" key={a.id} type="button" on={artist?.id === a.id} onClick={() => setParams({ artist: a.id })}>{a.name}</Pill>
        ))}
      </div>

      {artist && <p className="mt-0 mb-8 max-w-[640px] text-[17px] leading-relaxed text-slate">{artist.bio[lang]}</p>}

      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-x-6 gap-y-10 p-0">
        {prints.map((p) => {
          const name = findPrintArtist(p.artistId)?.name ?? "";
          return (
            <li key={p.id}>
              <Link to={`/originals/${p.id}`} className="group flex flex-col gap-3">
                <motion.div whileHover={{ y: -3 }} className="rounded-3xl bg-bone p-7">
                  <FramedPrint print={p} frame="none" alt={t.originalAlt(p.title[lang], name)} />
                </motion.div>
                <div className="flex flex-col gap-0.5 px-1">
                  <span className="text-lg font-semibold group-hover:underline">{p.title[lang]}</span>
                  <span className="text-[15px] text-slate">{t.originalsBy(name)}</span>
                  <span className="text-[15px] text-slate">{t.originalFrom} {formatKD(fromPriceFils(p))} {t.kd}</span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** How wide the preview is for each size, so a bigger print looks bigger. */
const PREVIEW_WIDTH: Record<PrintSize, string> = { a4: "62%", a3: "76%", a2: "90%" };

/** One print: size, frame, quantity and the order form. */
export function OriginalDetail() {
  const { id = "" } = useParams();
  const print = findPrint(id);
  return print ? <OriginalOrder key={print.id} print={print} /> : <PrintNotFound />;
}

function PrintNotFound() {
  const { t } = useLang();
  return (
    <div className="flex flex-col items-center gap-5 p-10 text-center">
      <p className="text-lg">{t.originalNotFound}</p>
      <ButtonLink to="/originals" variant="sage">{t.originalsBrowse}</ButtonLink>
    </div>
  );
}

function OriginalOrder({ print }: { print: OriginalPrint }) {
  const { t, lang } = useLang();
  const createOrder = useMutation(api.printOrders.create);
  const artist = findPrintArtist(print.artistId);
  const artistName = artist?.name ?? "";
  const [size, setSize] = useState<PrintSize>(print.sizes[0] ?? "a4");
  const [frame, setFrame] = useState<Frame>("none");
  const [qty, setQty] = useState(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);

  const total = originalPriceFils(print, size, frame) * qty;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      setOrderId(await createOrder({ guestId, printId: print.id, size, frame, quantity: qty, name, phone }));
    } catch (err) {
      setError(errorMessage(err, t.error));
    } finally {
      setBusy(false);
    }
  }

  const step = "flex size-11 items-center justify-center rounded-full border border-sage text-xl text-sage disabled:border-[#b8bccc] disabled:text-[#b8bccc]";
  return (
    <div className="mx-auto max-w-[1200px] px-5 pt-6 pb-12 sm:px-10">
      <BackButton to="/originals" />
      <div className="mt-6 flex flex-wrap items-start gap-10 sm:mt-10 sm:gap-14">
        <div className="flex min-h-[420px] min-w-0 flex-[1_1_420px] items-center justify-center rounded-3xl bg-bone p-8 sm:min-h-[560px]">
          <motion.div animate={{ width: PREVIEW_WIDTH[size] }} transition={{ type: "spring", stiffness: 260, damping: 30 }} className="max-w-[420px]">
            <FramedPrint print={print} frame={frame} alt={t.originalAlt(print.title[lang], artistName)} />
          </motion.div>
        </div>
        <div className="min-w-0 flex-[1_1_380px]">
          <AnimatePresence mode="wait">
            {orderId ? (
              <motion.div key="done" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col gap-4">
                <h2 className="m-0 text-[28px] font-semibold sm:text-4xl">{t.orderTitle}</h2>
                <p className="m-0 text-[17px] leading-relaxed text-slate">{t.orderBody}</p>
                <p className="m-0 text-sm text-slate">{t.orderNo}: <span className="font-mono">{orderId.slice(-8).toUpperCase()}</span> · {formatKD(total)} {t.kd}</p>
                <ButtonLink to="/originals" variant="secondary">{t.originalsBrowse}</ButtonLink>
              </motion.div>
            ) : (
              <motion.form key="form" exit={{ opacity: 0 }} onSubmit={onSubmit} className="flex flex-col gap-6">
                <div className="flex flex-col gap-1">
                  <h1 className="m-0 text-[28px] font-semibold sm:text-4xl">{print.title[lang]}</h1>
                  {artist && (
                    <Link to={`/originals?artist=${artist.id}`} className="text-[17px] text-slate underline-offset-4 hover:underline">{t.originalsBy(artistName)}</Link>
                  )}
                  <p className="m-0 mt-1 text-sm text-slate">{t.openEdition}</p>
                </div>
                <fieldset className="m-0 flex flex-col border-0 p-0">
                  <legend className="mb-2.5 p-0 text-lg font-semibold">{t.printSize}</legend>
                  <div className="flex flex-wrap gap-2">
                    {print.sizes.map((s) => (
                      <Pill tone="sage" key={s} type="button" on={s === size} onClick={() => setSize(s)}>
                        {s.toUpperCase()} <span dir="ltr" className="opacity-70">· {PRINT_SIZE_CM[s]} cm</span>
                      </Pill>
                    ))}
                  </div>
                </fieldset>
                <fieldset className="m-0 flex flex-col border-0 p-0">
                  <legend className="mb-2.5 p-0 text-lg font-semibold">{t.frameLabel}</legend>
                  <div className="flex flex-wrap gap-2">
                    {FRAMES.map((f) => (
                      <Pill tone="sage" key={f} type="button" on={f === frame} onClick={() => setFrame(f)}>
                        <span className="inline-flex items-center gap-2">
                          {f !== "none" && <span aria-hidden="true" className="size-4 rounded-full border border-white/70 ring-1 ring-black/25" style={{ background: FRAME_FINISH[f] }} />}
                          {t.frames[f]}
                        </span>
                      </Pill>
                    ))}
                  </div>
                </fieldset>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-semibold">{t.quantity}</span>
                  <div className="flex items-center gap-4">
                    <button type="button" aria-label={t.fewer} disabled={qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))} className={step}>−</button>
                    <span className="w-8 text-center text-xl font-semibold" aria-live="polite">{qty}</span>
                    <button type="button" aria-label={t.more} disabled={qty >= MAX_QUANTITY} onClick={() => setQty((q) => Math.min(MAX_QUANTITY, q + 1))} className={step}>+</button>
                  </div>
                </div>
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
                  <motion.span key={total} initial={{ scale: 1.15 }} animate={{ scale: 1 }} data-testid="original-total" className="text-2xl font-semibold">{formatKD(total)} {t.kd}</motion.span>
                </div>
                {error && <p role="alert" className="m-0 text-wine">{error}</p>}
                <Button type="submit" variant="sage" disabled={busy}>
                  {busy ? t.placing : t.checkout} {!busy && <Arrow />}
                </Button>
                {artist && (
                  <div className="flex flex-col gap-1.5 border-t border-line pt-5">
                    <h2 className="m-0 text-lg font-semibold">{t.aboutArtist}</h2>
                    <p className="m-0 text-[15px] leading-relaxed text-slate">{artist.bio[lang]}</p>
                  </div>
                )}
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
