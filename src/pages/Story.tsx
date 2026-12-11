import { motion } from "framer-motion";
import { useQuery } from "convex/react";
import { Link } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import { useLang } from "../i18n";
import { StickerArt } from "../components/StickerArt";
import { BackButton, ButtonLink } from "../components/ui";

const SHOP = "https://storyofspace.myshopify.com";

/** Photos of the first printed Story postcards, shown ahead of the ones people share. */
const PROTOTYPES = [
  {
    src: "/img/stories/twenty-three-lights.webp",
    title: { en: "Twenty-Three Lights", ar: "ثلاثة وعشرون ضوءاً" },
    alt: {
      en: "Printed story card for Twenty-Three Lights: sketches of an alabaster chandelier taken apart into single pendant lights, above its story, with a punched chevron edge",
      ar: "بطاقة قصة مطبوعة: رسومات لثريا من المرمر فُكّت إلى مصابيح معلّقة منفردة، فوق قصتها، بحافة مثقوبة",
    },
  },
  {
    src: "/img/stories/better-late-than-ugly.webp",
    title: { en: "Better Late Than Ugly", ar: "أن تتأخر خيرٌ من أن تكون قبيحاً" },
    alt: {
      en: "Printed story card for Better Late Than Ugly: a watercolour of a hand-painted ceramic ashtray beside its story, with a punched chevron edge",
      ar: "بطاقة قصة مطبوعة: رسم بالألوان المائية لمنفضة سيراميك مرسومة باليد بجانب قصتها، بحافة مثقوبة",
    },
  },
] as const;

export function Story() {
  const { t, lang } = useLang();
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
        <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-5">
          {PROTOTYPES.map((p, i) => (
            <motion.figure
              key={p.src}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="m-0 flex flex-col items-center gap-2 text-center"
            >
              <img src={p.src} alt={p.alt[lang]} loading="lazy" className="block aspect-[1200/780] w-full object-cover drop-shadow-[0_6px_14px_rgba(21,21,42,0.18)]" />
              <figcaption className="text-[15px] text-slate">{p.title[lang]}</figcaption>
            </motion.figure>
          ))}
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
        <ButtonLink to="/upload?make=pc-story" variant="secondary">{t.uploadStory}</ButtonLink>
      </div>
    </div>
  );
}
