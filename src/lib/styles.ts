import { VIBES } from "../../convex/catalog";
import { STYLED_VIBES } from "./styledVibes.generated";

/** True when this vibe redraws the photo with AI (its styles/ folder has example images). */
export function isStyled(vibe: number): boolean {
  const name = VIBES[vibe]?.name.toLowerCase();
  return name !== undefined && STYLED_VIBES.includes(name);
}
