import { motion, useReducedMotion } from "framer-motion";

export const HEART =
  "M320 210C318 150 270 118 228 122C175 127 135 170 140 225C145 290 220 360 320 445C420 360 495 290 500 225C505 170 465 127 412 122C370 118 322 150 320 210Z";
export const BEAT = "M205 307H275L290 275L320 330L350 235L385 307H435";

/**
 * The HERZ heart. The heartbeat line draws once when a page opens.
 * With `pulse`, the heart also beats once as the line reaches its spike. The beat
 * scales a group inside the SVG, so the lines are redrawn as vectors on every frame
 * instead of stretching a bitmap, and stay crisp.
 */
export function Heart({
  size = 64,
  beatKey,
  color = "var(--color-sage)",
  strokeWidth = 7,
  pulse = false,
}: {
  size?: number;
  beatKey?: string;
  color?: string;
  strokeWidth?: number;
  pulse?: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <svg
      width={size}
      height={(size * 57) / 64}
      viewBox="130 110 385 345"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      shapeRendering="geometricPrecision"
      overflow="visible"
      aria-hidden="true"
    >
      <motion.g
        initial={false}
        animate={pulse && !reduce ? { scale: [1, 1.12, 0.97, 1] } : undefined}
        transition={{ duration: 0.5, times: [0, 0.35, 0.7, 1], ease: "easeOut", delay: 1.0 }}
      >
        <path d={HEART} />
        <motion.path
          key={beatKey}
          d={BEAT}
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.1, ease: "easeInOut", delay: 0.3 }}
        />
      </motion.g>
    </svg>
  );
}
