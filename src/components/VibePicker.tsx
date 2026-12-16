import { motion } from "framer-motion";
import { VIBES } from "../../convex/catalog";
import { useLang } from "../i18n";
import { PICKABLE_VIBES, vibeIcon } from "../lib/styles";

/** The style picker: one circle per pickable vibe, with its picture (or colour) and name. */
export function VibePicker({ vibe, onChange }: { vibe: number; onChange: (vibe: number) => void }) {
  const { t } = useLang();
  return (
    <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
      <legend className="mb-2.5 p-0 text-lg font-semibold">{t.vibeQ}</legend>
      <div className="flex flex-wrap gap-[18px]">
        {VIBES.map((v, i) => ({ v, i })).filter(({ i }) => PICKABLE_VIBES.includes(i)).map(({ v, i }) => (
          <button key={v.name} type="button" onClick={() => onChange(i)} aria-pressed={i === vibe} className="flex flex-col items-center gap-1.5">
            <motion.span
              className="block size-[60px] rounded-full"
              style={{ background: vibeIcon(i) ? `url("${vibeIcon(i)}") center / cover no-repeat ${v.color}` : v.color }}
              animate={{
                boxShadow: i === vibe ? "inset 0 0 0 3px #fff, 0 0 0 2px #111" : "inset 0 0 0 0 #fff, 0 0 0 1px #e2e4ee",
                scale: i === vibe ? 1.06 : 1,
              }}
              whileHover={{ scale: 1.1 }}
            />
            <span className="text-[13px] text-[#3a3f5c]">{v.name}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}
