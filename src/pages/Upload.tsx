import { AnimatePresence, motion } from "framer-motion";
import { useAction } from "convex/react";
import { useRef, useState, type DragEvent, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import { useLang } from "../i18n";
import { isAcceptedPhoto, useDraft } from "../lib/draft";
import { errorMessage } from "../lib/errors";
import { guestId } from "../lib/guest";
import { Arrow, BackButton, Button } from "../components/ui";

const MAX_IDEA = 300;

export function Upload() {
  const { t } = useLang();
  const navigate = useNavigate();
  // A template picked on the live feed (?make=pc-story) carries on to Create.
  const [params] = useSearchParams();
  const make = params.get("make");
  const { draft, setFile } = useDraft();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const drawSticker = useAction(api.imagine.sticker);
  const [idea, setIdea] = useState("");
  const [drawing, setDrawing] = useState(false);

  function pick(f: File | undefined) {
    if (!f) return;
    if (!isAcceptedPhoto(f)) {
      setError(t.badFile);
      return;
    }
    setError(null);
    setFile(f);
  }

  // Draws a sticker from a description in DQ's style (ImagineArt, on the server), then uses it like an uploaded photo.
  async function onDraw(e: FormEvent) {
    e.preventDefault();
    if (drawing || idea.trim().length < 3) return;
    setDrawing(true);
    setError(null);
    try {
      const bytes = await drawSticker({ guestId, idea });
      setFile(new File([bytes], "herz-sticker.png", { type: "image/png" }), true);
    } catch (err) {
      setError(errorMessage(err, t.error));
    } finally {
      setDrawing(false);
    }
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
        <h1 className="m-0 text-[28px] font-semibold sm:text-4xl">{t.uploadTitle}</h1>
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
      <form onSubmit={onDraw} className="flex flex-col gap-2 rounded-3xl bg-white p-5 shadow-[0_6px_24px_rgba(21,21,42,0.08)]">
        <h2 className="m-0 text-xl font-semibold">{t.orDescribe}</h2>
        <p className="m-0 text-slate">{t.describeSub}</p>
        <label htmlFor="idea" className="sr-only">{t.describeLabel}</label>
        <textarea
          id="idea"
          rows={2}
          value={idea}
          maxLength={MAX_IDEA}
          onChange={(e) => setIdea(e.target.value)}
          placeholder={t.describePh}
          disabled={drawing}
          className="mt-1 box-border resize-y rounded-[20px] border border-[#777e6f] bg-moss px-5 py-3.5 text-base leading-normal text-ink placeholder:text-[#5f6656]"
        />
        <Button type="submit" disabled={drawing || idea.trim().length < 3} className="self-start">
          {drawing ? t.drawing : t.drawIt} {!drawing && <Arrow />}
        </Button>
      </form>
      {error && <p role="alert" className="m-0 text-wine">{error}</p>}
      {draft && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap gap-3">
          <Button onClick={() => navigate(make ? `/create?make=${encodeURIComponent(make)}` : "/create")}>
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
