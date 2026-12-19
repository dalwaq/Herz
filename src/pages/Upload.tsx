import { AnimatePresence, motion } from "framer-motion";
import { useConvexAuth, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useCallback, useEffect, useRef, useState, type DragEvent, type MouseEvent, type ReactNode } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { MAX_INFO, MAX_PHOTOS, isFree, unlockCost, type Product } from "../../convex/catalog";
import { useLang } from "../i18n";
import { errorMessage } from "../lib/errors";
import { guestId } from "../lib/guest";
import { useToast } from "../components/Toast";
import { isAcceptedPhoto, useDraft } from "../lib/draft";
import { TEMPLATES, findTemplate, templatePath, type TemplateKey } from "../lib/templates";
import { DESIGNS } from "../lib/postcardDesigns";
import { StickerArt, WrapSheet } from "../components/StickerArt";
import { LollipopCost, useLollipops } from "../components/Lollipops";
import { SignUpPrompt } from "../components/SignUpPrompt";
import { TemplateSketch } from "../components/TemplateSketch";
import { VibePicker } from "../components/VibePicker";
import { Arrow, BackButton, Button } from "../components/ui";

/** Each template's example, shown on its card. */
const ART: Record<TemplateKey, ReactNode> = {
  sticker: (
    // Round stickers are a fixed size, so the example is scaled down to fit the smaller phone cards.
    <div className="scale-[.62] sm:scale-100">
      <StickerArt circle product="sticker" src="/img/sticker-1.webp" alt="" />
    </div>
  ),
  greeting: <TemplateSketch kind="greeting" />,
  postcard: (
    <img
      src="/img/postcards/cairo-design-week.webp"
      alt=""
      loading="lazy"
      className="h-full w-auto rounded-[3px] border-4 border-white object-contain shadow-[0_0_0_1px_#c9cdc2,0_10px_30px_rgba(21,21,42,.12)]"
    />
  ),
  story: (
    // A photo of the printed Un-Birthday Present card, cut out along its punched edge (transparent around it).
    <img
      src="/img/postcards/un-birthday-present.webp"
      alt=""
      loading="lazy"
      className="max-h-full w-full object-contain drop-shadow-[0_10px_18px_rgba(21,21,42,.14)]"
    />
  ),
  thankyou: <TemplateSketch kind="thankyou" />,
  newborn: <TemplateSketch kind="newborn" />,
  giftbag: <TemplateSketch kind="giftbag" />,
  monogram: (
    // An Arabic calligraphy monogram blind-embossed into white card.
    <img src="/img/monograms/embossed.webp" alt="" loading="lazy" className="max-h-full w-auto rounded-xl object-contain shadow-[0_10px_30px_rgba(21,21,42,.12)]" />
  ),
  giftbox: <TemplateSketch kind="giftbox" />,
  business: <TemplateSketch kind="business" />,
  envelope: <TemplateSketch kind="envelope" />,
  pin: (
    // Four of the 7erz heart enamel pins on cream paper.
    <img src="/img/pins/heart-pins.webp" alt="" loading="lazy" className="max-h-full w-full rounded-xl object-contain" />
  ),
  invite: <TemplateSketch kind="party" />,
  wedding: (
    <img
      src="/img/invitations/ramez-wedding.webp"
      alt=""
      loading="lazy"
      className="max-h-full w-full rounded-[3px] border-4 border-white object-contain shadow-[0_0_0_1px_#c9cdc2,0_10px_30px_rgba(21,21,42,.12)]"
    />
  ),
  wrap: (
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
};

/**
 * Who can use what. Nothing can be made without an account, and a template needs enough lollipops
 * (or to be unlocked already). Signed out, only the sticker counts as available, and even that asks
 * them to sign up first. While the account or balance is still loading nothing is greyed, so the
 * cards don't flicker.
 */
export function useAccess() {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const signedOut = !isLoading && !isAuthenticated;
  const { balance, unlocked, open } = useLollipops();
  const canAfford = (p: Product) =>
    signedOut ? isFree(p) : balance === undefined || isFree(p) || unlocked.includes(p) || balance >= unlockCost(p);
  return { signedOut, canAfford, openLollipops: open };
}

/**
 * What a template costs to unlock (its cheapest type), shown in the corner of its card: "Free" for
 * the sticker. Always the price, even once it's unlocked.
 */
function TemplateCost({ products }: { products: readonly Product[] }) {
  const { t } = useLang();
  const cost = Math.min(...products.map(unlockCost));
  if (cost === 0) return <span className="shrink-0 rounded-full bg-moss px-2.5 py-0.5 text-[13px] sm:text-sm">{t.freeTemplate}</span>;
  return <LollipopCost n={cost} className="shrink-0 rounded-full bg-[#fbf3f6] px-2.5 py-0.5 text-[15px] sm:text-base" />;
}

/** Templates unlocked from their card on this page rather than inside their own page. */
const UNLOCK_HERE = new Set<TemplateKey>(["greeting", "story", "monogram"]);

/** Create: just the templates. Each card opens its own page, where the photo is uploaded. */
export function Upload() {
  const { t } = useLang();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { signedOut, canAfford, openLollipops } = useAccess();
  const { balance, unlocked } = useLollipops();
  const unlock = useMutation(api.wallet.unlock);
  const toast = useToast();
  const [unlocking, setUnlocking] = useState<TemplateKey | null>(null);
  // The template a signed-out visitor tapped, so sign-up brings them back to it.
  const [asking, setAsking] = useState<TemplateKey | null>(null);
  const closeAsk = useCallback(() => setAsking(null), []);
  // Older links (/upload?make=pc-story) go straight to that template's page.
  const make = params.get("make");
  if (make) return <Navigate to={`${templatePath(make)}?make=${encodeURIComponent(make)}`} replace />;

  return (
    <div className="mx-auto flex max-w-[860px] flex-col gap-6 px-5 pt-6 pb-12 sm:px-10">
      <BackButton to="/feed" />
      <div>
        <h1 className="m-0 text-[28px] font-semibold sm:text-4xl">{t.createTitle}</h1>
        <p className="mt-2 text-[17px] leading-relaxed text-slate">{t.createSub}</p>
      </div>
      <ul aria-label={t.whatMaking} className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:gap-5">
        {TEMPLATES.map((tp, i) => {
          // Greyed out when signed out, or when none of its types is affordable. Tapping it then opens
          // the sign-up pop-up (signed out) or the lollipop pop-up (signed in).
          // Some templates are unlocked right here: greyed until then, and tapping one spends the
          // lollipops and opens it (or opens the lollipop pop-up when there aren't enough).
          const gate = UNLOCK_HERE.has(tp.key) && !signedOut && balance !== undefined && !tp.products.some((p) => isFree(p) || unlocked.includes(p));
          const off = gate || !tp.products.some(canAfford);
          const affordable = tp.products.some(canAfford);
          async function onTap() {
            if (signedOut) return setAsking(tp.key);
            if (!affordable) return openLollipops();
            if (gate) {
              if (unlocking) return;
              setUnlocking(tp.key);
              try {
                await unlock({ guestId, product: tp.products[0]! });
              } catch (err) {
                setUnlocking(null);
                return toast(errorMessage(err, t.error));
              }
            }
            navigate(`/upload/${tp.key}`);
          }
          return (
            <motion.li key={tp.key} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
              <motion.button
                type="button"
                aria-disabled={off || undefined}
                onClick={onTap}
                whileHover={off ? undefined : { y: -4 }}
                className="flex size-full flex-col gap-2 rounded-[20px] border border-field p-3 text-start sm:gap-3 sm:p-5"
              >
                <div aria-hidden="true" className={`flex h-[150px] w-full items-center justify-center rounded-2xl transition-[filter,opacity] sm:h-[236px] ${tp.key === "sticker" ? "" : "overflow-hidden bg-moss p-3"} ${off ? "opacity-45 grayscale" : ""}`}>{ART[tp.key]}</div>
                <b className={`text-[17px] sm:text-[19px] ${off ? "text-slate" : ""}`}>{t.makeCards[tp.key].name}</b>
                <span className={`text-[14px] leading-snug text-slate sm:text-[15px] ${off ? "opacity-70" : ""}`}>{t.makeCards[tp.key].desc}</span>
                {/* Why it's greyed (on the left), and what it costs to unlock in the bottom corner. */}
                <span className="mt-auto flex items-end justify-between gap-2 text-[14px] font-semibold sm:text-[15px]">
                  <span className="flex items-center gap-1.5">
                    {off && !signedOut && <img src="/img/lollipop.png" alt="" className="h-[18px] w-auto" />}
                    {off && (signedOut ? t.signUpToUse : affordable ? t.tapToUnlock : t.notEnoughLollipops)}
                  </span>
                  <TemplateCost products={tp.products} />
                </span>
              </motion.button>
            </motion.li>
          );
        })}
      </ul>
      <AnimatePresence>{asking && signedOut && <SignUpPrompt next={`/upload/${asking}`} onClose={closeAsk} title={t.signUpToMake(t.makeCards[asking].name)} />}</AnimatePresence>
    </div>
  );
}

/** One template's page (/upload/<key>): upload the photo (or up to MAX_PHOTOS) and tell the story behind it. */
export function UploadTemplate() {
  const { t } = useLang();
  const navigate = useNavigate();
  const { template: key } = useParams();
  const tp = findTemplate(key);
  const [params] = useSearchParams();
  const { signedOut, canAfford, openLollipops } = useAccess();
  // The type inside the template: the one asked for (?make=pc-5x7) if they can use it, else the first they can.
  const types: readonly Product[] = tp?.products ?? [];
  const product = types.find((p) => p === params.get("make") && canAfford(p)) ?? types.find(canAfford);
  // Signed in without enough lollipops for any of it: back to the templates, with the lollipop pop-up.
  const locked = !!tp && !signedOut && !product;
  useEffect(() => {
    if (!locked) return;
    openLollipops();
    navigate("/upload", { replace: true });
  }, [locked, openLollipops, navigate]);
  const leave = useCallback(() => navigate("/upload"), [navigate]);
  const { photos, draft, addFiles, removePhoto, clear, note, setNote, vibe, setVibe, design } = useDraft();
  // A finished postcard design isn't one of their own photos: start this page empty.
  useEffect(() => {
    if (design) clear();
  }, [design, clear]);
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!tp) return <Navigate to="/upload" replace />;
  if (locked) return null;
  const full = photos.length >= MAX_PHOTOS;
  // Up to MAX_PHOTOS of their own pictures: the AI combines them into one piece.
  function pick(files: File[]) {
    if (files.length === 0 || signedOut) return;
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

  // Signed out (only when the page is opened directly), the box doesn't open the file picker.
  function onBoxClick(e: MouseEvent) {
    if (signedOut) e.preventDefault();
  }

  return (
    <div className="mx-auto flex max-w-[860px] flex-col gap-6 px-5 pt-6 pb-12 sm:px-10">
      <BackButton to="/upload" />
      <div>
        <h1 className="m-0 text-[28px] font-semibold sm:text-4xl">{t.makeCards[tp.key].name}</h1>
        <p className="mt-2 text-[17px] leading-relaxed text-slate">{t.makeCards[tp.key].desc}</p>
      </div>
      {/* Stickers pick their style first, so they know how the photo will be drawn before choosing it. */}
      {tp.key === "sticker" && <VibePicker vibe={vibe} onChange={setVibe} />}
      {/* Postcards can start from a ready-made design instead of a photo. */}
      {tp.key === "postcard" && <DesignGallery make={product} />}
      <div>
        <h2 className="m-0 text-xl font-semibold sm:text-2xl">{tp.key === "postcard" ? t.ownPhotoTitle : t.uploadTitle}</h2>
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
          <Button onClick={() => product && navigate(`/create?make=${encodeURIComponent(product)}`)}>
            {t.continue} <Arrow />
          </Button>
          {!full && (
            <Button variant="secondary" onClick={() => input.current?.click()}>
              {t.addPicture}
            </Button>
          )}
        </motion.div>
      )}
      {/* Opened directly while signed out: sign up first, or go back to the templates. */}
      <AnimatePresence>{signedOut && <SignUpPrompt next={`/upload/${tp.key}`} onClose={leave} title={t.signUpToMake(t.makeCards[tp.key].name)} />}</AnimatePresence>
    </div>
  );
}

/** The ready-made postcard designs; each opens its page to swap in a picture and words. */
function DesignGallery({ make }: { make: Product | undefined }) {
  const { t, lang } = useLang();
  // Designs whose picture hasn't been added to the site yet are left out.
  const [missing, setMissing] = useState<readonly string[]>([]);
  const shown = DESIGNS.filter((d) => !missing.includes(d.id));
  if (shown.length === 0) return null;
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="m-0 text-xl font-semibold sm:text-2xl">{t.designsTitle}</h2>
        <p className="mt-2 text-[17px] leading-relaxed text-slate">{t.designsSub}</p>
      </div>
      <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 sm:gap-5">
        {shown.map((d) => (
          <li key={d.id}>
            <Link
              to={`/upload/postcard/${d.id}${make ? `?make=${encodeURIComponent(make)}` : ""}`}
              className="flex size-full flex-col gap-2 rounded-[20px] border border-field p-3 text-ink no-underline transition-transform hover:-translate-y-1 sm:p-4"
            >
              <div className="flex h-[150px] items-center justify-center rounded-2xl bg-moss p-3 sm:h-[200px]">
                <img
                  src={d.image}
                  alt=""
                  loading="lazy"
                  onError={() => setMissing((cur) => [...cur, d.id])}
                  className="max-h-full max-w-full rounded-[3px] border-4 border-white object-contain shadow-[0_0_0_1px_#c9cdc2,0_10px_30px_rgba(21,21,42,.12)]"
                />
              </div>
              <b className="text-[17px]">{d.name[lang]}</b>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
