import { NO_STYLE_VIBE, VIBES, vibeKey } from "../../convex/catalog";
import { STYLED_VIBES } from "./styledVibes.generated";

/** True when this vibe redraws the photo with AI (its styles/ folder has example images). */
export function isStyled(vibe: number): boolean {
  const name = VIBES[vibe]?.name;
  return name !== undefined && STYLED_VIBES.includes(vibeKey(name));
}

/**
 * Pictures shown on a vibe's circle in the picker, keyed by vibeKey (files in public/).
 * The vibe's colour shows behind the picture, and alone if the picture is missing.
 */
const VIBE_ICONS: Partial<Record<string, string>> = {
  dq: "/img/vibes/dq.webp",
  "poetic-beast": "/img/vibes/poetic-beast.webp",
  "boom-boom": "/img/vibes/boom-boom.webp",
  snip: "/img/vibes/snip.webp",
  "two-ink-tuesday": "/img/vibes/two-ink-tuesday.webp",
  "miss-compass": "/img/vibes/miss-compass.webp",
  khait: "/img/vibes/khait.webp",
  "crayon-breakfast": "/img/vibes/crayon-breakfast.webp",
};

export function vibeIcon(vibe: number): string | undefined {
  const name = VIBES[vibe]?.name;
  return name === undefined ? undefined : VIBE_ICONS[vibeKey(name)];
}

/** Vibes with example images (they redraw the photo with AI). */
const STYLED: readonly number[] = VIBES.map((_, i) => i).filter(isStyled);

/**
 * Vibes offered in the picker, as indexes into VIBES (indexes stay stable for saved stickers):
 * the vibes with example images, then "No style" always last; the rest are hidden until their styles/ folder has images.
 */
export const PICKABLE_VIBES: readonly number[] = [
  ...(STYLED.length > 0 ? STYLED : VIBES.map((_, i) => i).filter((i) => i !== NO_STYLE_VIBE)),
  NO_STYLE_VIBE,
];

/** The style used when none is picked: only stickers offer the picker, everything else is drawn in this. */
export const DEFAULT_VIBE: number = STYLED[0] ?? 0;
