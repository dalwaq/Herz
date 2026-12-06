import { motion, useReducedMotion } from "framer-motion";

export const HEART =
  "M320 210C318 150 270 118 228 122C175 127 135 170 140 225C145 290 220 360 320 445C420 360 495 290 500 225C505 170 465 127 412 122C370 118 322 150 320 210Z";
export const BEAT = "M205 307H275L290 275L320 330L350 235L385 307H435";

/** The HERZ heart. The heartbeat line draws once when a page opens. */
export function Heart({ size = 64, beatKey }: { size?: number; beatKey?: string }) {
  const reduce = useReducedMotion();
  return (
    <svg
      width={size}
      height={(size * 57) / 64}
      viewBox="130 110 385 345"
      fill="none"
      stroke="var(--color-sage)"
      strokeWidth={7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={HEART} />
      <motion.path
        key={beatKey}
        d={BEAT}
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.1, ease: "easeInOut", delay: 0.3 }}
      />
    </svg>
  );
}
