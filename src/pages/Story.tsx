import { motion } from "framer-motion";
import { useLang } from "../i18n";
import { StoryCarousel } from "../components/StoryCarousel";
import { BackButton, ButtonLink } from "../components/ui";

const SHOP = "https://storyofspace.myshopify.com";

export function Story() {
  const { t } = useLang();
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
        <StoryCarousel />
        <ButtonLink to="/upload/story" variant="secondary">{t.uploadStory}</ButtonLink>
      </div>
    </div>
  );
}
