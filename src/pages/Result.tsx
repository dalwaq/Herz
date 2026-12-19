import { motion } from "framer-motion";
import { useMutation, useQuery } from "convex/react";
import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { DOWNLOAD_COST, NO_STYLE_VIBE, isDigital } from "../../convex/catalog";
import { useLang } from "../i18n";
import { useDraft } from "../lib/draft";
import { errorMessage } from "../lib/errors";
import { guestId } from "../lib/guest";
import { StickerArt } from "../components/StickerArt";
import { isStyled } from "../lib/styles";
import { fetchImage } from "../lib/fetchImage";
import { saveToDevice, storyCardImage } from "../lib/storyCardImage";
import { LollipopCost, useLollipops } from "../components/Lollipops";
import { useToast } from "../components/Toast";
import { Arrow, BackButton, Button, ButtonLink } from "../components/ui";

export function Result() {
  const { id = "" } = useParams();
  const { t } = useLang();
  const toast = useToast();
  const sticker = useQuery(api.stickers.get, { id, guestId });
  const save = useMutation(api.stickers.save);
  const sendToFeed = useMutation(api.stickers.sendToFeed);
  const payDownload = useMutation(api.wallet.payDownload);
  const { balance, open } = useLollipops();
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const { clear } = useDraft();
  const fresh = (useLocation().state as { fresh?: boolean } | null)?.fresh === true;

  // The photo is uploaded now; clear the draft so the next upload starts empty.
  useEffect(() => {
    if (fresh) clear();
  }, [fresh, clear]);

  if (sticker === undefined) return <p className="p-10 text-center text-slate">{t.loading}</p>;
  if (sticker === null) {
    return (
      <div className="flex flex-col items-center gap-5 p-10 text-center">
        <p className="text-lg">{t.notFound}</p>
        <ButtonLink to="/upload">{t.startOver}</ButtonLink>
      </div>
    );
  }

  async function run(fn: typeof save, done: string) {
    setBusy(true);
    try {
      await fn({ guestId, id: id as Id<"stickers"> });
      toast(done);
    } catch (err) {
      toast(errorMessage(err, t.error));
    } finally {
      setBusy(false);
    }
  }

  const alt = sticker.text || t.occasions[sticker.occasion];
  const isStory = sticker.product === "pc-story";
  const digital = isDigital(sticker.product);

  // The finished picture, saved to the phone's photos (the share sheet's "Save Image", or a download
  // on a computer). Story cards are redrawn whole; everything else is the stored picture. It also
  // goes into their library on the site, which "Choose from your library" uses.
  async function onSaveToPhone() {
    if (!sticker) return;
    // A digital greeting card costs a lollipop to send or save, once; after that it's free.
    const toPay = digital && !sticker.downloaded;
    if (toPay && (balance ?? 0) < DOWNLOAD_COST) return open();
    setSaving(true);
    try {
      if (toPay) await payDownload({ guestId, stickerId: sticker._id });
      const blob = isStory
        ? await storyCardImage({ src: sticker.url, title: sticker.text, story: sticker.story, measure: sticker.measure, layout: sticker.layout })
        : sticker.url ? await fetchImage(sticker.url) : null;
      if (!blob) throw new Error("picture couldn't be loaded");
      const fallback = digital ? "greeting-card" : isStory ? "story-card" : "7erz";
      const ext = blob.type === "image/png" ? "png" : blob.type === "image/webp" ? "webp" : "jpg";
      await saveToDevice(blob, `${(sticker.text || fallback).replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").toLowerCase() || fallback}.${ext}`);
      if (!sticker.saved) void save({ guestId, id: sticker._id }).catch(() => undefined);
    } catch (err) {
      toast(errorMessage(err, t.error));
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="mx-auto max-w-[1200px] px-5 pt-6 pb-12 sm:px-10">
      <BackButton to="/feed" />
      <div className="mt-6 flex flex-wrap items-center gap-10 sm:mt-10 sm:gap-14">
        <div className={`flex min-w-0 flex-[1_1_420px] justify-center rounded-3xl p-8 ${sticker.product === "sticker" ? "" : "bg-moss"}`}>
          <motion.div initial={{ scale: 0.6, rotate: -8, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 16 }}>
            <StickerArt product={sticker.product} vibe={sticker.vibe} text={sticker.text} captioned={sticker.captioned} src={sticker.url} alt={alt} scale={1.25} story={sticker.story} measure={sticker.measure} layout={sticker.layout} />
          </motion.div>
        </div>
        <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-4">
          <h1 className="m-0 text-[28px] font-semibold sm:text-4xl">{t.resultTitle}</h1>
          <p className="m-0 text-[17px] text-slate">{t.resultSub}</p>
          {!isStyled(sticker.vibe) && sticker.vibe !== NO_STYLE_VIBE && <p className="m-0 rounded-2xl bg-[#fbf3f6] px-4 py-3 text-sm leading-relaxed text-[#5a3344]">{t.aiSoon}</p>}
          {sticker.mine ? (
            <div className="mt-2 flex flex-col gap-3">
              {/* Private until sent: a moderator then approves it onto the live feed. */}
              <Button variant="secondary" disabled={busy || sticker.sent} onClick={() => run(sendToFeed, t.sentToast)}>
                {sticker.approved ? `✓ ${t.onFeed}` : sticker.sent ? `✓ ${t.shared}` : t.sendToFeed}
              </Button>
              {!sticker.approved && <p className="m-0 text-center text-sm text-slate">{isStory ? t.storyReviewNote : t.reviewNote}</p>}
              <Button variant={digital ? "primary" : "secondary"} disabled={saving} onClick={onSaveToPhone}>
                {saving ? t.savingToPhone : digital ? t.shareCard : t.saveToPhone}
                {digital && !sticker.downloaded && !saving && <LollipopCost n={DOWNLOAD_COST} className="ms-2" />}
              </Button>
              {/* Digital greeting cards are never printed. */}
              {!digital && (
                <ButtonLink to={`/print/${sticker._id}`}>
                  {t.print} <Arrow />
                </ButtonLink>
              )}
            </div>
          ) : (
            <ButtonLink to="/upload" className="mt-2">
              {t.upload} <Arrow />
            </ButtonLink>
          )}
        </div>
      </div>
    </div>
  );
}
