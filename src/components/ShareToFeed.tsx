import { motion } from "framer-motion";
import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { useLang } from "../i18n";
import { cropPhoto } from "../lib/cropPhoto";
import { isAcceptedPhoto } from "../lib/draft";
import { errorMessage } from "../lib/errors";
import { guestId } from "../lib/guest";
import { PICKABLE_VIBES } from "../lib/styles";
import { Modal } from "./Modal";
import { StickerArt } from "./StickerArt";
import { useToast } from "./Toast";
import { ButtonLink } from "./ui";

/**
 * "Upload your sticker" on the live feed: send one already in their library for review, or upload
 * a finished sticker from their phone (kept as it is, saved to the library and sent for review).
 * Making a new one is Create's job, not this. Render it inside <AnimatePresence>.
 */
export function ShareToFeed({ onClose }: { onClose: () => void }) {
  const { t } = useLang();
  const toast = useToast();
  const mine = useQuery(api.stickers.mine, { guestId });
  const sendToFeed = useMutation(api.stickers.sendToFeed);
  const generateUploadUrl = useMutation(api.stickers.generateUploadUrl);
  const uploadToFeed = useMutation(api.stickers.uploadToFeed);
  const [view, setView] = useState<"choose" | "library">("choose");
  const [busy, setBusy] = useState<string | null>(null);

  async function send(id: Id<"stickers">) {
    setBusy(id);
    try {
      await sendToFeed({ guestId, id });
      toast(t.sentToast);
      onClose();
    } catch (err) {
      toast(errorMessage(err, t.error));
      setBusy(null);
    }
  }

  async function upload(file: File | undefined) {
    if (!file) return;
    if (!isAcceptedPhoto(file)) return toast(t.badFile);
    setBusy("phone");
    try {
      // Fitted to the round sticker's square like every upload (which also drops location data).
      const photo = await cropPhoto(file, "sticker");
      if (!photo) {
        toast(t.cantCrop);
        setBusy(null);
        return;
      }
      const url = await generateUploadUrl({ guestId });
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": photo.type }, body: photo });
      if (!res.ok) throw new Error("upload failed");
      const { storageId } = (await res.json()) as { storageId: Id<"_storage"> };
      await uploadToFeed({ guestId, photo: storageId, vibe: PICKABLE_VIBES[0] ?? 0 });
      toast(t.sentToast);
      onClose();
    } catch (err) {
      toast(errorMessage(err, t.error));
      setBusy(null);
    }
  }

  const option = "flex w-full items-center gap-4 rounded-2xl border border-field p-4 text-start transition-colors hover:bg-moss";
  return (
    <Modal title={t.shareTitle} onClose={onClose}>
      {view === "choose" ? (
        <>
          <p className="m-0 text-[15px] leading-relaxed text-slate">{t.shareSub}</p>
          <button type="button" onClick={() => setView("library")} disabled={busy !== null} className={option}>
            <OptionIcon d="M4 5h16v14H4zM4 9h16M9 5v4" />
            <span className="flex flex-col gap-0.5">
              <b className="text-[17px]">{t.fromLibrary}</b>
              <span className="text-sm text-slate">{mine === undefined ? t.loading : t.librarySaved(mine.length)}</span>
            </span>
          </button>
          <input
            id="share-photo"
            type="file"
            accept="image/jpeg,image/png,image/heic,image/heif,image/webp,.heic,.heif"
            className="sr-only"
            disabled={busy !== null}
            onChange={(e) => {
              void upload(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <label htmlFor="share-photo" aria-disabled={busy !== null || undefined} className={`${option} cursor-pointer ${busy !== null ? "pointer-events-none opacity-60" : ""}`}>
            <OptionIcon d="M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM11 18h2" />
            <span className="flex flex-col gap-0.5">
              <b className="text-[17px]">{busy === "phone" ? t.uploadingSticker : t.fromPhone}</b>
              <span className="text-sm text-slate">{t.fromPhoneSub}</span>
            </span>
          </label>
        </>
      ) : (
        <>
          <button type="button" onClick={() => setView("choose")} className="self-start text-[15px] underline underline-offset-4">
            {t.back}
          </button>
          {mine === undefined ? (
            <p className="m-0 text-slate">{t.loading}</p>
          ) : mine.length === 0 ? (
            <div className="flex flex-col items-start gap-3">
              <p className="m-0 text-[15px] text-slate">{t.libraryEmpty}</p>
              <ButtonLink to="/upload/sticker" onClick={onClose}>{t.makeSticker}</ButtonLink>
            </div>
          ) : (
            <>
              <p className="m-0 text-[15px] text-slate">{t.pickToSend}</p>
              <ul className="m-0 grid max-h-[50vh] list-none grid-cols-3 gap-3 overflow-y-auto p-0">
                {mine.map((s) => {
                  const done = s.sent;
                  return (
                    <li key={s._id}>
                      <motion.button
                        type="button"
                        onClick={() => void send(s._id)}
                        disabled={busy !== null || done}
                        whileTap={done ? undefined : { scale: 0.95 }}
                        className="flex w-full flex-col items-center gap-1 rounded-2xl p-1 disabled:cursor-default"
                      >
                        <span className={`flex size-[112px] items-center justify-center overflow-hidden ${done ? "opacity-45" : ""}`}>
                          {s.product === "sticker" ? (
                            <span className="scale-50">
                              <StickerArt circle product="sticker" vibe={s.vibe} text={s.text} captioned={s.captioned} src={s.url} alt={s.text || t.occasions[s.occasion]} />
                            </span>
                          ) : (
                            <img src={s.url ?? undefined} alt={s.text || t.occasions[s.occasion]} className="max-h-full max-w-full rounded-md object-contain" />
                          )}
                        </span>
                        <span className="text-[13px] font-semibold">
                          {busy === s._id ? t.loading : s.approved ? `✓ ${t.onFeed}` : done ? `✓ ${t.shared}` : t.sendThis}
                        </span>
                      </motion.button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </>
      )}
    </Modal>
  );
}

function OptionIcon({ d }: { d: string }) {
  return (
    <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#fbf3f6]">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
    </span>
  );
}
