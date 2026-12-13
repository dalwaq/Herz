import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { MusicHeart } from "../components/MusicHeart";
import { useLang } from "../i18n";
import { CAPTION_FONT } from "../lib/stickerLayout";

/** The first screen: the 7erz logo on its own light bone colour, its music pulsing through the bars, with the story link just below it in sage, in DQ's handwriting (Architects Daughter capitals). The logo opens the live feed. */
export function Splash() {
  const { t } = useLang();
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-12 bg-bone px-6 py-16 text-sage sm:gap-14 sm:py-20">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, ease: "easeOut" }}>
        <Link to="/feed" aria-label={t.enter} className="flex p-2 transition-opacity hover:opacity-85 focus-visible:outline-sage">
          <MusicHeart className="w-[180px] sm:w-[280px]" />
        </Link>
      </motion.div>
      <Link
        to="/story"
        style={{ fontFamily: CAPTION_FONT }}
        className="p-3 text-xl tracking-[1.5px] uppercase transition-opacity hover:opacity-85 focus-visible:outline-sage sm:text-[26px] sm:tracking-[2px]"
      >
        {t.splashStory}
      </Link>
    </div>
  );
}
