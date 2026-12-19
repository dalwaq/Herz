import { motion } from "framer-motion";
import { useId, useState } from "react";
import { VIBES, type Product, type StoryLayout } from "../../convex/catalog";
import { isStyled } from "../lib/styles";
import { TEMPLATE_PX } from "../lib/cropPhoto";
import { wrapTiles } from "../lib/wrapPattern";
import { StoryCard } from "./StoryCard";
import { ART_FEATHER, CAPTION_FONT, HALO, HALO_WIDTH, INK, LETTER_SPACING, MAX_FONT, MIN_FONT, PAPER, RING_RADIUS, TEXT_RADIUS, TEXT_SPAN, artBox, isRtl } from "../lib/stickerLayout";

/** Cuts an element to a heart, the shape of the 7erz enamel pins. */
const HEART_PATH = "M50 90C20 70 2 52 2 30 2 14 14 3 28 3c9 0 17 5 22 13C55 8 63 3 72 3c14 0 26 11 26 27 0 22-18 40-48 60z";
const HEART_URL = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 92'><path d='${HEART_PATH}'/></svg>`)}")`;
const HEART_MASK = {
  maskImage: HEART_URL,
  WebkitMaskImage: HEART_URL,
  maskSize: "100% 100%",
  WebkitMaskSize: "100% 100%",
  maskRepeat: "no-repeat",
  WebkitMaskRepeat: "no-repeat",
} as const;

/** Every round sticker on the site is this many pixels across, wherever it is shown. */
export const STICKER_SIZE = 220;

const SHAPES: Record<Product, { w: number; h: number; r: string }> = {
  sticker: { w: 240, h: 240, r: "50%" },
  "card-digital": { w: 240, h: 320, r: "10px" },
  "pc-a6": { w: 320, h: 227, r: "10px" },
  "pc-5x7": { w: 314, h: 224, r: "10px" },
  "pc-story": { w: 420, h: 256, r: "0" },
  "ty-a6": { w: 320, h: 227, r: "10px" },
  invite: { w: 320, h: 229, r: "4px" },
  "wed-5x7": { w: 320, h: 229, r: "4px" },
  "baby-5x7": { w: 320, h: 229, r: "4px" },
  "bag-20": { w: 260, h: 260, r: "4px" },
  "mono-10": { w: 240, h: 240, r: "4px" },
  "box-20": { w: 260, h: 260, r: "4px" },
  "biz-card": { w: 300, h: 194, r: "6px" },
  "pin-heart": { w: 240, h: 221, r: "0" },
  "wrap-a2": { w: 240, h: 339, r: "2px" },
  "env-c6": { w: 320, h: 225, r: "6px" },
  "env-a7": { w: 314, h: 227, r: "6px" },
};

type Props = {
  product: Product;
  /** Vibe colour behind the photo; leave out for finished artwork shown on white. */
  vibe?: number;
  text?: string;
  src?: string | null;
  alt: string;
  /** Size of postcards, invitations and envelopes; round stickers are always STICKER_SIZE. */
  scale?: number;
  /** Show as a round sticker whatever the template, as the live feed does. */
  circle?: boolean;
  /** The image already has its caption and ring drawn in (finished styled stickers). */
  captioned?: boolean;
  /** Show the whole picture rather than filling the shape (a ready-made postcard design before it's saved). */
  whole?: boolean;
  /** Story postcards: the story, measurements and layout shown beside or under the sketch. */
  story?: string;
  measure?: string;
  layout?: StoryLayout;
};

/** A photo framed in the chosen template, on the chosen vibe colour. */
export function StickerArt({ product, vibe, text, src, alt, scale = 1, circle = false, captioned = false, whole = false, story, measure, layout }: Props) {
  // Postcards made from a portrait design are portrait cards: the frame turns to match the picture.
  const [tall, setTall] = useState(false);
  if (product === "pc-story" && !circle) {
    return <StoryCard src={src} alt={alt} title={text} story={story} measure={measure} layout={layout} width={SHAPES["pc-story"].w * scale} />;
  }
  if (product === "wrap-a2" && !circle) {
    return <WrapSheet src={src} alt={alt} finished={captioned} width={SHAPES["wrap-a2"].w * scale} />;
  }
  // A digital greeting card is a finished picture (design, greeting and name drawn in), shown whole.
  if (product === "card-digital" && !circle) {
    return (
      <motion.figure layout className="m-0 max-w-full overflow-hidden" style={{ width: SHAPES["card-digital"].w * scale, borderRadius: SHAPES["card-digital"].r, boxShadow: "0 10px 30px rgba(21,21,42,.12)" }}>
        {src && <img src={src} alt={alt} className="block h-auto w-full" />}
      </motion.figure>
    );
  }
  const isSticker = circle || product === "sticker";
  const base = circle ? SHAPES.sticker : SHAPES[product];
  const turned = tall && !isSticker && base.w > base.h;
  const shape = turned ? { ...base, w: base.h, h: base.w } : base;
  // Heart enamel pins: the square design is shown cut to the heart.
  const heart = product === "pin-heart" && !circle;
  // Styled vibes are finished drawings: shown on paper, not tinted with the vibe colour.
  const styled = vibe !== undefined && isStyled(vibe);
  const color = vibe === undefined ? "#fff" : styled ? PAPER : VIBES[vibe]?.color ?? "#dde1d8";
  if (styled && isSticker) {
    return <DrawnSticker text={text} src={src} alt={alt} size={STICKER_SIZE} captioned={captioned} />;
  }
  return (
    <motion.figure
      layout
      className="relative m-0 flex max-w-full flex-col items-center justify-center overflow-hidden"
      style={{
        width: isSticker ? STICKER_SIZE : shape.w * scale,
        aspectRatio: `${shape.w} / ${shape.h}`,
        borderRadius: shape.r,
        background: color,
        border: isSticker ? "6px solid #fff" : heart ? "none" : "1px solid #c9cdc2",
        boxShadow: isSticker ? "0 0 0 1px #b9bfb1, 0 10px 30px rgba(21,21,42,.12)" : heart ? "none" : "0 10px 30px rgba(21,21,42,.10)",
        ...(heart ? HEART_MASK : {}),
      }}
      transition={{ type: "spring", stiffness: 260, damping: 28 }}
    >
      {src ? (
        <img
          src={src}
          alt={alt}
          onLoad={(e) => setTall(e.currentTarget.naturalHeight > e.currentTarget.naturalWidth * 1.05)}
          className={`absolute inset-0 size-full ${whole ? "object-contain" : "object-cover"}`}
          style={vibe === undefined || styled ? undefined : { mixBlendMode: "multiply" }}
        />
      ) : (
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#555b4e" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-label={alt} role="img"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="M21 15l-5-5L5 21" /></svg>
      )}
      {/* Finished pictures (a monogram) already have their words drawn in. */}
      {text && !captioned && (
        <figcaption
          className="absolute inset-x-3 bottom-[12%] rounded-full bg-white/85 px-3 py-1 text-center font-semibold leading-tight text-ink"
          style={{ fontSize: 15 * (isSticker ? STICKER_SIZE / SHAPES.sticker.w : scale) }}
        >
          {text}
        </figcaption>
      )}
    </motion.figure>
  );
}

// Drawn (AI-styled) round stickers: the artwork fills the circle, or with a caption is shrunk to end
// above it. Finished stickers already have the ink ring and caption drawn into the image (see
// lib/finishSticker); before that, the preview lays them out the same way.
const R = 100;
const TEXT_R = R * TEXT_RADIUS;
const ARC_END = { x: TEXT_R * Math.cos(Math.PI / 2 - TEXT_SPAN / 2), y: TEXT_R * Math.sin(Math.PI / 2 - TEXT_SPAN / 2) };
/** Bottom arc, left to right, so letters stand upright. */
const TEXT_ARC = `M ${R - ARC_END.x} ${R + ARC_END.y} A ${TEXT_R} ${TEXT_R} 0 0 0 ${R + ARC_END.x} ${R + ARC_END.y}`;
const TEXT_ROOM = TEXT_R * TEXT_SPAN;
/** Rough width of one capital in Architects Daughter, with the letter spacing, per unit of font size. */
const CHAR_WIDTH = 0.72;
const FADE = `radial-gradient(circle closest-side, #000 ${100 - ART_FEATHER * 100}%, transparent 100%)`;
/** Soft round edge on shrunk artwork, as finishSticker gives it. */
const FEATHER_MASK = { maskImage: FADE, WebkitMaskImage: FADE } as const;

function DrawnSticker({ text, src, alt, size, captioned }: { text?: string; src?: string | null; alt: string; size: number; captioned: boolean }) {
  const arcId = useId();
  const caption = captioned ? "" : text?.trim().toUpperCase() ?? "";
  const chars = [...caption].length;
  const fontSize = chars ? Math.max(R * MIN_FONT, Math.min(R * MAX_FONT, TEXT_ROOM / (chars * CHAR_WIDTH))) : 0;
  // Very long captions are squeezed to fit the arc rather than running off it.
  const squeeze = chars * CHAR_WIDTH * fontSize > TEXT_ROOM;
  // With a caption the picture shrinks inside the circle so the letters don't cover it.
  const box = artBox(fontSize / R, Math.min(TEXT_ROOM, chars * CHAR_WIDTH * fontSize) / TEXT_R);
  const pct = (n: number) => `${n * 100}%`;
  return (
    <motion.figure
      layout
      className="relative m-0 max-w-full overflow-hidden"
      style={{
        width: size,
        aspectRatio: "1 / 1",
        borderRadius: "50%",
        background: PAPER,
        border: "6px solid #fff",
        boxShadow: "0 0 0 1px #b9bfb1, 0 10px 30px rgba(21,21,42,.12)",
      }}
      transition={{ type: "spring", stiffness: 260, damping: 28 }}
    >
      {src ? (
        box.size < 1 ? (
          <img
            src={src}
            alt={alt}
            className="absolute object-cover"
            style={{ left: pct(box.left), top: pct(box.top), width: pct(box.size), height: pct(box.size), ...FEATHER_MASK }}
          />
        ) : (
          <img src={src} alt={alt} className="absolute inset-0 size-full rounded-full object-cover" />
        )
      ) : (
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#555b4e" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="absolute top-1/2 left-1/2 -translate-1/2" aria-label={alt} role="img"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="M21 15l-5-5L5 21" /></svg>
      )}
      {!captioned && (
        <svg viewBox="0 0 200 200" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
          <circle cx={R} cy={R} r={R * RING_RADIUS} fill="none" stroke={INK} strokeWidth="1.1" />
          <circle cx={R + 0.7} cy={R - 0.5} r={R * (RING_RADIUS - 0.006)} fill="none" stroke={INK} strokeWidth="0.5" opacity="0.55" />
          {caption && (
            <>
              <path id={arcId} d={TEXT_ARC} fill="none" />
              {[true, false].map((halo) => (
                <text
                  key={halo ? "halo" : "ink"}
                  fill={halo ? "none" : INK}
                  stroke={halo ? HALO : INK}
                  strokeWidth={fontSize * (halo ? HALO_WIDTH : 0.025)}
                  strokeLinejoin="round"
                  fontSize={fontSize}
                  letterSpacing={`${LETTER_SPACING}em`}
                  direction={isRtl(caption) ? "rtl" : "ltr"}
                  style={{ fontFamily: CAPTION_FONT }}
                >
                  <textPath
                    href={`#${arcId}`}
                    startOffset="50%"
                    textAnchor="middle"
                    {...(squeeze ? { textLength: TEXT_ROOM, lengthAdjust: "spacingAndGlyphs" } : {})}
                  >
                    {caption}
                  </textPath>
                </text>
              ))}
            </>
          )}
        </svg>
      )}
    </motion.figure>
  );
}

/**
 * An A2 wrapping paper sheet. A finished one (or a house design) is shown as it is; before that
 * (`src` is the person's picture) the preview mirror-repeats it the way the printed file will.
 */
export function WrapSheet({ src, alt, finished = false, width }: { src?: string | null; alt: string; finished?: boolean; width: number | string }) {
  const { w, h } = TEMPLATE_PX["wrap-a2"];
  return (
    <motion.figure
      layout
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      className="relative m-0 max-w-full overflow-hidden"
      style={{ width, aspectRatio: `${w} / ${h}`, borderRadius: SHAPES["wrap-a2"].r, background: PAPER, border: "1px solid #c9cdc2", boxShadow: "0 10px 30px rgba(21,21,42,.10)" }}
      transition={{ type: "spring", stiffness: 260, damping: 28 }}
    >
      {src && finished ? (
        <img src={src} alt="" className="absolute inset-0 size-full object-cover" />
      ) : src ? (
        wrapTiles(w, h).map((t, i) => (
          <img
            key={i}
            src={src}
            alt=""
            className="absolute aspect-square object-cover"
            style={{
              left: `${(t.x / w) * 100}%`,
              top: `${(t.y / h) * 100}%`,
              // A hair wider so no hairline gap shows between copies.
              width: `calc(${(t.size / w) * 100}% + 1px)`,
              transform: `scale(${t.flipX ? -1 : 1}, ${t.flipY ? -1 : 1})`,
            }}
          />
        ))
      ) : null}
    </motion.figure>
  );
}
