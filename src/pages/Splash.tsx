import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Heart } from "../components/Heart";
import { useLang } from "../i18n";

/** The first screen: the RAL 9010 white HERZ heart on sage, beating once. The heart opens the live feed. */
export function Splash() {
  const { t } = useLang();
  return (
    <div className="flex min-h-dvh flex-col items-center bg-sage px-6 pb-[72px] text-pure sm:justify-center sm:gap-[100px] sm:py-20">
      <div className="flex-1 sm:hidden" />
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, ease: "easeOut" }}>
        <Link to="/feed" aria-label={t.enter} className="flex p-2 transition-opacity hover:opacity-85 focus-visible:outline-pure">
          <span className="sm:hidden">
            <Heart size={180} color="var(--color-pure)" strokeWidth={6} pulse />
          </span>
          <span className="hidden sm:block">
            <Heart size={280} color="var(--color-pure)" strokeWidth={5} pulse />
          </span>
        </Link>
      </motion.div>
      <div className="flex-1 sm:hidden" />
      <Link
        to="/story"
        className="p-3 font-['Josefin_Sans',sans-serif] text-lg tracking-[3px] [font-variant:small-caps] transition-opacity hover:opacity-85 focus-visible:outline-pure sm:text-[22px] sm:tracking-[4px]"
      >
        {t.splashStory}
      </Link>
    </div>
  );
}
