import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useQuery } from "convex/react";
import { useEffect, useState, type ReactNode } from "react";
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
  {
    src: "/img/stories/hand-me-up.webp",
    title: { en: "Hand-Me-Up", ar: "إرثٌ يرتقي" },
    alt: {
      en: "Printed story card for Hand-Me-Up: sketches of a drop-leaf cabinet with mashrabiya doors, shown open and folded, above its story, with a punched chevron edge",
      ar: "بطاقة قصة مطبوعة: رسومات لخزانة بجناحين قابلين للطي وأبواب مشربية، مفتوحة ومطوية، فوق قصتها، بحافة مثقوبة",
    },
  },
  {
    src: "/img/stories/the-un-birthday-present.webp",
    title: { en: "The Un-Birthday Present", ar: "هدية عيد اللاميلاد" },
    alt: {
      en: "Printed story card for The Un-Birthday Present: a framed picture of two red brick squares, one set in white mortar and one in black, beside its story, with a punched chevron edge",
      ar: "بطاقة قصة مطبوعة: لوحة مؤطّرة لمربعين من الطوب الأحمر، أحدهما بملاط أبيض والآخر بملاط أسود، بجانب قصتها، بحافة مثقوبة",
    },
  },
] as const;

/** The wall the prototype cards were photographed on, so shared cards sit on the same sage. */
const SAGE = "#aeb59b";

type Slide = { key: string; media: ReactNode; caption?: string; to?: string; label?: string };

/** One story card at a time, sliding in from the left and out to the right, like the sticker reel. */
function StoryReel({ slides, label }: { slides: Slide[]; label: string }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (slides.length < 2 || paused) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setI((n) => (n + 1) % slides.length);
    }, 3000);
    return () => window.clearInterval(id);
  }, [slides.length, paused]);
  const slide = slides[i % Math.max(slides.length, 1)];
  if (!slide) return null;
  return (
    <div
      className="flex w-full max-w-[720px] flex-col items-center gap-2"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div role="region" aria-roledescription="carousel" aria-label={label} className="relative aspect-[1200/804] w-full overflow-hidden" style={{ background: SAGE }}>
        <AnimatePresence initial={false}>
          <motion.div
            key={slide.key}
            className="absolute inset-0 flex items-center justify-center"
            initial={reduce ? { opacity: 0 } : { x: "-100%" }}
            animate={reduce ? { opacity: 1 } : { x: "0%" }}
            exit={reduce ? { opacity: 0 } : { x: "100%" }}
            transition={{ duration: 0.6, ease: [0.65, 0, 0.35, 1] }}
          >
            {slide.to ? (
              <Link to={slide.to} aria-label={slide.label} className="flex size-full items-center justify-center p-[5%]">
                {slide.media}
              </Link>
            ) : (
              slide.media
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <p aria-live="polite" className="m-0 min-h-[1.5em] text-[15px] text-slate">{slide.caption}</p>
    </div>
  );
}

export function Story() {
  const { t, lang } = useLang();
  const stories = useQuery(api.stickers.stories);
  const slides: Slide[] = [
    ...PROTOTYPES.map((p) => ({
      key: p.src,
      caption: p.title[lang],
      media: <img src={p.src} alt={p.alt[lang]} className="block size-full object-cover" />,
    })),
    ...(stories ?? []).map((s) => {
      const label = s.text || t.occasions[s.occasion];
      const isStory = s.product === "pc-story";
      return {
        key: s._id,
        to: `/sticker/${s._id}`,
        label,
        caption: isStory ? undefined : label,
        media: <StickerArt product={s.product} vibe={s.vibe} text={s.text} src={s.url} alt={label} scale={isStory ? 1.54 : 1.1} story={s.story} measure={s.measure} layout={s.layout} />,
      };
    }),
  ];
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
        <StoryReel label={t.stories} slides={slides} />
        <ButtonLink to="/upload?make=pc-story" variant="secondary">{t.uploadStory}</ButtonLink>
      </div>
    </div>
  );
}
