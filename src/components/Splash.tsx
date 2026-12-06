import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { BEAT, HEART } from "./Heart";

const KEY = "herz-splash-seen";

function firstOpen() {
  try {
    return sessionStorage.getItem(KEY) !== "1";
  } catch {
    return true;
  }
}

/** Opening splash: a RAL 9010 heart on sage beats once, then fades away. Shown once per browser session; a tap skips it. */
export function Splash() {
  const reduce = useReducedMotion();
  const [show, setShow] = useState(firstOpen);

  useEffect(() => {
    if (!show) return;
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {
      /* private mode: the splash just shows again next time */
    }
    const t = setTimeout(() => setShow(false), reduce ? 900 : 2000);
    return () => clearTimeout(t);
  }, [show, reduce]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="splash"
          data-testid="splash"
          aria-hidden="true"
          onClick={() => setShow(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-sage"
          initial={false}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <svg
            className="w-[clamp(120px,32vw,190px)]"
            viewBox="130 110 385 345"
            fill="none"
            stroke="var(--color-pure)"
            strokeWidth={7}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={HEART} />
            <motion.path
              d={BEAT}
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.1, ease: "easeInOut", delay: 0.3 }}
            />
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
