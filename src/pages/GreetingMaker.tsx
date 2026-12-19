import { AnimatePresence } from "framer-motion";
import { useMutation } from "convex/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { NO_STYLE_VIBE, isFree, unlockCost } from "../../convex/catalog";
import { useLang } from "../i18n";
import { errorMessage } from "../lib/errors";
import { guestId } from "../lib/guest";
import { GREETINGS, GREETING_DESIGNS, GREETING_FONTS, MAX_NAME, drawGreetingCard, loadGreetingFont, type GreetingDesign } from "../lib/greetingCards";
import { LollipopCost, useLollipops } from "../components/Lollipops";
import { SignUpPrompt } from "../components/SignUpPrompt";
import { useToast } from "../components/Toast";
import { BackButton, Button } from "../components/ui";
import { useAccess } from "./Upload";

/** The greeting choice that writes only the name. */
const NONE = "none";
const PRODUCT = "card-digital";
const field = "box-border rounded-[25px] border border-[#777e6f] bg-moss px-5 text-base text-ink placeholder:text-[#5f6656]";
const picked = "border-black bg-white ring-1 ring-black";
const unpicked = "border-field bg-white";

/** Loads a design's picture; null when it isn't on the site (that design is then left out). */
function loadDesign(d: GreetingDesign): Promise<[string, HTMLImageElement | null]> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve([d.id, img]);
    img.onerror = () => resolve([d.id, null]);
    img.src = d.image;
  });
}

/**
 * The Digital greeting cards page (/upload/greeting): pick a ready-made design, the greeting, a
 * name and a font; the card is drawn in the browser exactly as it will be sent.
 */
export function GreetingMaker() {
  const { t, lang } = useLang();
  const navigate = useNavigate();
  const toast = useToast();
  const { signedOut, canAfford, openLollipops } = useAccess();
  const { balance, unlocked, open } = useLollipops();
  const unlock = useMutation(api.wallet.unlock);
  const generateUploadUrl = useMutation(api.stickers.generateUploadUrl);
  const create = useMutation(api.stickers.create);

  const [images, setImages] = useState<Record<string, HTMLImageElement>>({});
  const [designId, setDesignId] = useState<string | null>(null);
  const [greetingId, setGreetingId] = useState(GREETINGS[0]!.id);
  const [name, setName] = useState("");
  const [fontId, setFontId] = useState(GREETING_FONTS[0]!.id);
  const [fontsReady, setFontsReady] = useState(0);
  const [busy, setBusy] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);

  const designs = GREETING_DESIGNS.filter((d) => images[d.id]);
  const design = designs.find((d) => d.id === designId) ?? designs[0];
  // "None" writes just the name. Designs with their greeting drawn in always use None.
  const inPicture = GREETINGS.find((g) => g.id === design?.fixedGreeting);
  const greeting = inPicture || greetingId === NONE ? null : (GREETINGS.find((g) => g.id === greetingId) ?? GREETINGS[0]!);
  const words = greeting?.text ?? "";
  // The greeting the card carries, written or drawn in: its occasion and description.
  const said = greeting ?? inPicture;
  const sample = (said ?? GREETINGS[0]!).text;
  const font = GREETING_FONTS.find((f) => f.id === fontId) ?? GREETING_FONTS[0]!;

  // The designs that are on the site, in their listed order.
  useEffect(() => {
    let live = true;
    void Promise.all(GREETING_DESIGNS.map(loadDesign)).then((loaded) => {
      if (live) setImages(Object.fromEntries(loaded.filter((e): e is [string, HTMLImageElement] => e[1] !== null)));
    });
    return () => {
      live = false;
    };
  }, []);

  // Every font, so the font buttons show in their own lettering.
  useEffect(() => {
    const sample = GREETINGS.map((g) => g.text).join(" ");
    for (const f of GREETING_FONTS) void loadGreetingFont(f, sample).then(() => setFontsReady((n) => n + 1));
  }, []);

  // The preview, redrawn whenever a choice changes (once the font has the letters it needs).
  useEffect(() => {
    if (!design || !canvas.current) return;
    const img = images[design.id]!;
    let live = true;
    void loadGreetingFont(font, words + name).then(() => {
      if (live && canvas.current) drawGreetingCard(canvas.current, img, design, words, name, font.family);
    });
    return () => {
      live = false;
    };
  }, [design, images, words, name, font, fontsReady]);

  // Signed in without enough lollipops (and not unlocked yet): back to the templates, with the lollipop pop-up.
  const locked = !signedOut && !canAfford(PRODUCT);
  useEffect(() => {
    if (!locked) return;
    openLollipops();
    navigate("/upload", { replace: true });
  }, [locked, openLollipops, navigate]);
  const leave = useCallback(() => navigate("/upload"), [navigate]);
  if (locked) return null;

  const cost = unlockCost(PRODUCT);
  const needsUnlock = !signedOut && balance !== undefined && !isFree(PRODUCT) && !unlocked.includes(PRODUCT);
  const enough = (balance ?? 0) >= cost;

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

  async function onMake() {
    if (needsUnlock || !design || !canvas.current) return;
    setBusy(true);
    try {
      // Drawn again with the font surely loaded, so the saved card matches the preview.
      await loadGreetingFont(font, words + name);
      drawGreetingCard(canvas.current, images[design.id]!, design, words, name, font.family);
      const photo = await new Promise<Blob | null>((resolve) => canvas.current!.toBlob(resolve, "image/jpeg", 0.92));
      if (!photo) throw new Error("card couldn't be drawn");
      const url = await generateUploadUrl({ guestId });
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": photo.type }, body: photo });
      if (!res.ok) throw new Error("upload failed");
      const { storageId } = (await res.json()) as { storageId: Id<"_storage"> };
      const id = await create({
        guestId,
        photo: storageId,
        product: PRODUCT,
        occasion: said?.occasion ?? "justBecause",
        vibe: NO_STYLE_VIBE,
        // The words are drawn into the picture; kept here as its description.
        text: `${said?.text ?? ""} ${name.trim()}`.trim(),
        info: "",
        captioned: true,
      });
      navigate(`/sticker/${id}`, { state: { fresh: true } });
    } catch (err) {
      toast(errorMessage(err, t.error));
      setBusy(false);
    }
  }

  const heading = "m-0 mb-3 p-0 text-xl font-semibold sm:text-2xl";
  return (
    <div className="mx-auto flex max-w-[860px] flex-col gap-8 px-5 pt-6 pb-12 sm:px-10">
      <BackButton to="/upload" />
      <div>
        <h1 className="m-0 text-[28px] font-semibold sm:text-4xl">{t.makeCards.greeting.name}</h1>
        <p className="mt-2 text-[17px] leading-relaxed text-slate">{t.makeCards.greeting.desc}</p>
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
        {/* 1. The design. */}
        <fieldset className="m-0 border-0 p-0">
          <legend className={heading}>{t.greetDesign}</legend>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {designs.map((d) => (
              <button
                key={d.id}
                type="button"
                aria-pressed={d.id === design?.id}
                aria-label={d.name[lang]}
                onClick={() => setDesignId(d.id)}
                className={`overflow-hidden rounded-2xl border-[1.5px] p-1.5 transition-colors ${d.id === design?.id ? picked : unpicked}`}
              >
                <img src={d.image} alt="" className="block w-full rounded-xl" />
              </button>
            ))}
          </div>
        </fieldset>

        {/* 2. The greeting. */}
        <fieldset className="m-0 border-0 p-0">
          <legend className={heading}>{t.greetGreeting}</legend>
          <div className="flex flex-wrap gap-3">
            {GREETINGS.map((g) => (
              <button
                key={g.id}
                type="button"
                aria-pressed={g.id === greeting?.id}
                disabled={!!inPicture}
                onClick={() => setGreetingId(g.id)}
                className={`flex flex-col items-center gap-0.5 rounded-[20px] border-[1.5px] px-5 py-3 transition-colors disabled:opacity-40 ${g.id === greeting?.id ? picked : unpicked}`}
              >
                <span lang="ar" dir="rtl" className="text-xl font-semibold" style={{ fontFamily: `"${font.family}", "Noto Kufi Arabic", sans-serif` }}>{g.text}</span>
                {lang === "en" && <span className="text-[13px] text-slate">{g.label.en}</span>}
              </button>
            ))}
            <button
              type="button"
              aria-pressed={!greeting}
              onClick={() => setGreetingId(NONE)}
              className={`flex items-center rounded-[20px] border-[1.5px] px-5 py-3 text-lg font-semibold transition-colors ${!greeting ? picked : unpicked}`}
            >
              {t.greetNone}
            </button>
          </div>
          {inPicture && <p className="mt-2 mb-0 text-[15px] text-slate">{t.greetInPicture}</p>}
        </fieldset>

        {/* 3. The name. */}
        <div className="flex flex-col gap-2">
          <label htmlFor="greet-name" className="text-xl font-semibold sm:text-2xl">{t.greetName}</label>
          <input id="greet-name" value={name} maxLength={MAX_NAME} onChange={(e) => setName(e.target.value)} placeholder={t.greetNamePh} className={`${field} h-[50px]`} />
        </div>

        {/* 4. The font. */}
        <fieldset className="m-0 border-0 p-0">
          <legend className={heading}>{t.greetFont}</legend>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {GREETING_FONTS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={f.id === font.id}
                aria-label={f.family}
                onClick={() => setFontId(f.id)}
                className={`flex flex-col items-center gap-1 rounded-[20px] border-[1.5px] px-3 py-3 transition-colors ${f.id === font.id ? picked : unpicked}`}
              >
                <span lang="ar" dir="rtl" className="text-2xl leading-normal" style={{ fontFamily: `"${f.family}", sans-serif`, fontWeight: 700 }}>{sample}</span>
                <span className="text-[13px] text-slate">{f.label}</span>
              </button>
            ))}
          </div>
        </fieldset>

        {/* The card as it will be sent. */}
        {design && (
          <div className="flex justify-center rounded-3xl bg-moss p-6">
            <canvas ref={canvas} role="img" aria-label={t.greetPreviewAlt} className="h-auto w-full max-w-[360px] rounded-[10px] shadow-[0_10px_30px_rgba(21,21,42,.12)]" />
          </div>
        )}

        <Button onClick={onMake} disabled={busy || !design} className="w-full">
          {busy ? t.making : t.greetMake}
        </Button>
      </div>

      <AnimatePresence>{signedOut && <SignUpPrompt next="/upload/greeting" onClose={leave} title={t.signUpToMake(t.makeCards.greeting.name)} />}</AnimatePresence>
    </div>
  );
}
