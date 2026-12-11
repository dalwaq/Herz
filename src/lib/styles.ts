import { VIBES } from "../../convex/catalog";
import { STYLED_VIBES } from "./styledVibes.generated";

/** True when this vibe redraws the photo with AI (its styles/ folder has example images). */
export function isStyled(vibe: number): boolean {
  const name = VIBES[vibe]?.name.toLowerCase();
  return name !== undefined && STYLED_VIBES.includes(name);
}

/**
 * Vibes offered in the picker, as indexes into VIBES (indexes stay stable for saved stickers).
 * Only vibes with example images are shown; the rest are hidden until their styles/ folder has images.
 */
export const PICKABLE_VIBES: readonly number[] = (() => {
  const styled = VIBES.map((_, i) => i).filter(isStyled);
  return styled.length > 0 ? styled : VIBES.map((_, i) => i);
})();
