import { AnimatePresence, motion } from "framer-motion";
import { useConvexAuth } from "convex/react";
import { useCallback, useRef, useState, type DragEvent, type MouseEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { MAX_INFO, MAX_PHOTOS, OFFERED, isFree, unlockCost, type Product } from "../../convex/catalog";
import { useLang } from "../i18n";
import { isAcceptedPhoto, useDraft } from "../lib/draft";
import { StickerArt, WrapSheet } from "../components/StickerArt";
import { useLollipops } from "../components/Lollipops";
import { SignUpPrompt } from "../components/SignUpPrompt";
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
  {
    key: "wrap",
    product: "wrap-a2",
    art: (
      // Two of the house designs (public/img/wrapping/), one sheet fanned out behind the other.
      <div className="relative aspect-[2480/3508] h-full">
        <div className="absolute inset-0 translate-x-[18%] rotate-[8deg]">
          <WrapSheet src="/img/wrapping/treble-clefs.webp" alt="" finished width="100%" />
        </div>
        <div className="absolute inset-0 -translate-x-[14%] -rotate-[4deg]">
          <WrapSheet src="/img/wrapping/paint-splatter.webp" alt="" finished width="100%" />
        </div>
      </div>
    ),
  },
] as const satisfies readonly { key: string; product: Product; art: React.ReactNode }[];

export function Upload() {
  const { t } = useLang();
  const navigate = useNavigate();
  // The template picked at the top (?make=pc-story) carries on to Create, which defaults to a sticker.
  const [params, setParams] = useSearchParams();
  const make = params.get("make");
  const { isLoading, isAuthenticated } = useConvexAuth();
  // Nothing can be made without an account: signed-out visitors get the sign-up pop-up instead.
  const signedOut = !isLoading && !isAuthenticated;
  const [asking, setAsking] = useState(false);
  const closeAsk = useCallback(() => setAsking(false), []);
  const { balance, unlocked, open } = useLollipops();
  // Only templates they have enough lollipops for (or already unlocked) can be picked. Signed out,
  // only the sticker is shown as available, and even that asks them to sign up first. (While the
  // account or balance is still loading nothing is greyed, so the cards don't flicker.)
  const canAfford = (p: Product) =>
    signedOut ? isFree(p) : balance === undefined || isFree(p) || unlocked.includes(p) || balance >= unlockCost(p);
  const wanted: Product = OFFERED.find((p) => p === make) ?? "sticker";
  const picked: Product = canAfford(wanted) ? wanted : "sticker";
  // Where the pop-up's sign-up or log-in brings them back to.
  const back = `/upload?make=${picked}`;
  const { photos, draft, addFiles, removePhoto, note, setNote } = useDraft();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const full = photos.length >= MAX_PHOTOS;
  // Up to MAX_PHOTOS of their own pictures: the AI combines them into one piece.
  function pick(files: File[]) {
    if (files.length === 0) return;
    if (signedOut) return setAsking(true);
    const good = files.filter(isAcceptedPhoto);
    const added = addFiles(good);
    setError(good.length < files.length ? t.badFile : added < good.length ? t.tooManyPhotos(MAX_PHOTOS) : null);
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setOver(false);
    pick(Array.from(e.dataTransfer.files));
  }
  const drag = {
    onDragOver: (e: DragEvent) => {
      e.preventDefault();
      setOver(true);
    },
    onDragLeave: () => setOver(false),
    onDrop,
  };

  // Signed out, the upload box opens the sign-up pop-up instead of the file picker.
  function onBoxClick(e: MouseEvent) {
    if (!signedOut) return;
    e.preventDefault();
    setAsking(true);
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
          const on = !signedOut && (m.product === picked || (m.key === "postcard" && picked === "pc-5x7"));
          // The Postcard card picks the 13 × 18 size instead when only that one is unlocked.
          const target: Product = m.key === "postcard" && !canAfford(m.product) && canAfford("pc-5x7") ? "pc-5x7" : m.product;
          // Greyed out when signed out, or when it costs more lollipops than they have. Tapping it
          // opens the sign-up pop-up (signed out) or the lollipop pop-up (signed in).
          const off = !canAfford(target);
          return (
            <motion.button
              key={m.key}
              type="button"
              role="radio"
              aria-checked={on}
              aria-disabled={off || undefined}
              onClick={() => (signedOut ? setAsking(true) : off ? open() : setParams({ make: target }, { replace: true }))}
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
                  {!signedOut && <img src="/img/lollipop.png" alt="" className="h-[18px] w-auto" />}
                  {signedOut ? t.signUpToUse : t.notEnoughLollipops}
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
        multiple
        accept="image/jpeg,image/png,image/heic,image/heif,image/webp,.heic,.heif"
        className="sr-only"
        id="photo"
        onChange={(e) => {
          pick(Array.from(e.target.files ?? []));
          e.target.value = ""; // so the same picture can be picked again after removing it
        }}
      />
      {photos.length === 0 ? (
        <motion.label
          htmlFor="photo"
          {...drag}
          onClick={onBoxClick}
          animate={{ scale: over ? 1.015 : 1, borderColor: over ? "#6b1d3a" : "#777e6f" }}
          className="flex min-h-[280px] cursor-pointer flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed bg-moss p-6 text-center"
        >
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center gap-2">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#555b4e" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></svg>
            <span className="text-lg font-medium">{t.dropHere}</span>
            <span className="text-sm text-[#555b4e]">{t.fileTypes}</span>
          </motion.div>
        </motion.label>
      ) : (
        <motion.div
          {...drag}
          animate={{ scale: over ? 1.01 : 1, borderColor: over ? "#6b1d3a" : "#777e6f" }}
          className="flex flex-col gap-3 rounded-3xl border-2 border-dashed bg-moss p-4 sm:p-5"
        >
          <ul className={`m-0 grid list-none gap-3 p-0 ${photos.length === 1 ? "grid-cols-[2fr_1fr]" : "grid-cols-2 sm:grid-cols-4"}`}>
            <AnimatePresence initial={false}>
              {photos.map((p, i) => (
                <motion.li
                  key={p.previewUrl}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className={`relative flex items-center justify-center overflow-hidden rounded-2xl bg-white ${photos.length === 1 ? "h-[260px]" : "aspect-square"}`}
                >
                  <img src={p.previewUrl} alt={t.pictureN(i + 1)} className="max-h-full max-w-full object-contain" />
                  <button
                    type="button"
                    onClick={() => removePhoto(i)}
                    aria-label={t.removePicture(i + 1)}
                    className="absolute end-2 top-2 flex size-9 items-center justify-center rounded-full bg-white/90 shadow-[0_1px_4px_rgba(21,21,42,0.2)]"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                  </button>
                </motion.li>
              ))}
              {!full && (
                <motion.li key="add" layout className={photos.length === 1 ? "h-[260px]" : "aspect-square"}>
                  <label
                    htmlFor="photo"
                    className="flex h-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-[#9aa08f] px-2 text-center text-[15px] font-medium"
                  >
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                    {t.addPicture}
                    <span className="text-[13px] font-normal text-[#555b4e]">{t.picturesLeft(MAX_PHOTOS - photos.length)}</span>
                  </label>
                </motion.li>
              )}
            </AnimatePresence>
          </ul>
          <p className="m-0 text-[15px] text-[#3f4438]">{photos.length > 1 ? t.combineNote(photos.length) : t.combineHint(MAX_PHOTOS)}</p>
        </motion.div>
      )}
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
          {!full && (
            <Button variant="secondary" onClick={() => input.current?.click()}>
              {t.addPicture}
            </Button>
          )}
        </motion.div>
      )}
      <AnimatePresence>{asking && signedOut && <SignUpPrompt next={back} onClose={closeAsk} />}</AnimatePresence>
    </div>
  );
}
