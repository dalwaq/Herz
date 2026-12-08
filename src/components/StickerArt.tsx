import { motion } from "framer-motion";
import { VIBES, type Product } from "../../convex/catalog";

const SHAPES: Record<Product, { w: number; h: number; r: string }> = {
  sticker: { w: 240, h: 240, r: "50%" },
  "pc-a6": { w: 320, h: 227, r: "10px" },
  "pc-5x7": { w: 314, h: 224, r: "10px" },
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
  scale?: number;
  /** Show as a round sticker whatever the template, as the live feed does. */
  circle?: boolean;
};

/** A photo framed in the chosen template, on the chosen vibe colour. */
export function StickerArt({ product, vibe, text, src, alt, scale = 1, circle = false }: Props) {
  const shape = circle ? SHAPES.sticker : SHAPES[product];
  const color = vibe === undefined ? "#fff" : VIBES[vibe]?.color ?? "#dde1d8";
  const isSticker = circle || product === "sticker";
  return (
    <motion.figure
      layout
      className="relative m-0 flex max-w-full flex-col items-center justify-center overflow-hidden"
      style={{
        width: shape.w * scale,
        aspectRatio: `${shape.w} / ${shape.h}`,
        borderRadius: shape.r,
        background: color,
        border: isSticker ? "6px solid #fff" : "1px solid #c9cdc2",
        boxShadow: isSticker ? "0 0 0 1px #b9bfb1, 0 10px 30px rgba(21,21,42,.12)" : "0 10px 30px rgba(21,21,42,.10)",
      }}
      transition={{ type: "spring", stiffness: 260, damping: 28 }}
    >
      {src ? (
        <img src={src} alt={alt} className="absolute inset-0 size-full object-cover" style={vibe === undefined ? undefined : { mixBlendMode: "multiply" }} />
      ) : (
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#555b4e" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-label={alt} role="img"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="M21 15l-5-5L5 21" /></svg>
      )}
      {text && (
        <figcaption
          className="absolute inset-x-3 bottom-[12%] rounded-full bg-white/85 px-3 py-1 text-center font-semibold leading-tight text-ink"
          style={{ fontSize: 15 * scale }}
        >
          {text}
        </figcaption>
      )}
    </motion.figure>
  );
}
