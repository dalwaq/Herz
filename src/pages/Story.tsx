import { motion } from "framer-motion";
import { useQuery } from "convex/react";
import { Link } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import { useLang } from "../i18n";
import { StickerArt } from "../components/StickerArt";
import { BackButton, ButtonLink } from "../components/ui";

const SHOP = "https://storyofspace.myshopify.com";

export function Story() {
  const { t } = useLang();
  const stories = useQuery(api.stickers.stories);
  return (
    <div>
      <div className="mx-auto max-w-[1200px] px-5 pt-6 sm:px-10">
        <BackButton to="/feed" />
      </div>
      <motion.img
        src="/img/story-of-space-hero.png"
        alt={t.sosHero}
        className="mt-6 block h-60 w-full object-cover sm:h-[460px]"
        initial={{ scale: 1.06 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
      />
      <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-6 px-5 py-10 text-center sm:px-10 sm:py-14">
        <h1 className="m-0 text-[28px] font-semibold sm:text-4xl">{t.story}</h1>
        <p className="m-0 max-w-[560px] text-[17px] leading-relaxed text-slate">{t.sosIntro}</p>
        <a href={SHOP} target="_blank" rel="noopener" className="inline-flex h-14 items-center rounded-full bg-black px-7 text-[17px] font-semibold text-white">
          {t.shopNow}
        </a>
        <h2 className="mt-8 mb-0 text-2xl font-semibold">{t.stories}</h2>
        <p className="m-0 text-[17px] text-slate">{t.storiesSub}</p>
        {stories && stories.length === 0 && <p className="m-0 text-[15px] text-slate">{t.storiesEmpty}</p>}
        <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-5">
          {(stories ?? []).map((s, i) => {
            const label = s.text || t.occasions[s.occasion];
            return (
              <motion.div
                key={s._id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: Math.min(i, 8) * 0.05 }}
                whileHover={{ y: -4 }}
              >
                <Link to={`/sticker/${s._id}`} className="flex flex-col items-center gap-2 text-center">
                  <StickerArt product={s.product} vibe={s.vibe} text={s.text} src={s.url} alt={label} scale={s.product === "pc-story" ? 1 : 0.6} story={s.story} measure={s.measure} layout={s.layout} />
                  {s.product !== "pc-story" && <span className="text-[15px] text-slate">{label}</span>}
                </Link>
              </motion.div>
            );
          })}
        </div>
        <ButtonLink to="/upload" variant="secondary">{t.upload}</ButtonLink>
      </div>
    </div>
  );
}
