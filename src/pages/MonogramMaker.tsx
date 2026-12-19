import { AnimatePresence, motion } from "framer-motion";
import { useAction, useMutation } from "convex/react";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { MONOGRAM_LETTERS, NO_STYLE_VIBE, isFree, monogramLetters, type MonogramLetter } from "../../convex/catalog";
import { useLang } from "../i18n";
import { cropPhoto } from "../lib/cropPhoto";
import { errorMessage } from "../lib/errors";
import { guestId } from "../lib/guest";
import { useLollipops } from "../components/Lollipops";
import { SignUpPrompt } from "../components/SignUpPrompt";
import { useToast } from "../components/Toast";
import { BackButton, Button } from "../components/ui";
import { useAccess } from "./Upload";

const PRODUCT = "mono-10";
const EXAMPLE = "/img/monograms/embossed.webp";
const field = "box-border rounded-[25px] border border-[#777e6f] bg-moss px-5 text-base text-ink placeholder:text-[#5f6656]";

/**
 * The two Arabic letters typed plainly, black on white and close enough to touch, for the AI to
 * redraw as one monogram. Arabic reads right to left, so the first letter goes on the right.
 */
async function typeLetters([a, b]: [MonogramLetter, MonogramLetter]): Promise<Blob> {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = "#000";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `bold 420px "Noto Kufi Arabic", "Noto Naskh Arabic", "Geeza Pro", "Segoe UI", sans-serif`;
  ctx.fillText(a.letter, size * 0.6, size / 2);
  ctx.fillText(b.letter, size * 0.4, size / 2);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
  if (!blob) throw new Error("letters couldn't be drawn");
  return blob;
}

/**
 * The Monogram page (/upload/monogram): type two letters and the AI draws them merged into one
 * embossed monogram. They can draw it again until they like it, then keep it.
 */
export function MonogramMaker() {
  const { t } = useLang();
  const navigate = useNavigate();
  const toast = useToast();
  const { signedOut, canAfford, openLollipops } = useAccess();
  const { balance, unlocked } = useLollipops();
  const draw = useAction(api.styles.drawMonogram);
  const generateUploadUrl = useMutation(api.stickers.generateUploadUrl);
  const create = useMutation(api.stickers.create);

  const [input, setInput] = useState("");
  const [tried, setTried] = useState(false);
  const [drawing, setDrawing] = useState(false);
  const [saving, setSaving] = useState(false);
  // The latest drawing, and the letters it was drawn from.
  const [result, setResult] = useState<{ blob: Blob; url: string; letters: string } | null>(null);
  const letters = monogramLetters(input);
  // New letters need a new drawing.
  function change(value: string) {
    setInput(value);
    setResult(null);
  }

  useEffect(() => () => {
    if (result) URL.revokeObjectURL(result.url);
  }, [result]);

  // Unlocked from its card on the Create page, like the greeting cards. Signed in but not unlocked
  // (a direct link): back there, with the lollipop pop-up when there aren't enough to unlock it.
  const locked = !signedOut && balance !== undefined && !isFree(PRODUCT) && !unlocked.includes(PRODUCT);
  const short = !canAfford(PRODUCT);
  useEffect(() => {
    if (!locked) return;
    if (short) openLollipops();
    navigate("/upload", { replace: true });
  }, [locked, short, openLollipops, navigate]);
  const leave = useCallback(() => navigate("/upload"), [navigate]);
  if (locked) return null;

  async function onDraw() {
    setTried(true);
    if (!letters || drawing) return;
    setDrawing(true);
    try {
      const typed = await typeLetters(letters);
      const pair = `${letters[0].letter} ${letters[1].letter}`;
      const bytes = await draw({ guestId, letters: pair, photo: await typed.arrayBuffer() });
      // Saved at the monogram's exact print size (10 × 10 cm), like every other piece.
      const blob = await cropPhoto(new Blob([bytes]), PRODUCT);
      if (!blob) throw new Error("monogram unreadable");
      setResult({ blob, url: URL.createObjectURL(blob), letters: pair });
    } catch (err) {
      toast(errorMessage(err, t.error));
    } finally {
      setDrawing(false);
    }
  }

  async function onKeep() {
    if (!result || saving) return;
    setSaving(true);
    try {
      const url = await generateUploadUrl({ guestId });
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": result.blob.type }, body: result.blob });
      if (!res.ok) throw new Error("upload failed");
      const { storageId } = (await res.json()) as { storageId: Id<"_storage"> };
      const id = await create({
        guestId,
        photo: storageId,
        product: PRODUCT,
        occasion: "justBecause",
        vibe: NO_STYLE_VIBE,
        // The letters are drawn into the picture; kept here as its description.
        text: result.letters,
        info: "",
        captioned: true,
      });
      navigate(`/sticker/${id}`, { state: { fresh: true } });
    } catch (err) {
      toast(errorMessage(err, t.error));
      setSaving(false);
    }
  }

  const busy = drawing || saving;
  return (
    <div className="mx-auto flex max-w-[860px] flex-col gap-8 px-5 pt-6 pb-12 sm:px-10">
      <BackButton to="/upload" />
      <div>
        <h1 className="m-0 text-[28px] font-semibold sm:text-4xl">{t.makeCards.monogram.name}</h1>
        <p className="mt-2 text-[17px] leading-relaxed text-slate">{t.monoHint}</p>
      </div>

      <form
        className="flex flex-col gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void onDraw();
        }}
      >
        <label htmlFor="mono-letters" className="text-xl font-semibold sm:text-2xl">{t.monoLetters}</label>
        <input
          id="mono-letters"
          value={input}
          maxLength={8}
          autoComplete="off"
          aria-invalid={tried && !letters ? true : undefined}
          aria-describedby={tried && !letters ? "mono-error" : undefined}
          dir="rtl"
          lang="ar"
          onChange={(e) => change(e.target.value)}
          placeholder={t.monoLettersPh}
          className={`${field} h-[60px] max-w-[260px] text-center text-2xl font-semibold tracking-[0.15em] placeholder:text-lg placeholder:font-normal placeholder:tracking-normal`}
        />
        {tried && !letters && <p id="mono-error" role="alert" className="m-0 text-wine">{t.monoNeedTwo}</p>}
        {/* Tap to type, for keyboards without Arabic. */}
        <div role="group" aria-label={t.monoPad} dir="rtl" className="mt-2 flex max-w-[520px] flex-wrap gap-1.5">
          {MONOGRAM_LETTERS.map((l) => (
            <button
              key={l.letter}
              type="button"
              aria-label={l.name}
              onClick={() => change((monogramLetters(input)?.length === 2 ? "" : input.trim()) + l.letter)}
              className="flex size-10 items-center justify-center rounded-xl border border-field bg-white text-xl font-semibold transition-colors hover:bg-moss"
            >
              {l.letter}
            </button>
          ))}
          <button type="button" onClick={() => change("")} className="h-10 rounded-xl border border-field bg-white px-3 text-[15px] font-medium hover:bg-moss">
            {t.monoClear}
          </button>
        </div>
      </form>

      {/* The example until they've drawn their own, then their monogram. */}
      <div className="relative flex h-[340px] items-center justify-center overflow-hidden rounded-3xl bg-moss p-6 sm:h-[420px]">
        <AnimatePresence mode="wait">
          <motion.img
            key={result?.url ?? EXAMPLE}
            src={result?.url ?? EXAMPLE}
            alt={result ? t.monoPreviewAlt : t.monoExampleAlt}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: drawing ? 0.35 : 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="max-h-full max-w-full rounded-xl object-contain shadow-[0_10px_30px_rgba(21,21,42,.12)]"
          />
        </AnimatePresence>
        {drawing && (
          <p role="status" className="absolute inset-x-6 bottom-6 m-0 rounded-full bg-white/90 px-4 py-2 text-center text-[15px] font-medium">
            {t.monoDrawing}
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        {result ? (
          <>
            <Button onClick={onKeep} disabled={busy}>{saving ? t.making : t.monoKeep}</Button>
            <Button variant="secondary" onClick={onDraw} disabled={busy}>{t.monoAgain}</Button>
          </>
        ) : (
          <Button onClick={onDraw} disabled={busy} className="w-full">{drawing ? t.monoDrawing : t.monoDraw}</Button>
        )}
      </div>

      <AnimatePresence>{signedOut && <SignUpPrompt next="/upload/monogram" onClose={leave} title={t.signUpToMake(t.makeCards.monogram.name)} />}</AnimatePresence>
    </div>
  );
}
