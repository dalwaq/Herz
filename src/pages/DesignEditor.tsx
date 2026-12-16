import { AnimatePresence } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import type { Product } from "../../convex/catalog";
import { useLang } from "../i18n";
import { isAcceptedPhoto, useDraft } from "../lib/draft";
import { findTemplate } from "../lib/templates";
import { findDesign, type Slot } from "../lib/postcardDesigns";
import { drawDesign, loadDesignFonts, loadImage, type Fills } from "../lib/composeDesign";
import { SignUpPrompt } from "../components/SignUpPrompt";
import { Arrow, BackButton, Button } from "../components/ui";
import { useAccess } from "./Upload";

/** The finished design's longer side, in pixels: an A5 postcard at 300 dpi. */
const PRINT_PX = 2480;
/** Preview size, sharp enough for the page without redrawing the full print file on every key. */
const PREVIEW_PX = 1200;

/** What was put in each design, kept while the site is open so going back doesn't lose it. */
const kept = new Map<string, Record<string, File | string>>();

/** One ready-made postcard design (/upload/postcard/<id>): swap in your own picture, logo and words. */
export function DesignEditor() {
  const { t, lang } = useLang();
  const navigate = useNavigate();
  const { design: id } = useParams();
  const design = findDesign(id);
  const [params] = useSearchParams();
  const { signedOut, canAfford, openLollipops } = useAccess();
  const { pickDesign } = useDraft();
  const sizes: readonly Product[] = findTemplate("postcard")?.products ?? [];
  const product = sizes.find((p) => p === params.get("make") && canAfford(p)) ?? sizes.find(canAfford);
  const locked = !!design && !signedOut && !product;
  useEffect(() => {
    if (!locked) return;
    openLollipops();
    navigate("/upload", { replace: true });
  }, [locked, openLollipops, navigate]);
  const leave = useCallback(() => navigate("/upload/postcard"), [navigate]);

  const [base, setBase] = useState<HTMLImageElement | "missing" | null>(null);
  const [values, setValues] = useState<Record<string, File | string>>(() => (id && kept.get(id)) || {});
  const [images, setImages] = useState<Record<string, HTMLImageElement>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const preview = useRef<HTMLCanvasElement>(null);

  // The design's own picture and fonts.
  useEffect(() => {
    if (!design) return;
    let live = true;
    void Promise.all([loadImage(design.image), loadDesignFonts(design)]).then(([img]) => live && setBase(img ?? "missing"));
    return () => {
      live = false;
    };
  }, [design]);

  // Pictures the customer chose, read once each.
  useEffect(() => {
    if (id) kept.set(id, values);
    for (const [slot, value] of Object.entries(values)) {
      if (!(value instanceof File) || images[slot]?.dataset.file === value.name + value.size) continue;
      void loadImage(value).then((img) => {
        if (!img) {
          setError(t.badFile);
          setValues(({ [slot]: _, ...rest }) => rest);
          return;
        }
        img.dataset.file = value.name + value.size;
        setImages((cur) => ({ ...cur, [slot]: img }));
      });
    }
  }, [id, values, images, t.badFile]);

  const fills = useMemo<Fills>(() => {
    const out: Fills = {};
    for (const slot of design?.slots ?? []) {
      const v = values[slot.id];
      out[slot.id] = slot.kind === "text" ? (typeof v === "string" ? v : undefined) : v instanceof File ? images[slot.id] : undefined;
    }
    return out;
  }, [design, values, images]);

  useEffect(() => {
    if (design && preview.current && base instanceof HTMLImageElement) drawDesign(preview.current, design, base, fills, Math.min(base.naturalWidth, PREVIEW_PX));
  }, [design, base, fills]);

  if (!design) return <Navigate to="/upload/postcard" replace />;
  if (locked) return null;

  const set = (slot: string, value: File | string | undefined) =>
    setValues(({ [slot]: _, ...rest }) => (value === undefined ? rest : { ...rest, [slot]: value }));

  async function onContinue() {
    if (!design || !(base instanceof HTMLImageElement) || !product) return;
    setBusy(true);
    const canvas = document.createElement("canvas");
    const wide = base.naturalWidth >= base.naturalHeight;
    drawDesign(canvas, design, base, fills, wide ? PRINT_PX : (PRINT_PX * base.naturalWidth) / base.naturalHeight);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
    setBusy(false);
    if (!blob) return setError(t.error);
    pickDesign(new File([blob], `${design.id}.jpg`, { type: "image/jpeg" }), design.id);
    navigate(`/create?make=${encodeURIComponent(product)}`);
  }

  return (
    <div className="mx-auto flex max-w-[1100px] flex-col gap-6 px-5 pt-6 pb-12 sm:px-10">
      <BackButton to="/upload/postcard" />
      <div>
        <h1 className="m-0 text-[28px] font-semibold sm:text-4xl">{design.name[lang]}</h1>
        <p className="mt-2 text-[17px] leading-relaxed text-slate">{t.designEditSub}</p>
      </div>
      <div className="flex flex-wrap items-start gap-7 sm:gap-10">
        <div className="flex min-w-0 flex-[1_1_420px] items-center justify-center rounded-3xl bg-moss p-4 sm:p-6">
          {base === "missing" ? (
            <p className="m-0 p-10 text-center text-slate">{t.designMissing}</p>
          ) : (
            <canvas
              ref={preview}
              role="img"
              aria-label={design.name[lang]}
              className={`block h-auto max-h-[620px] w-auto max-w-full rounded-[3px] shadow-[0_0_0_1px_#c9cdc2,0_10px_30px_rgba(21,21,42,.12)] ${base ? "" : "invisible"}`}
            />
          )}
        </div>
        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-5">
          {design.slots.map((slot) => (
            <SlotField
              key={slot.id}
              slot={slot}
              value={values[slot.id]}
              onChange={(v) => {
                setError(null);
                set(slot.id, v);
              }}
              onBadFile={() => setError(t.badFile)}
            />
          ))}
          {error && <p role="alert" className="m-0 text-wine">{error}</p>}
          <Button onClick={onContinue} disabled={busy || !(base instanceof HTMLImageElement)} className="w-full">
            {t.continue} <Arrow />
          </Button>
        </div>
      </div>
      <AnimatePresence>{signedOut && <SignUpPrompt next={`/upload/postcard/${design.id}`} onClose={leave} title={t.signUpToMake(t.makeCards.postcard.name)} />}</AnimatePresence>
    </div>
  );
}

const field = "box-border h-[50px] w-full rounded-[25px] border border-[#777e6f] bg-moss px-5 text-base text-ink placeholder:text-[#5f6656]";

/** The control for one spot: a picture button, or a box for the words (starting from the design's own). */
function SlotField({ slot, value, onChange, onBadFile }: { slot: Slot; value: File | string | undefined; onChange: (v: File | string | undefined) => void; onBadFile: () => void }) {
  const { t, lang } = useLang();
  const inputId = `slot-${slot.id}`;
  if (slot.kind === "text") {
    return (
      <div className="flex flex-col gap-2">
        <label htmlFor={inputId} className="text-lg font-semibold">{slot.label[lang]}</label>
        <input
          id={inputId}
          dir="auto"
          value={typeof value === "string" ? value : slot.text}
          maxLength={slot.max}
          onChange={(e) => onChange(e.target.value === slot.text ? undefined : e.target.value)}
          className={field}
        />
      </div>
    );
  }
  const chosen = value instanceof File;
  return (
    <div className="flex flex-col gap-2">
      <span className="text-lg font-semibold">{slot.label[lang]}</span>
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor={inputId} className="flex h-11 cursor-pointer items-center rounded-full border-[1.5px] border-ink bg-white px-5 text-[15px] font-medium">
          {slot.kind === "logo" ? t.chooseLogo : t.choosePicture}
        </label>
        <input
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/heic,image/heif,image/webp,.heic,.heif"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) (isAcceptedPhoto(file) ? onChange(file) : onBadFile());
          }}
        />
        {chosen && (
          <>
            <span className="max-w-[180px] truncate text-sm text-slate">{(value as File).name}</span>
            <button type="button" onClick={() => onChange(undefined)} className="text-sm underline">
              {t.useOriginal}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
