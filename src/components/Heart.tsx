import { motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { useEffect } from "react";

/** Height / width of the logo art (public/img/logo-*.webp, 880 x 834). */
const RATIO = 834 / 880;

/**
 * The 7erz logo: a heart built from green bricks with a soundwave through its centre.
 * It beats once when it appears and again whenever `beatKey` changes (the header passes
 * the page path). With `pulse` the beat is stronger and comes a little later, for the splash.
 * Decorative: the link around it carries the accessible name.
 */
export function Heart({ size = 64, beatKey, pulse = false }: { size?: number; beatKey?: string; pulse?: boolean }) {
  const reduce = useReducedMotion();
  const beat = useAnimationControls();
  useEffect(() => {
    if (reduce) return;
    void beat.start({
      scale: pulse ? [1, 1.12, 0.97, 1] : [1, 1.08, 0.98, 1],
      transition: { duration: 0.5, times: [0, 0.35, 0.7, 1], ease: "easeOut", delay: pulse ? 1.0 : 0.3 },
    });
  }, [beat, beatKey, pulse, reduce]);
  return (
    <motion.img
      src="/img/logo-256.webp"
      srcSet="/img/logo-256.webp 256w, /img/logo-880.webp 880w"
      sizes={`${size}px`}
      width={size}
      height={Math.round(size * RATIO)}
      alt=""
      aria-hidden="true"
      draggable={false}
      className="block select-none"
      animate={beat}
    />
  );
}
