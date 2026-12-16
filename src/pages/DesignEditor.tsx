import { AnimatePresence } from "framer-motion";
import { useAction } from "convex/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "../../convex/_generated/api";
import { DESIGN_STYLES } from "../../convex/designStyles";
import { Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import type { Product } from "../../convex/catalog";
import { useLang } from "../i18n";
import { isAcceptedPhoto, useDraft } from "../lib/draft";
import { findTemplate } from "../lib/templates";
import { findDesign, type Slot } from "../lib/postcardDesigns";
import { drawDesign, loadDesignFonts, loadImage, missingSpots, type Fills } from "../lib/composeDesign";
import { shrinkPhoto } from "../lib/cropPhoto";
import { errorMessage } from "../lib/errors";
import { guestId } from "../lib/guest";
import { SignUpPrompt } from "../components/SignUpPrompt";
import { Arrow, BackButton, Button } from "../components/ui";
import { useAccess } from "./Upload";

/** The finished design's longer side, in pixels: an A5 postcard at 300 dpi. */
const PRINT_PX = 2480;
/** Preview size, sharp enough for the page without redrawing the full print file on every key. */
const PREVIEW_PX = 1200;

/** What was put in each design, kept while the site is open so going back doesn't lose it. */
const kept = new Map<string, Record<string, File | string>>();
/** A customer picture redrawn by AI in the design's style; `file` says which picture it came from. */
type Styled = { file: string; img: HTMLImageElement };
const keptStyled = new Map<string, Record<string, Styled>>();
const keptAiOff = new Map<string, Record<string, boolean>>();

const fileKey = (f: File) => `${f.name}:${f.size}:${f.lastModified}`;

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

  // AI: each chosen picture is redrawn in the design's style unless the customer switches it off.
  const restyleDesign = useAction(api.styles.restyleDesign);
  const hasStyle = !!id && Object.prototype.hasOwnProperty.call(DESIGN_STYLES, id);
  const [styled, setStyled] = useState<Record<string, Styled>>(() => (id && keptStyled.get(id)) || {});
  const [aiOff, setAiOff] = useState<Record<string, boolean>>(() => (id && keptAiOff.get(id)) || {});
  const [styling, setStyling] = useState<Record<string, boolean>>({});
  const asked = useRef(new Set<string>());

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

  useEffect(() => {
    if (!id) return;
    keptStyled.set(id, styled);
    keptAiOff.set(id, aiOff);
  }, [id, styled, aiOff]);

  // Redraws each chosen picture once (per picture) while AI is on for its spot.
  useEffect(() => {
    if (!design || !hasStyle || signedOut) return;
    for (const slot of design.slots) {
      const file = values[slot.id];
      if (slot.kind !== "photo" || !(file instanceof File) || aiOff[slot.id]) continue;
      const key = `${slot.id}|${fileKey(file)}`;
      if (styled[slot.id]?.file === fileKey(file) || asked.current.has(key)) continue;
      asked.current.add(key);
      setStyling((cur) => ({ ...cur, [slot.id]: true }));
      void (async () => {
        try {
          const small = await shrinkPhoto(file, 1600);
          if (!small) throw new Error("unreadable");
          const bytes = await restyleDesign({ guestId, design: design.id, photo: await small.arrayBuffer() });
          const img = await loadImage(new Blob([bytes]));
          if (!img) throw new Error("styled image unreadable");
          setStyled((cur) => ({ ...cur, [slot.id]: { file: fileKey(file), img } }));
        } catch (err) {
          setError(errorMessage(err, t.styleFailed));
          setAiOff((cur) => ({ ...cur, [slot.id]: true }));
        } finally {
          asked.current.delete(key);
          setStyling(({ [slot.id]: _, ...rest }) => rest);
        }
      })();
    }
  }, [design, hasStyle, signedOut, values, aiOff, styled, restyleDesign, t.styleFailed]);

  const fills = useMemo<Fills>(() => {
    const out: Fills = {};
    for (const slot of design?.slots ?? []) {
      const v = values[slot.id];
      if (slot.kind === "text") out[slot.id] = typeof v === "string" ? v : undefined;
      else if (slot.kind === "logo" && typeof v === "string") out[slot.id] = v;
      else if (v instanceof File) {
        const art = styled[slot.id];
        const useArt = slot.kind === "photo" && hasStyle && !aiOff[slot.id] && art?.file === fileKey(v);
        out[slot.id] = useArt ? art.img : images[slot.id];
      }
    }
    return out;
  }, [design, values, images, styled, aiOff, hasStyle]);

  useEffect(() => {
    if (design && preview.current && base instanceof HTMLImageElement) drawDesign(preview.current, design, base, fills, Math.min(base.naturalWidth, PREVIEW_PX));
  }, [design, base, fills]);

  if (!design) return <Navigate to="/upload/postcard" replace />;
  if (locked) return null;

  const set = (slot: string, value: File | string | undefined) =>
    setValues(({ [slot]: _, ...rest }) => (value === undefined ? rest : { ...rest, [slot]: value }));
  const missing = missingSpots(design, fills);
  const stylingNow = Object.keys(styling).length > 0;

  async function onContinue() {
    if (!design || !(base instanceof HTMLImageElement) || !product || missingSpots(design, fills).length > 0) return;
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
            <div className="relative">
              <canvas
                ref={preview}
                role="img"
                aria-label={design.name[lang]}
                className={`block h-auto max-h-[620px] w-auto max-w-full rounded-[3px] shadow-[0_0_0_1px_#c9cdc2,0_10px_30px_rgba(21,21,42,.12)] ${base ? "" : "invisible"}`}
              />
              {stylingNow && (
                <div role="status" className="absolute inset-0 flex items-center justify-center rounded-[3px] bg-white/70 p-6 text-center text-[15px] font-medium text-ink">
                  {t.stylingPicture}
                </div>
              )}
            </div>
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
                // A new picture starts with AI on again.
                if (v instanceof File) setAiOff(({ [slot.id]: _, ...rest }) => rest);
              }}
              onBadFile={() => setError(t.badFile)}
              ai={
                slot.kind === "photo" && hasStyle && values[slot.id] instanceof File
                  ? {
                      on: !aiOff[slot.id],
                      busy: !!styling[slot.id],
                      done: !aiOff[slot.id] && !!styled[slot.id],
                      toggle: () => {
                        setError(null);
                        setAiOff((cur) => ({ ...cur, [slot.id]: !cur[slot.id] }));
                      },
                      again: () => {
                        setError(null);
                        setStyled(({ [slot.id]: _, ...rest }) => rest);
                      },
                    }
                  : undefined
              }
            />
          ))}
          {error && <p role="alert" className="m-0 text-wine">{error}</p>}
          {missing.length > 0 && <p className="m-0 text-[15px] text-slate">{t.designNeeds(missing.map((s) => s.label[lang]).join(" · "))}</p>}
          <Button onClick={onContinue} disabled={busy || stylingNow || missing.length > 0 || !(base instanceof HTMLImageElement)} className="w-full">
            {t.continue} <Arrow />
          </Button>
        </div>
      </div>
      <AnimatePresence>{signedOut && <SignUpPrompt next={`/upload/postcard/${design.id}`} onClose={leave} title={t.signUpToMake(t.makeCards.postcard.name)} />}</AnimatePresence>
    </div>
  );
}

const field = "box-border h-[50px] w-full rounded-[25px] border border-[#777e6f] bg-moss px-5 text-base text-ink placeholder:text-[#5f6656]";

type Ai = { on: boolean; busy: boolean; done: boolean; toggle: () => void; again: () => void };

/**
 * The control for one spot: a picture button (with the AI switch for pictures), a logo button
 * (with a box to type a name instead, where the design allows), or a box for the words.
 */
function SlotField({ slot, value, onChange, onBadFile, ai }: { slot: Slot; value: File | string | undefined; onChange: (v: File | string | undefined) => void; onBadFile: () => void; ai?: Ai }) {
  const { t, lang } = useLang();
  const inputId = `slot-${slot.id}`;
  if (slot.kind === "text") {
    // Spots holding someone else's words start empty (the design's words as a hint) so they get replaced.
    return (
      <div className="flex flex-col gap-2">
        <label htmlFor={inputId} className="text-lg font-semibold">{slot.label[lang]}</label>
        <input
          id={inputId}
          dir="auto"
          value={typeof value === "string" ? value : slot.required ? "" : slot.text}
          placeholder={slot.required ? slot.text : undefined}
          maxLength={slot.max}
          onChange={(e) => onChange(e.target.value === slot.text || (slot.required && e.target.value === "") ? undefined : e.target.value)}
          className={field}
        />
      </div>
    );
  }
  const chosen = value instanceof File;
  const nameId = `${inputId}-name`;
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
      {ai && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <label className="flex cursor-pointer items-center gap-2 text-[15px]">
            <input type="checkbox" checked={ai.on} disabled={ai.busy} onChange={ai.toggle} className="h-4 w-4 accent-ink" />
            {t.aiStyle}
          </label>
          {ai.done && !ai.busy && (
            <button type="button" onClick={ai.again} className="text-sm underline">
              {t.anotherVersion}
            </button>
          )}
        </div>
      )}
      {slot.kind === "logo" && slot.name && (
        <>
          <label htmlFor={nameId} className="mt-1 text-[15px] text-slate">{t.orTypeName}</label>
          <input
            id={nameId}
            dir="auto"
            value={typeof value === "string" ? value : ""}
            maxLength={slot.name.max}
            onChange={(e) => onChange(e.target.value.trim() === "" ? undefined : e.target.value)}
            className={field}
          />
        </>
      )}
    </div>
  );
}
