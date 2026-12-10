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
