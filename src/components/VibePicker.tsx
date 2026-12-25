import { motion } from "framer-motion";
import { NO_STYLE_VIBE, VIBES, vibeName } from "../../convex/catalog";
import { useLang } from "../i18n";
import { PICKABLE_VIBES, vibeIcon } from "../lib/styles";

/** The style picker: one circle per pickable vibe, with its picture (or colour) and name. */
export function VibePicker({ vibe, onChange }: { vibe: number; onChange: (vibe: number) => void }) {
  const { t, lang } = useLang();
  return (
    <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
      <legend className="mb-2.5 p-0 text-lg font-semibold">{t.vibeQ}</legend>
      <div className="flex flex-wrap gap-[18px]">
        {PICKABLE_VIBES.flatMap((i) => { const v = VIBES[i]; return v ? [{ v, i }] : []; }).map(({ v, i }) => (
          <button key={v.name} type="button" onClick={() => onChange(i)} aria-pressed={i === vibe} className="flex flex-col items-center gap-1.5">
            <motion.span
              className="flex size-[60px] items-center justify-center rounded-full text-center text-[11px] leading-tight font-semibold text-[#3a3f5c]"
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
            <span className="text-[13px] text-[#3a3f5c]">{i === NO_STYLE_VIBE ? t.asIs : vibeName(v, lang)}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}
