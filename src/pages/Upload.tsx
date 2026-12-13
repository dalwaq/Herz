import { AnimatePresence, motion } from "framer-motion";
import { useConvexAuth } from "convex/react";
import { useRef, useState, type DragEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { MAX_INFO, OFFERED, isFree, unlockCost, type Product } from "../../convex/catalog";
import { useLang } from "../i18n";
import { isAcceptedPhoto, useDraft } from "../lib/draft";
import { StickerArt } from "../components/StickerArt";
import { useLollipops } from "../components/Lollipops";
import { Arrow, BackButton, Button } from "../components/ui";

/** The templates offered at the top of Create, each shown with an example. */
const MAKE = [
  {
    key: "sticker",
    product: "sticker",
    art: (
      // Round stickers are a fixed size, so the example is scaled down to fit the smaller phone cards.
      <div className="scale-[.62] sm:scale-100">
        <StickerArt circle product="sticker" src="/img/sticker-1.webp" alt="" />
      </div>
    ),
  },
  {
    key: "postcard",
    product: "pc-a6",
    art: (
      <img
        src="/img/postcards/cairo-design-week.webp"
        alt=""
        loading="lazy"
        className="h-full w-auto rounded-[3px] border-4 border-white object-contain shadow-[0_0_0_1px_#c9cdc2,0_10px_30px_rgba(21,21,42,.12)]"
      />
    ),
  },
  {
    key: "story",
    product: "pc-story",
    art: (
      // A photo of the printed Un-Birthday Present card, cut out along its punched edge (transparent around it).
      <img
        src="/img/postcards/un-birthday-present.webp"
        alt=""
        loading="lazy"
        className="max-h-full w-full object-contain drop-shadow-[0_10px_18px_rgba(21,21,42,.14)]"
      />
    ),
  },
  {
    key: "invite",
    product: "invite",
    art: (
      <img
        src="/img/invitations/ramez-wedding.webp"
        alt=""
        loading="lazy"
        className="max-h-full w-full rounded-[3px] border-4 border-white object-contain shadow-[0_0_0_1px_#c9cdc2,0_10px_30px_rgba(21,21,42,.12)]"
      />
    ),
  },
] as const satisfies readonly { key: string; product: Product; art: React.ReactNode }[];

export function Upload() {
  const { t } = useLang();
  const navigate = useNavigate();
  // The template picked at the top (?make=pc-story) carries on to Create, which defaults to a sticker.
  const [params, setParams] = useSearchParams();
  const make = params.get("make");
  const { isAuthenticated } = useConvexAuth();
  const { balance, unlocked, open } = useLollipops();
  // A signed-in person can't pick a template that costs more lollipops than they have (unless it's
  // already unlocked). Signed-out visitors can pick any: a new account starts with enough for all.
  const canAfford = (p: Product) =>
    !isAuthenticated || balance === undefined || isFree(p) || unlocked.includes(p) || balance >= unlockCost(p);
  const wanted: Product = OFFERED.find((p) => p === make) ?? "sticker";
  const picked: Product = canAfford(wanted) ? wanted : "sticker";
  const { draft, setFile, note, setNote } = useDraft();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  function pick(f: File | undefined) {
    if (!f) return;
    if (!isAcceptedPhoto(f)) {
      setError(t.badFile);
      return;
    }
    setError(null);
    setFile(f);
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setOver(false);
    pick(e.dataTransfer.files[0]);
  }

  return (
    <div className="mx-auto flex max-w-[860px] flex-col gap-6 px-5 pt-6 pb-12 sm:px-10">
      <BackButton to="/feed" />
      <div>
        <h1 className="m-0 text-[28px] font-semibold sm:text-4xl">{t.createTitle}</h1>
        <p className="mt-2 text-[17px] leading-relaxed text-slate">{t.createSub}</p>
      </div>
      <div role="radiogroup" aria-label={t.whatMaking} className="grid grid-cols-2 gap-3 sm:gap-5">
        {MAKE.map((m, i) => {
          // The Postcard card covers both sizes (A6 and 13 × 18); Create offers the other one in its picker.
          const on = m.product === picked || (m.key === "postcard" && picked === "pc-5x7");
          // The Postcard card picks the 13 × 18 size instead when only that one is unlocked.
          const target: Product = m.key === "postcard" && !canAfford(m.product) && canAfford("pc-5x7") ? "pc-5x7" : m.product;
          // Greyed out when it costs more lollipops than they have; tapping it opens the lollipop pop-up.
          const off = !canAfford(target);
          return (
            <motion.button
              key={m.key}
              type="button"
              role="radio"
              aria-checked={on}
              aria-disabled={off || undefined}
              onClick={() => (off ? open() : setParams({ make: target }, { replace: true }))}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              whileHover={off ? undefined : { y: -4 }}
              className={`flex h-full flex-col gap-2 rounded-[20px] border p-3 text-start sm:gap-3 sm:p-5 ${on ? "border-ink shadow-[0_0_0_1px_#111]" : "border-field"}`}
            >
              <div aria-hidden="true" className={`flex h-[150px] w-full items-center justify-center rounded-2xl transition-[filter,opacity] sm:h-[236px] ${m.product === "sticker" ? "" : "overflow-hidden bg-moss p-3"} ${off ? "opacity-45 grayscale" : ""}`}>{m.art}</div>
              {/* No prices here: lollipop costs only show in the lollipop pop-up and in Create. */}
              <b className={`text-[17px] sm:text-[19px] ${off ? "text-slate" : ""}`}>{t.makeCards[m.key].name}</b>
              <span className={`text-[14px] leading-snug text-slate sm:text-[15px] ${off ? "opacity-70" : ""}`}>{t.makeCards[m.key].desc}</span>
              {off && (
                <span className="mt-auto flex items-center gap-1.5 text-[14px] font-semibold sm:text-[15px]">
                  <img src="/img/lollipop.png" alt="" className="h-[18px] w-auto" />
                  {t.notEnoughLollipops}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
      <div>
        <h2 className="m-0 text-xl font-semibold sm:text-2xl">{t.uploadTitle}</h2>
        <p className="mt-2 text-[17px] leading-relaxed text-slate">{t.uploadSub}</p>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/heic,image/heif,image/webp,.heic,.heif"
        className="sr-only"
        id="photo"
        onChange={(e) => pick(e.target.files?.[0])}
      />
      <motion.label
        htmlFor="photo"
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        animate={{ scale: over ? 1.015 : 1, borderColor: over ? "#6b1d3a" : "#777e6f" }}
        className="flex min-h-[280px] cursor-pointer flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed bg-moss p-6 text-center"
      >
        <AnimatePresence mode="wait">
          {draft ? (
            <motion.img
              key={draft.previewUrl}
              src={draft.previewUrl}
              alt=""
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-h-[320px] max-w-full rounded-2xl object-contain"
            />
          ) : (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center gap-2">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#555b4e" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></svg>
              <span className="text-lg font-medium">{t.dropHere}</span>
              <span className="text-sm text-[#555b4e]">{t.fileTypes}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.label>
      {/* Every piece starts from the person's own photo or sketch; this only adds the story behind it. */}
      <div className="flex flex-col gap-2 rounded-3xl bg-white p-5 shadow-[0_6px_24px_rgba(21,21,42,0.08)]">
        <label htmlFor="situation" className="m-0 text-xl font-semibold">{t.situationTitle}</label>
        <p className="m-0 text-slate">{t.situationSub}</p>
        <textarea
          id="situation"
          rows={3}
          value={note}
          maxLength={MAX_INFO}
          onChange={(e) => setNote(e.target.value)}
          placeholder={t.situationPh}
          className="mt-1 box-border resize-y rounded-[20px] border border-[#777e6f] bg-moss px-5 py-3.5 text-base leading-normal text-ink placeholder:text-[#5f6656]"
        />
      </div>
      {error && <p role="alert" className="m-0 text-wine">{error}</p>}
      {draft && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap gap-3">
          <Button onClick={() => navigate(`/create?make=${encodeURIComponent(picked)}`)}>
            {t.continue} <Arrow />
          </Button>
          <Button variant="secondary" onClick={() => input.current?.click()}>
            {t.choose}
          </Button>
        </motion.div>
      )}
    </div>
  );
}
