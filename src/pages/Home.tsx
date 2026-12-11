import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useQuery } from "convex/react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import { isFree, type Product } from "../../convex/catalog";
import { useLang } from "../i18n";
import { LollipopCost } from "../components/Lollipops";
import { guestId } from "../lib/guest";
import { StickerArt } from "../components/StickerArt";
import { ARTISTS } from "../lib/artists";
import { Arrow, ButtonLink } from "../components/ui";

const SPOTIFY = "https://open.spotify.com/playlist/2K57uMKRo5NxNnyZwYrZ0z?si=91e8bd2e56f843ff";
const SHOP = "https://storyofspace.myshopify.com";

/** The founders' first stickers, shown until (and alongside) what people share. */
const STARTERS = [
  { src: "/img/sticker-1.webp", en: "No. 1 stress deterrent", ar: "رقم ١ لتخفيف التوتر" },
  { src: "/img/sticker-2.webp", en: "Panda in a supermarket", ar: "باندا في السوبرماركت" },
];

/** The templates offered under Create on the live feed, each shown with an example. */
const MAKE = [
  { key: "sticker", product: "sticker", art: <StickerArt circle product="sticker" src="/img/sticker-1.webp" alt="" scale={0.65} /> },
  { key: "postcard", product: "pc-a6", art: <StickerArt product="pc-a6" src="/img/sticker-panda.png" alt="" scale={0.62} /> },
  {
    key: "story",
    product: "pc-story",
    art: (
      <StickerArt
        product="pc-story"
        src="/img/artists/dq/dq-5.jpg"
        alt=""
        scale={0.62}
        text="Twenty-three lights"
        story="This started as a single alabaster chandelier. We took it apart and gave every cylinder its own ceiling plate."
        measure="8cm Dia. | 30cm H"
      />
    ),
  },
  { key: "envelope", product: "env-c6", art: <StickerArt product="env-c6" src="/img/story-of-space-hero.png" alt="" scale={0.62} /> },
] as const satisfies readonly { key: string; product: Product; art: React.ReactNode }[];

/** One reel slide: a shared upload or a founders' sticker, both cropped to the same 300px circle. */
const REEL_SCALE = 1.25;

type FeedItem =
  | { key: string; alt: string; to: string; sticker: { product: Product; vibe: number; text: string; url: string; captioned: boolean } }
  | { key: string; alt: string; src: string };

function Reel({ items }: { items: FeedItem[] }) {
  const { t } = useLang();
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (items.length < 2) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setI((n) => (n + 1) % items.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, [items.length]);
  const item = items[i % Math.max(items.length, 1)];
  return (
    <div aria-label={t.liveFeedLabel} className="relative h-80 w-[420px] max-w-full overflow-hidden sm:h-[420px]">
      <AnimatePresence initial={false}>
        {item && (
          <motion.div
            key={item.key}
            className="absolute inset-0 flex items-center justify-center p-4"
            initial={reduce ? { opacity: 0 } : { y: "100%" }}
            animate={reduce ? { opacity: 1 } : { y: "0%" }}
            exit={reduce ? { opacity: 0 } : { y: "-100%" }}
            transition={{ duration: 0.6, ease: [0.65, 0, 0.35, 1] }}
          >
            {"sticker" in item ? (
              <Link to={item.to} className="flex size-full items-center justify-center">
                <StickerArt circle product={item.sticker.product} vibe={item.sticker.vibe} text={item.sticker.text} captioned={item.sticker.captioned} src={item.sticker.url} alt={item.alt} scale={REEL_SCALE} />
              </Link>
            ) : (
              <StickerArt circle product="sticker" src={item.src} alt={item.alt} scale={REEL_SCALE} />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Section({ id, title, sub, children }: { id: string; title: string; sub: string; children: React.ReactNode }) {
  return (
    <motion.section
      id={id}
      className="mx-auto max-w-[1200px] scroll-mt-6 border-t border-line px-5 py-9 sm:px-10 sm:py-12"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <h2 className="mb-2 text-[28px] leading-tight font-semibold sm:text-[32px]">{title}</h2>
      <p className="mb-7 text-[17px] leading-relaxed text-slate">{sub}</p>
      {children}
    </motion.section>
  );
}

export function Home() {
  const { t, lang } = useLang();
  const feed = useQuery(api.stickers.feed);
  const mine = useQuery(api.stickers.mine, { guestId });

  const reelItems: FeedItem[] = useMemo(() => {
    const live = (feed ?? [])
      .filter((s) => s.url)
      .map((s) => ({ key: s._id, alt: s.text || t.occasions[s.occasion], to: `/sticker/${s._id}`, sticker: { product: s.product, vibe: s.vibe, text: s.text, url: s.url!, captioned: s.captioned } }));
    const starters = STARTERS.map((s) => ({ key: s.src, src: s.src, alt: s[lang] }));
    return [...live.slice(0, 8), ...starters];
  }, [feed, lang, t]);

  return (
    <>
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-8 px-5 pt-6 pb-12 sm:gap-14 sm:px-10 sm:pt-10 sm:pb-16">
        <div className="flex min-w-0 flex-[1_1_420px] flex-col items-center gap-3.5 text-center">
          <Reel items={reelItems} />
          <a href={SPOTIFY} target="_blank" rel="noopener" className="flex items-center gap-2 px-3.5 py-2.5 text-[15px] underline underline-offset-4">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 18V6l11-2v12" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" /></svg>
            {t.sound}
          </a>
        </div>
        <div className="flex min-w-0 flex-[1_1_420px] flex-col items-center gap-6 text-center">
          <motion.p
            key={lang}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="m-0 max-w-[480px] text-[19px] leading-relaxed whitespace-pre-line text-slate"
          >
            {t.intro}
          </motion.p>
          <ButtonLink to="/upload">
            {t.upload} <Arrow />
          </ButtonLink>
        </div>
      </div>

      <Section id="create" title={t.createTitle} sub={t.createSub}>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-5">
          {MAKE.map((m, i) => (
            <motion.div key={m.key} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }} whileHover={{ y: -4 }}>
              <Link to={`/upload?make=${m.product}`} className="flex h-full flex-col gap-3 rounded-[20px] border border-field p-5">
                <div aria-hidden="true" className="flex h-[190px] items-center justify-center overflow-hidden rounded-2xl bg-moss p-3">{m.art}</div>
                <div className="flex items-baseline justify-between gap-2">
                  <b className="text-[19px]">{t.makeCards[m.key].name}</b>
                  <span className="text-sm whitespace-nowrap text-slate">{isFree(m.product) ? t.free : <LollipopCost className="text-base font-semibold text-ink" />}</span>
                </div>
                <span className="text-[15px] leading-snug text-slate">{t.makeCards[m.key].desc}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </Section>

      <Section id="artists" title={t.artistsTitle} sub={t.artistsSub}>
        <div className="flex flex-col gap-6">
          {ARTISTS.map((a) => (
            <article key={a.id} className="flex flex-col gap-5 rounded-3xl border border-field p-5 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-2">
                  <h3 className="m-0 text-2xl font-semibold">{a.name}</h3>
                  <p className="m-0 max-w-[640px] text-[17px] leading-relaxed text-slate">{a.bio[lang]}</p>
                </div>
                <ButtonLink to="/upload" variant="secondary">{t.drawInStyle(a.name)} <Arrow /></ButtonLink>
              </div>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
                {a.pieces.map((src, i) => (
                  <motion.div key={src} whileHover={{ scale: 1.03 }} className="aspect-square overflow-hidden rounded-2xl bg-[#faf6ee]">
                    <img src={src} alt={t.pieceAlt(a.name, i + 1)} loading="lazy" className="size-full object-contain p-2 mix-blend-multiply" />
                  </motion.div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </Section>

      {mine && mine.length > 0 && (
        <Section id="library" title={t.libraryTitle} sub={t.librarySub}>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-6">
            {mine.map((s) => (
              <Link key={s._id} to={`/sticker/${s._id}`} className="flex justify-center">
                <StickerArt circle product={s.product} vibe={s.vibe} src={s.url} alt={s.text || t.occasions[s.occasion]} scale={0.7} />
              </Link>
            ))}
          </div>
        </Section>
      )}

      <Section id="story" title={t.story} sub={t.sosSub}>
        <Link to="/story">
          <motion.img whileHover={{ scale: 1.01 }} src="/img/story-of-space-hero.png" alt={t.sosHero} className="block w-full rounded-[20px]" />
        </Link>
        <div className="mt-4 flex justify-end">
          <a href={SHOP} target="_blank" rel="noopener" className="underline underline-offset-4">{t.sosLink}</a>
        </div>
      </Section>
    </>
  );
}
