import { motion } from "framer-motion";
import { useConvexAuth, useMutation } from "convex/react";
import { useEffect, useState } from "react";
import { api } from "../../convex/_generated/api";
import { NO_STYLE_VIBE, VIBES, vibeKey, vibeName, vibeUnlockCost } from "../../convex/catalog";
import { useLang } from "../i18n";
import { errorMessage } from "../lib/errors";
import { guestId } from "../lib/guest";
import { PICKABLE_VIBES, STICKER_DEFAULT_VIBE, vibeIcon } from "../lib/styles";
import { useLollipops } from "./Lollipops";
import { useToast } from "./Toast";

/**
 * The style picker: one circle per pickable vibe, with its picture (or colour) and name. Locked
 * styles (vibeUnlockCost) sit at the end, greyed out with their lollipop price (just a lollipop when it costs one): tapping one spends
 * the lollipops and picks it, or opens the lollipop pop-up when there aren't enough.
 */
export function VibePicker({ vibe, onChange }: { vibe: number; onChange: (vibe: number) => void }) {
  const { t, lang } = useLang();
  const { isAuthenticated } = useConvexAuth();
  const { balance, unlockedVibes, open } = useLollipops();
  const unlock = useMutation(api.wallet.unlockVibe);
  const toast = useToast();
  const [unlocking, setUnlocking] = useState(false);
  const isLocked = (i: number) => vibeUnlockCost(i) > 0 && !unlockedVibes.includes(vibeKey(VIBES[i]!.name));

  // Never left on a locked style (say, picked before signing out): fall back to the first free one.
  const lockedNow = balance !== undefined && isLocked(vibe);
  useEffect(() => {
    if (lockedNow) onChange(STICKER_DEFAULT_VIBE);
  }, [lockedNow, onChange]);

  async function pick(i: number) {
    if (!isLocked(i)) return onChange(i);
    if (!isAuthenticated) return toast(t.signUpToUse);
    if (balance === undefined || unlocking) return;
    if (balance < vibeUnlockCost(i)) return open();
    setUnlocking(true);
    try {
      await unlock({ guestId, vibe: i });
      onChange(i);
      toast(t.styleUnlocked(vibeName(VIBES[i]!, lang)));
    } catch (err) {
      toast(errorMessage(err, t.error));
    } finally {
      setUnlocking(false);
    }
  }

  return (
    <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
      <legend className="mb-2.5 p-0 text-lg font-semibold">{t.vibeQ}</legend>
      <div className="flex flex-wrap gap-[18px]">
        {PICKABLE_VIBES.flatMap((i) => { const v = VIBES[i]; return v ? [{ v, i }] : []; }).map(({ v, i }) => {
          const locked = isLocked(i);
          const name = i === NO_STYLE_VIBE ? t.asIs : vibeName(v, lang);
          return (
            <button
              key={v.name}
              type="button"
              onClick={() => void pick(i)}
              aria-pressed={i === vibe}
              aria-label={locked ? t.styleLocked(name, vibeUnlockCost(i)) : undefined}
              className="flex flex-col items-center gap-1.5"
            >
              <span className="relative">
                <motion.span
                  className={`flex size-[60px] items-center justify-center rounded-full text-center text-[11px] leading-tight font-semibold text-[#3a3f5c] ${locked ? "opacity-45 grayscale" : ""}`}
                  style={{
                    background: i === NO_STYLE_VIBE ? "#d9dbe3" : vibeIcon(i) ? `url("${vibeIcon(i)}") center / cover no-repeat ${v.color}` : v.color,
                  }}
                  animate={{
                    boxShadow: i === vibe ? "inset 0 0 0 3px #fff, 0 0 0 2px #111" : "inset 0 0 0 0 #fff, 0 0 0 1px #e2e4ee",
                    scale: i === vibe ? 1.06 : 1,
                  }}
                  whileHover={{ scale: 1.1 }}
                >
                  {i === NO_STYLE_VIBE && t.noStyle}
                </motion.span>
                {locked && (
                  <span
                    aria-hidden="true"
                    className="absolute -end-1.5 -bottom-1 inline-flex items-center gap-0.5 rounded-full bg-[#fbf3f6] px-1.5 py-0.5 text-[12px] font-semibold text-[#3a3f5c] shadow-sm"
                  >
                    {/* A single lollipop is shown on its own, without a "1". */}
                    {vibeUnlockCost(i) > 1 && vibeUnlockCost(i)}
                    <img src="/img/lollipop.png" alt="" className="h-[15px] w-auto" />
                  </span>
                )}
              </span>
              <span className={`text-[13px] ${locked ? "text-slate" : "text-[#3a3f5c]"}`}>{name}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
