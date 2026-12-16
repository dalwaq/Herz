import { AnimatePresence, motion } from "framer-motion";
import { useAction, useMutation } from "convex/react";
import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { MAX_INFO, MAX_MEASURE, MAX_STORY, MAX_TEXT, OCCASIONS, OFFERED, STORY_LAYOUTS, VIBES, isFree, unlockCost, type Occasion, type Product, type StoryLayout } from "../../convex/catalog";
import { productKind, useLang } from "../i18n";
import { useDraft } from "../lib/draft";
import { templatePath } from "../lib/templates";
import { errorMessage } from "../lib/errors";
import { guestId } from "../lib/guest";
import { cropPhoto, shrinkPhoto } from "../lib/cropPhoto";
import { finishSticker } from "../lib/finishSticker";
import { makeWrap } from "../lib/wrapPattern";
import { PICKABLE_VIBES, isStyled, vibeIcon } from "../lib/styles";
import { LollipopCost, useLollipops } from "../components/Lollipops";
import { StickerArt } from "../components/StickerArt";
import { useToast } from "../components/Toast";
import { Arrow, BackButton, Button, Pill } from "../components/ui";

const field = "box-border rounded-[25px] border border-[#777e6f] bg-moss px-5 text-base text-ink placeholder:text-[#5f6656]";

export function Create() {
  const { t } = useLang();
  const navigate = useNavigate();
  const toast = useToast();
  const { photos, draft, note } = useDraft();
  const { balance, unlocked, open } = useLollipops();
  const unlock = useMutation(api.wallet.unlock);
  const generateUploadUrl = useMutation(api.stickers.generateUploadUrl);
  const create = useMutation(api.stickers.create);
  const restyle = useAction(api.styles.restyle);

  const [params] = useSearchParams();
  const [product, setProduct] = useState<Product>(() => OFFERED.find((p) => p === params.get("make")) ?? "sticker");
  // A thank you card starts on the Thank you occasion.
  const [occasion, setOccasion] = useState<Occasion>(() => (params.get("make") === "ty-a6" ? "thankYou" : "justBecause"));
  const [vibe, setVibe] = useState(PICKABLE_VIBES[0] ?? 0);
  const [text, setText] = useState("");
  // Both start from the situation told on the upload page; only the one this template uses is sent.
  const [info, setInfo] = useState(() => note.slice(0, MAX_INFO));
  const [story, setStory] = useState(() => note.slice(0, MAX_STORY));
  const [measure, setMeasure] = useState("");
  const [layout, setLayout] = useState<StoryLayout>("side");
  const [busy, setBusy] = useState(false);
  const [styling, setStyling] = useState(false);

  if (!draft) return <Navigate to={templatePath(product)} replace />;

  const locked = !isFree(product) && !unlocked.includes(product);
  const cost = unlockCost(product);
  const enough = (balance ?? 0) >= cost;
  const kind = productKind(product);
  const isStory = product === "pc-story";
  // Wrapping paper starts from one square drawing (like a sticker), repeated across the sheet at the end.
  const isWrap = product === "wrap-a2";
  const cropAs: Product = isWrap ? "sticker" : product;

  async function onUnlock() {
    if (!enough) return open();
    setBusy(true);
    try {
      await unlock({ guestId, product });
    } catch (err) {
      toast(errorMessage(err, t.error));
    } finally {
      setBusy(false);
    }
  }

  async function onGenerate() {
    if (!draft) return;
    setBusy(true);
    try {
      // Every upload is cropped to its template's exact shape and size before it leaves the device.
      // If this browser can't read the photo, nothing is uploaded rather than an uncropped original.
      let photo = await cropPhoto(draft.file, cropAs);
      // More pictures to combine with it are only shrunk (kept whole), then the AI merges them in.
      const extras = await Promise.all(photos.slice(1).map((p) => shrinkPhoto(p.file)));
      if (!photo || extras.some((e) => !e)) {
        toast(t.cantCrop);
        setBusy(false);
        return;
      }
      // Vibes with example images redraw the photo in their style, then it is cropped to the template again.
      // Round styled stickers then get their ring and caption drawn into the image itself.
      let captioned = false;
      if (isStyled(vibe)) {
        setStyling(true);
        const styled = await restyle({
          guestId,
          vibe,
          product,
          photo: await photo.arrayBuffer(),
          ...(extras.length > 0 ? { extras: await Promise.all(extras.map((e) => e!.arrayBuffer())) } : {}),
        });
        photo = await cropPhoto(new Blob([styled]), cropAs);
        if (photo && product === "sticker") {
          photo = await finishSticker(photo, text);
          captioned = true;
        }
        setStyling(false);
        if (!photo) throw new Error("styled image unreadable");
      }
      if (isWrap) {
        photo = await makeWrap(photo);
        if (!photo) throw new Error("wrapping paper couldn't be drawn");
        captioned = true; // The saved image is the finished sheet.
      }
      const url = await generateUploadUrl({ guestId });
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": photo.type },
        body: photo,
      });
      if (!res.ok) throw new Error("upload failed");
      const { storageId } = (await res.json()) as { storageId: Id<"_storage"> };
      const id = await create({
        guestId,
        photo: storageId,
        product,
        occasion,
        vibe,
        text: isWrap ? "" : text,
        info: isStory ? "" : info,
        captioned,
        ...(isStory ? { story, measure, layout } : {}),
      });
      navigate(`/sticker/${id}`, { state: { fresh: true } });
    } catch (err) {
      toast(errorMessage(err, t.error));
      setBusy(false);
      setStyling(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1200px] px-5 pt-6 pb-12 sm:px-10">
      <BackButton to={templatePath(product)} />
      <div className="mt-6 flex flex-wrap items-start gap-7 sm:mt-10 sm:gap-14">
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-3.5 rounded-3xl bg-white p-5 shadow-[0_6px_24px_rgba(21,21,42,0.08)]">
          <div className={`relative flex h-[380px] items-center justify-center overflow-hidden rounded-2xl p-4 ${product === "sticker" ? "" : "bg-moss"}`}>
            <StickerArt product={product} vibe={vibe} text={text} src={draft.previewUrl} alt="" story={story} measure={measure} layout={layout} />
            <AnimatePresence>
              {locked && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-white/85 px-4 text-center backdrop-blur-[2px]"
                >
                  <motion.img
                    src="/img/lollipop.png"
                    alt=""
                    className="h-24 w-auto"
                    animate={{ rotate: [0, -8, 8, -4, 0] }}
                    transition={{ duration: 0.9, delay: 0.15 }}
                  />
                  <div className="text-xl font-semibold">{t.locked}</div>
                  <div className="flex items-center gap-1.5 text-slate">{t.unlockWith} <LollipopCost n={cost} className="font-semibold text-ink" /></div>
                  <button
                    onClick={onUnlock}
                    disabled={busy}
                    className={`mt-1 h-10 rounded-full px-5 text-[15px] font-semibold disabled:opacity-50 ${enough ? "bg-black text-white" : "border-[1.5px] border-black bg-white"}`}
                  >
                    {enough ? t.unlock : t.getLollipops}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {photos.length > 1 && (
            // The preview shows the main picture; the others are combined into it when it's made.
            <div className="flex items-center gap-2">
              {photos.map((p, i) => (
                <img key={p.previewUrl} src={p.previewUrl} alt={t.pictureN(i + 1)} className="size-12 rounded-lg bg-moss object-cover" />
              ))}
              <span className="text-sm text-slate">{t.combineNote(photos.length)}</span>
            </div>
          )}
          {isStyled(vibe) && <p className="m-0 text-sm text-slate">{t.styledNote}</p>}
          <div className="flex items-center justify-between gap-3">
            <div className="text-lg">{isStory ? t.sizes[product] : <>{t.occasions[occasion]} · <span className="text-slate">{t.sizes[product]}</span></>}</div>
            <Link to={templatePath(product)} className="flex h-10 items-center rounded-full border border-field px-4 text-sm whitespace-nowrap">
              {t.changePhoto}
            </Link>
          </div>
        </div>

        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label htmlFor="product" className="text-lg font-semibold">{t.whatMaking}</label>
            <div className="relative">
              <select
                id="product"
                value={product}
                onChange={(e) => setProduct(e.target.value as Product)}
                className="h-[52px] w-full cursor-pointer appearance-none rounded-[26px] border-[1.5px] border-ink bg-white ps-5 pe-12 text-base font-medium"
              >
                {OFFERED.map((p) => (
                  <option key={p} value={p}>{t.products[p]}</option>
                ))}
              </select>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="pointer-events-none absolute end-5 top-[17px]"><path d="M6 9l6 6 6-6" /></svg>
            </div>
          </div>

          {isStory ? (
            <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
              <legend className="mb-2.5 p-0 text-lg font-semibold">{t.storyLayoutQ}</legend>
              <div className="flex flex-wrap gap-2">
                {STORY_LAYOUTS.map((l) => (
                  <Pill key={l} on={l === layout} onClick={() => setLayout(l)}>{t.storyLayouts[l]}</Pill>
                ))}
              </div>
            </fieldset>
          ) : (
            <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
              <legend className="mb-2.5 p-0 text-lg font-semibold">{t.occasionQ}</legend>
              <div className="flex flex-wrap gap-2">
                {OCCASIONS.map((o) => (
                  <Pill key={o} on={o === occasion} onClick={() => setOccasion(o)}>{t.occasions[o]}</Pill>
                ))}
              </div>
            </fieldset>
          )}

          <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
            <legend className="mb-2.5 p-0 text-lg font-semibold">{t.vibeQ}</legend>
            <div className="flex flex-wrap gap-[18px]">
              {VIBES.map((v, i) => ({ v, i })).filter(({ i }) => PICKABLE_VIBES.includes(i)).map(({ v, i }) => (
                <button key={v.name} onClick={() => setVibe(i)} aria-pressed={i === vibe} className="flex flex-col items-center gap-1.5">
                  <motion.span
                    className="block size-[60px] rounded-full"
                    style={{ background: vibeIcon(i) ? `url("${vibeIcon(i)}") center / cover no-repeat ${v.color}` : v.color }}
                    animate={{
                      boxShadow: i === vibe ? "inset 0 0 0 3px #fff, 0 0 0 2px #111" : "inset 0 0 0 0 #fff, 0 0 0 1px #e2e4ee",
                      scale: i === vibe ? 1.06 : 1,
                    }}
                    whileHover={{ scale: 1.1 }}
                  />
                  <span className="text-[13px] text-[#3a3f5c]">{v.name}</span>
                </button>
              ))}
            </div>
          </fieldset>

          {/* Wrapping paper is the pattern alone, with no text on it. */}
          {!isWrap && (
            <div className="flex flex-col gap-2">
              <label htmlFor="msg" className="text-lg font-semibold">{isStory ? t.storyTitle : t.textOn[kind]}</label>
              <input id="msg" value={text} maxLength={MAX_TEXT} onChange={(e) => setText(e.target.value)} placeholder={isStory ? t.storyTitlePh : t.textPh} className={`${field} h-[50px]`} />
            </div>
          )}
          {isStory ? (
            <>
              <div className="flex flex-col gap-2">
                <label htmlFor="story" className="text-lg font-semibold">{t.storyText}</label>
                <textarea id="story" rows={6} value={story} maxLength={MAX_STORY} onChange={(e) => setStory(e.target.value)} placeholder={t.storyTextPh} className={`${field} resize-y rounded-[20px] py-3.5 leading-normal`} />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="measure" className="text-lg font-semibold">{t.storyMeasure}</label>
                <input id="measure" value={measure} maxLength={MAX_MEASURE} onChange={(e) => setMeasure(e.target.value)} placeholder={t.storyMeasurePh} className={`${field} h-[50px]`} />
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-2">
              <label htmlFor="info" className="text-lg font-semibold">{t.info}</label>
              <textarea id="info" rows={3} value={info} maxLength={MAX_INFO} onChange={(e) => setInfo(e.target.value)} placeholder={t.infoPh} className={`${field} resize-y rounded-[20px] py-3.5 leading-normal`} />
            </div>
          )}

          {locked ? (
            <Button onClick={onUnlock} disabled={busy} className="w-full !bg-wine">
              {enough ? (
                <>
                  {t.unlockFor} <LollipopCost n={cost} />
                </>
              ) : (
                <>
                  <img src="/img/lollipop.png" alt="" className="h-[26px] w-auto" />
                  {t.getLollipops}
                </>
              )}
            </Button>
          ) : (
            <Button onClick={onGenerate} disabled={busy} className="w-full">
              {styling ? t.styling : busy ? t.making : t.cta[kind]} {!busy && <Arrow />}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
