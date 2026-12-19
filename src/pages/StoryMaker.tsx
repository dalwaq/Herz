import { AnimatePresence, motion } from "framer-motion";
import { useMutation } from "convex/react";
import { useCallback, useEffect, useRef, useState, type DragEvent } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { MAX_MEASURE, MAX_STORY, MAX_TEXT, NO_STYLE_VIBE, STORY_LAYOUTS, isFree, unlockCost, type StoryLayout } from "../../convex/catalog";
import { useLang } from "../i18n";
import { isAcceptedPhoto } from "../lib/draft";
import { errorMessage } from "../lib/errors";
import { guestId } from "../lib/guest";
import { cropPhoto } from "../lib/cropPhoto";
import { loadPhoto, sketchPhoto } from "../lib/sketchPhoto";
import { LollipopCost, useLollipops } from "../components/Lollipops";
import { SignUpPrompt } from "../components/SignUpPrompt";
import { StoryCard } from "../components/StoryCard";
import { StoryCarousel } from "../components/StoryCarousel";
import { useToast } from "../components/Toast";
import { BackButton, Button } from "../components/ui";
import { useAccess } from "./Upload";

const PRODUCT = "pc-story";
const field = "box-border rounded-[25px] border border-[#777e6f] bg-moss px-5 text-base text-ink placeholder:text-[#5f6656]";

/**
 * Whether a photo's shape fits the layout. Square photos fit both (as in the templates); the
 * vertical card turns away clearly wide photos and the horizontal card clearly tall ones.
 */
function fits(layout: StoryLayout, width: number, height: number): boolean {
  const ratio = width / height;
  return layout === "side" ? ratio <= 1.2 : ratio >= 0.85;
}

/** "30cm W. | 30cm H. | 1.5cm D", leaving out any size not filled in. */
function measureText(w: string, h: string, d: string): string {
  const parts: [string, string][] = [
    [w, "W"],
    [h, "H"],
    [d, "D"],
  ];
  return parts
    .map(([n, unit]) => [n.trim().replace(/\s*cm$/i, ""), unit] as const)
    .filter(([n]) => n)
    .map(([n, unit]) => `${n}cm ${unit}`)
    .join(". | ");
}

/**
 * The template picture for each layout, in public/img/stories/ as template-vertical and
 * template-horizontal (.webp, .png or .jpg); the drawing below shows until one is added.
 */
const TEMPLATE_IMAGES: Record<StoryLayout, string> = { side: "template-vertical", top: "template-horizontal" };
const TEMPLATE_TYPES = ["webp", "png", "jpg"] as const;

/** The layout's template picture, or its small drawing when no picture is on the site. */
function LayoutPicture({ layout }: { layout: StoryLayout }) {
  const [tried, setTried] = useState(0);
  const type = TEMPLATE_TYPES[tried];
  if (!type) return <LayoutIcon layout={layout} />;
  return <img src={`/img/stories/${TEMPLATE_IMAGES[layout]}.${type}`} alt="" onError={() => setTried((n) => n + 1)} className="w-full rounded-xl object-contain" />;
}

/** A small drawing of each layout: the picture (filled) beside or above the lines of the story. */
function LayoutIcon({ layout }: { layout: StoryLayout }) {
  return (
    <svg viewBox="0 0 84 50" className="h-[50px] w-[84px]" aria-hidden="true">
      <rect x="1" y="1" width="82" height="48" rx="2" fill="#faf6ee" stroke="#9aa08f" />
      <line x1="70" y1="3" x2="70" y2="47" stroke="#9aa08f" strokeDasharray="2 2" />
      {layout === "side" ? (
        <>
          <rect x="6" y="7" width="24" height="36" fill="#9aa08f" />
          {[12, 18, 24, 30, 36].map((y) => <line key={y} x1="36" y1={y} x2="64" y2={y} stroke="#555b4e" strokeWidth="1.5" />)}
        </>
      ) : (
        <>
          <rect x="6" y="6" width="58" height="20" fill="#9aa08f" />
          {[32, 37, 42].map((y) => <line key={y} x1="7" y1={y} x2="63" y2={y} stroke="#555b4e" strokeWidth="1.5" />)}
        </>
      )}
    </svg>
  );
}

/**
 * The Story postcard page (/upload/story), all in one place: pick the vertical or horizontal card,
 * add a photo (turned into a pencil sketch on the device, no AI), write the story, add its
 * dimensions or leave them out, then upload. The Story of Space carousel sits underneath.
 */
export function StoryMaker() {
  const { t } = useLang();
  const navigate = useNavigate();
  const toast = useToast();
  const { signedOut, canAfford, openLollipops } = useAccess();
  const { balance, unlocked, open } = useLollipops();
  const unlock = useMutation(api.wallet.unlock);
  const generateUploadUrl = useMutation(api.stickers.generateUploadUrl);
  const create = useMutation(api.stickers.create);

  const [layout, setLayout] = useState<StoryLayout>("side");
  // The sketch made from their photo, with its shape so a layout change can check it again.
  const [sketch, setSketch] = useState<{ blob: Blob; url: string; width: number; height: number } | null>(null);
  const [sketching, setSketching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const [title, setTitle] = useState("");
  const [story, setStory] = useState("");
  const [size, setSize] = useState({ w: "", h: "", d: "" });
  const [noSize, setNoSize] = useState(false);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  // Signed in without enough lollipops (and not unlocked yet): back to the templates, with the lollipop pop-up.
  const locked = !signedOut && !canAfford(PRODUCT);
  useEffect(() => {
    if (!locked) return;
    openLollipops();
    navigate("/upload", { replace: true });
  }, [locked, openLollipops, navigate]);
  useEffect(() => () => {
    if (sketch) URL.revokeObjectURL(sketch.url);
  }, [sketch]);
  const leave = useCallback(() => navigate("/upload"), [navigate]);
  if (locked) return null;

  // The template is unlocked once, before anything else; until then the steps below can be seen but not used.
  const cost = unlockCost(PRODUCT);
  const needsUnlock = !signedOut && balance !== undefined && !isFree(PRODUCT) && !unlocked.includes(PRODUCT);
  const enough = (balance ?? 0) >= cost;
  const need = (l: StoryLayout) => (l === "side" ? t.storyNeedsVertical : t.storyNeedsHorizontal);
  const measure = noSize ? "" : measureText(size.w, size.h, size.d).slice(0, MAX_MEASURE);

  function pickLayout(l: StoryLayout) {
    setLayout(l);
    // A photo that doesn't fit the other layout is taken off, with the reason.
    if (sketch && !fits(l, sketch.width, sketch.height)) {
      setSketch(null);
      setError(need(l));
    } else {
      setError(null);
    }
  }

  async function pick(file: File | undefined) {
    if (!file || signedOut || sketching) return;
    if (!isAcceptedPhoto(file)) return setError(t.badFile);
    setSketching(true);
    setError(null);
    const photo = await loadPhoto(file);
    try {
      if (!photo) return setError(t.cantCrop);
      if (!fits(layout, photo.width, photo.height)) return setError(need(layout));
      const blob = await sketchPhoto(photo);
      if (!blob) return setError(t.cantCrop);
      setSketch({ blob, url: URL.createObjectURL(blob), width: photo.width, height: photo.height });
    } finally {
      photo?.release();
      setSketching(false);
    }
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setOver(false);
    void pick(e.dataTransfer.files[0]);
  }

  async function onUnlock() {
    if (!enough) return open();
    setBusy(true);
    try {
      await unlock({ guestId, product: PRODUCT });
    } catch (err) {
      toast(errorMessage(err, t.error));
    } finally {
      setBusy(false);
    }
  }

  async function onUpload() {
    // Uploading is free: the lollipops are spent once, when the template is unlocked at the top.
    if (needsUnlock) return;
    if (!sketch) return setError(t.storyAddPhotoFirst);
    setBusy(true);
    try {
      const photo = await cropPhoto(sketch.blob, PRODUCT);
      if (!photo) throw new Error("sketch unreadable");
      const url = await generateUploadUrl({ guestId });
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": photo.type }, body: photo });
      if (!res.ok) throw new Error("upload failed");
      const { storageId } = (await res.json()) as { storageId: Id<"_storage"> };
      const id = await create({
        guestId,
        photo: storageId,
        product: PRODUCT,
        occasion: "justBecause",
        // Already sketched on the device, so it is kept as it is.
        vibe: NO_STYLE_VIBE,
        text: title,
        info: "",
        story,
        measure,
        layout,
      });
      toast(t.storySentToast);
      navigate(`/sticker/${id}`, { state: { fresh: true } });
    } catch (err) {
      toast(errorMessage(err, t.error));
      setBusy(false);
    }
  }

  const heading = "m-0 text-xl font-semibold sm:text-2xl";
  return (
    <div className="mx-auto flex max-w-[860px] flex-col gap-8 px-5 pt-6 pb-12 sm:px-10">
      <BackButton to="/upload" />
      <div>
        <h1 className="m-0 text-[28px] font-semibold sm:text-4xl">{t.makeCards.story.name}</h1>
        <p className="mt-2 text-[17px] leading-relaxed text-slate">{t.makeCards.story.desc}</p>
      </div>

      {needsUnlock && (
        <div className="flex flex-col items-center gap-2.5 rounded-[20px] border-[1.5px] border-field bg-white px-4 py-6 text-center">
          <img src="/img/lollipop.png" alt="" className="h-20 w-auto" />
          <div className="text-xl font-semibold">{t.locked}</div>
          <div className="flex items-center gap-1.5 text-slate">{t.unlockWith} <LollipopCost n={cost} className="font-semibold text-ink" /></div>
          <Button onClick={onUnlock} disabled={busy} className="mt-1 !bg-wine">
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
        </div>
      )}

      <div inert={needsUnlock} className={`flex flex-col gap-8 transition-opacity ${needsUnlock ? "opacity-40" : ""}`}>

        {/* 1. Vertical or horizontal card. */}
        <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
          <legend className={`${heading} mb-3 p-0`}>{t.storyLayoutQ}</legend>
          <div className="grid grid-cols-2 gap-3">
            {STORY_LAYOUTS.map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={l === layout}
                onClick={() => pickLayout(l)}
                className={`flex flex-col items-center gap-2 rounded-[20px] border-[1.5px] p-4 text-center transition-colors ${l === layout ? "border-black bg-white ring-1 ring-black" : "border-field bg-white"}`}
              >
                <LayoutPicture layout={l} />
                <b className="text-[17px]">{t.storyTypes[l].name}</b>
                <span className="text-[14px] leading-snug text-slate">{t.storyTypes[l].desc}</span>
              </button>
            ))}
          </div>
        </fieldset>

        {/* 2. Their photo, sketched on the device. */}
        <section className="flex flex-col gap-3">
          <div>
            <h2 className={heading}>{t.storyAddPhoto}</h2>
            <p className="mt-2 text-[17px] leading-relaxed text-slate">{t.storySketchNote}</p>
          </div>
          <input
            ref={input}
            type="file"
            accept="image/jpeg,image/png,image/heic,image/heif,image/webp,.heic,.heif"
            className="sr-only"
            id="story-photo"
            onChange={(e) => {
              void pick(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <motion.label
            htmlFor="story-photo"
            onClick={(e) => signedOut && e.preventDefault()}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={onDrop}
            animate={{ scale: over ? 1.015 : 1, borderColor: over ? "#6b1d3a" : "#777e6f" }}
            className="flex min-h-[220px] cursor-pointer flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed bg-moss p-4 text-center sm:p-6"
          >
            {sketch ? (
              <StoryCard src={sketch.url} alt={t.storyPreviewAlt} title={title} story={story} measure={measure} layout={layout} width={640} />
            ) : (
              <span className="flex flex-col items-center gap-2">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#555b4e" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></svg>
                <span className="text-lg font-medium">{sketching ? t.storySketching : t.dropHere}</span>
                <span className="text-sm text-[#555b4e]">{layout === "side" ? t.storyVerticalHint : t.storyHorizontalHint}</span>
              </span>
            )}
          </motion.label>
          {sketch && (
            <button type="button" onClick={() => input.current?.click()} className="h-10 self-start rounded-full border border-field px-4 text-sm">
              {sketching ? t.storySketching : t.changePhoto}
            </button>
          )}
          <AnimatePresence>
            {error && (
              <motion.p role="alert" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="m-0 rounded-2xl bg-[#fbf3f6] px-4 py-3 text-[15px] text-[#5a3344]">
                {error}
              </motion.p>
            )}
          </AnimatePresence>
        </section>

        {/* 3. The story. */}
        <section className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="story-title" className="text-lg font-semibold">{t.storyTitle}</label>
            <input id="story-title" value={title} maxLength={MAX_TEXT} onChange={(e) => setTitle(e.target.value)} placeholder={t.storyTitlePh} className={`${field} h-[50px]`} />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="story-text" className="text-lg font-semibold">{t.storyText}</label>
            <textarea id="story-text" rows={6} value={story} maxLength={MAX_STORY} onChange={(e) => setStory(e.target.value)} placeholder={t.storyTextPh} className={`${field} resize-y rounded-[20px] py-3.5 leading-normal`} />
          </div>
        </section>

        {/* 4. Dimensions, or none. */}
        <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
          <legend className="mb-2 p-0 text-lg font-semibold">{t.storyMeasure}</legend>
          <div className={`flex flex-wrap gap-3 ${noSize ? "opacity-45" : ""}`}>
            {(["w", "h", "d"] as const).map((k) => (
              <label key={k} className="flex items-center gap-2 text-[17px] font-semibold">
                {k.toUpperCase()} =
                <span className="relative">
                  <input
                    value={size[k]}
                    disabled={noSize}
                    inputMode="decimal"
                    maxLength={6}
                    onChange={(e) => setSize((s) => ({ ...s, [k]: e.target.value }))}
                    aria-label={t.storyDim[k]}
                    className={`${field} h-[50px] w-[110px] pe-11`}
                  />
                  <span className="pointer-events-none absolute end-4 top-[13px] text-[15px] font-normal text-slate">cm</span>
                </span>
              </label>
            ))}
          </div>
          <label className="flex items-center gap-2.5 text-[16px]">
            <input type="checkbox" checked={noSize} onChange={(e) => setNoSize(e.target.checked)} className="size-5 accent-black" />
            {t.storyNoDims}
          </label>
        </fieldset>

        {/* 5. What story cards look like, then the upload button underneath. */}
        <section className="flex flex-col items-center gap-3 text-center">
          <h2 className={heading}>{t.stories}</h2>
          <p className="m-0 text-[17px] text-slate">{t.storiesSub}</p>
          <StoryCarousel />
        </section>

        <Button onClick={onUpload} disabled={busy || sketching} className="w-full">
          {busy ? t.making : t.uploadStory}
        </Button>
      </div>

      <AnimatePresence>{signedOut && <SignUpPrompt next="/upload/story" onClose={leave} title={t.signUpToMake(t.makeCards.story.name)} />}</AnimatePresence>
    </div>
  );
}
