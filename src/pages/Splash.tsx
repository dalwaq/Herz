import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MusicHeart } from "../components/MusicHeart";
import { useLang } from "../i18n";
import { CAPTION_FONT } from "../lib/stickerLayout";

/** Seconds of nothing being clicked or typed before the splash points the way. */
const IDLE_SECONDS = 5;
/** Seconds between the heart's note and the story's note. */
const SECOND_NOTE_AFTER = 1.6;
/** Seconds both notes stay up before they go, and the wait starts again. */
const SHOWN_FOR = 4;

/** The first screen: the 7erz logo on its own light bone colour, its music pulsing through the bars, with the story link just below it in sage, in DQ's handwriting (Architects Daughter capitals). The logo opens the live feed. Left alone for a while, little handwritten notes point at the two ways in. */
export function Splash() {
  const { t } = useLang();
  const hint = useIdleHint();
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-12 bg-bone px-6 py-16 text-sage sm:gap-14 sm:py-20">
      <motion.div className="relative" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, ease: "easeOut" }}>
        <Link to="/feed" aria-label={t.enter} className="flex p-2 transition-opacity hover:opacity-85 focus-visible:outline-sage">
          <MusicHeart className="w-[180px] sm:w-[280px]" />
        </Link>
        <AnimatePresence>
          {hint >= 1 && (
            <Note key="heart" text={t.splashHintHeart} className="top-[22%] start-[97%]" arrow="side" />
          )}
        </AnimatePresence>
      </motion.div>
      <div className="relative">
        <Link
          to="/story"
          style={{ fontFamily: CAPTION_FONT }}
          className="block p-3 text-xl tracking-[1.5px] uppercase transition-opacity hover:opacity-85 focus-visible:outline-sage sm:text-[26px] sm:tracking-[2px]"
        >
          {t.splashStory}
        </Link>
        <AnimatePresence>
          {hint >= 2 && <Note key="story" text={t.splashHintStory} className="top-[85%] start-[58%]" arrow="up" />}
        </AnimatePresence>
      </div>
    </div>
  );
}

/**
 * 0 while someone is busy with the page; after IDLE_SECONDS without a click, tap or key, 1 (the
 * note at the heart) and a moment later 2 (the note at the story link too). They stay SHOWN_FOR
 * seconds, then go, and come back after another IDLE_SECONDS left alone. Any click or key hides
 * them and starts the wait again.
 */
function useIdleHint(): number {
  const [step, setStep] = useState(0);
  useEffect(() => {
    let timers: number[] = [];
    const start = () => {
      timers.forEach(clearTimeout);
      setStep(0);
      timers = [
        window.setTimeout(() => setStep(1), IDLE_SECONDS * 1000),
        window.setTimeout(() => setStep(2), (IDLE_SECONDS + SECOND_NOTE_AFTER) * 1000),
        window.setTimeout(start, (IDLE_SECONDS + SECOND_NOTE_AFTER + SHOWN_FOR) * 1000),
      ];
    };
    start();
    window.addEventListener("pointerdown", start);
    window.addEventListener("keydown", start);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("pointerdown", start);
      window.removeEventListener("keydown", start);
    };
  }, []);
  return step;
}

/**
 * A handwritten note with a hand-drawn arrow above it. "side": the note sits beside the heart, its
 * arrow curling up and across to point at the heart's side. "up": the note sits below the story
 * link, its arrow curling up to it. Mirrored in Arabic.
 */
function Note({ text, className, arrow }: { text: string; className: string; arrow: "side" | "up" }) {
  const side = arrow === "side";
  const path = side ? "M50 46 C52 24 34 12 8 14" : "M62 56 C58 34 40 16 12 10";
  const head = side ? "M8 14 l10.8 5.2 M8 14 l10 -6.8" : "M12 10 L25 6 M12 10 L22 20";
  return (
    <motion.div
      aria-hidden="true"
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
      className={`pointer-events-none absolute flex flex-col items-start ${className}`}
    >
      <svg viewBox={side ? "0 0 70 50" : "0 0 70 62"} className={`block w-[52px] rtl:-scale-x-100 sm:w-[70px] ${side ? "h-[37px] sm:h-[50px]" : "h-[46px] sm:h-[62px]"}`} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <motion.path d={path} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, ease: "easeOut" }} />
        <motion.path d={head} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.2, delay: 0.45 }} />
      </svg>
      <motion.span
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.5 }}
        className="block max-w-[96px] text-[15px] leading-snug tracking-[0.5px] uppercase sm:max-w-none sm:whitespace-nowrap sm:text-xl sm:tracking-[1px]"
        style={{ fontFamily: CAPTION_FONT, rotate: side ? "-4deg" : "4deg" }}
      >
        {text}
      </motion.span>
    </motion.div>
  );
}
