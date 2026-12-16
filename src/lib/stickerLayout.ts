// Shared geometry for drawn (AI-styled) round stickers, as fractions of the circle's radius,
// so the live preview and the finished image put the ring and caption in the same place.
export const PAPER = "#f6f1e6";
export const INK = "#1f1c19";
export const CAPTION_FONT = '"Architects Daughter", "Noto Kufi Arabic", cursive';
/** Hand-drawn ink ring just inside the sticker's edge. */
export const RING_RADIUS = 0.975;
/** Caption baseline, curving along the bottom. */
export const TEXT_RADIUS = 0.88;
/** The caption may use the bottom arc from 160° round to 20°. */
export const TEXT_SPAN = (7 * Math.PI) / 9;
export const MAX_FONT = 0.15;
export const MIN_FONT = 0.08;
export const LETTER_SPACING = 0.06;
/** Soft paper glow behind the caption so it stays readable over busy artwork. */
export const HALO = "rgba(246, 241, 230, 0.7)";
export const HALO_WIDTH = 0.16;

export const isRtl = (text: string) => /[֐-ࣿ]/.test(text);

/** How far the caption reaches in from its baseline (capital height plus half its halo), per unit of font size. */
const CAPTION_DEPTH = 0.75 + HALO_WIDTH / 2;
/** Space kept between the artwork and the caption, as a fraction of the radius. */
const CAPTION_GAP = 0.03;
/** How far above the centre the shrunk artwork reaches (just inside the ring), as a fraction of the radius. */
const ART_TOP = 0.95;
/** Soft round edge on shrunk artwork, as a fraction of its radius, so it fades into its background. */
export const ART_FEATHER = 0.12;

/**
 * Where the artwork goes on a round sticker. Without a caption it fills the circle. With one, the
 * circle keeps its size and the picture becomes a smaller circle, raised to sit just inside the
 * ring at the top and clear of the letters all along the caption, including its ends, which curve
 * up the sides. `font` is the caption's font size as a fraction of the radius (0 for no caption),
 * `span` the angle in radians the caption covers. Returns fractions of the sticker's width.
 */
export function artBox(font: number, span: number): { size: number; left: number; top: number } {
  if (font <= 0) return { size: 1, left: 0, top: 0 };
  // In radii: the letters' inner edge is a circle of radius `inner` round the centre. The art is a
  // circle of radius ART_TOP - lift centred `lift` above the centre; the nearest letters to it are
  // the caption's two ends, at half the span either side of straight down.
  const inner = TEXT_RADIUS - font * CAPTION_DEPTH - CAPTION_GAP;
  const lift = Math.max(0, (ART_TOP ** 2 - inner ** 2) / (2 * (inner * Math.cos(Math.min(span, Math.PI) / 2) + ART_TOP)));
  const size = Math.min(1, ART_TOP - lift);
  return { size, left: (1 - size) / 2, top: (1 - ART_TOP) / 2 };
}
