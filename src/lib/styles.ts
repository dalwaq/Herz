import { VIBES } from "../../convex/catalog";
import { STYLED_VIBES } from "./styledVibes.generated";

/** True when this vibe redraws the photo with AI (its styles/ folder has example images). */
export function isStyled(vibe: number): boolean {
  const name = VIBES[vibe]?.name.toLowerCase();
  return name !== undefined && STYLED_VIBES.includes(name);
}

/**
 * Pictures shown on a vibe's circle in the picker, keyed by lowercase vibe name (files in public/).
 * The vibe's colour shows behind the picture, and alone if the picture is missing.
 */
const VIBE_ICONS: Partial<Record<string, string>> = { dq: "/img/vibes/dq.webp" };

export function vibeIcon(vibe: number): string | undefined {
  const name = VIBES[vibe]?.name.toLowerCase();
  return name === undefined ? undefined : VIBE_ICONS[name];
}

/**
 * Vibes offered in the picker, as indexes into VIBES (indexes stay stable for saved stickers).
 * Only vibes with example images are shown; the rest are hidden until their styles/ folder has images.
 */
export const PICKABLE_VIBES: readonly number[] = (() => {
  const styled = VIBES.map((_, i) => i).filter(isStyled);
  return styled.length > 0 ? styled : VIBES.map((_, i) => i);
})();

/** The style used when none is picked: only stickers offer the picker, everything else is drawn in this. */
export const DEFAULT_VIBE: number = PICKABLE_VIBES[0] ?? 0;
