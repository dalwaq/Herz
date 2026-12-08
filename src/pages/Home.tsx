import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useQuery } from "convex/react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import { LOLLIPOP_PACKS, formatKD, type Product } from "../../convex/catalog";
import { useLang } from "../i18n";
import { guestId } from "../lib/guest";
import { useLollipops } from "../components/Lollipops";
import { StickerArt } from "../components/StickerArt";
import { Arrow, ButtonLink } from "../components/ui";

const SPOTIFY = "https://open.spotify.com/playlist/2K57uMKRo5NxNnyZwYrZ0z?si=91e8bd2e56f843ff";
const SHOP = "https://storyofspace.myshopify.com";

/** The founders' first stickers, shown until (and alongside) what people share. */
const STARTERS = [
  { src: "/img/sticker-1.webp", en: "No. 1 stress deterrent", ar: "رقم ١ لتخفيف التوتر" },
  { src: "/img/sticker-2.webp", en: "Panda in a supermarket", ar: "باندا في السوبرماركت" },
];

/** One reel slide: a shared upload (shown as a circle) or a founders' sticker image. */
/** Every reel slide is the same size: a 300px circle. */
const REEL_SCALE = 1.25;

type FeedItem =
  | { key: string; alt: string; to: string; sticker: { product: Product; vibe: number; text: string; url: string } }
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
                <StickerArt circle product={item.sticker.product} vibe={item.sticker.vibe} text={item.sticker.text} src={item.sticker.url} alt={item.alt} scale={REEL_SCALE} />
              </Link>
            ) : (
              <img src={item.src} alt={item.alt} className="aspect-square object-contain" style={{ width: 240 * REEL_SCALE, maxWidth: "100%" }} />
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
  const { open } = useLollipops();
  const feed = useQuery(api.stickers.feed);
  const mine = useQuery(api.stickers.mine, { guestId });

  const reelItems: FeedItem[] = useMemo(() => {
    const live = (feed ?? [])
      .filter((s) => s.url)
      .map((s) => ({ key: s._id, alt: s.text || t.occasions[s.occasion], to: `/sticker/${s._id}`, sticker: { product: s.product, vibe: s.vibe, text: s.text, url: s.url! } }));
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

      <Section id="stickers" title={t.allTitle} sub={t.allSub}>
        <motion.div layout className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-6">
          <AnimatePresence initial={false}>
            {(feed ?? []).map((s) => (
              <motion.div key={s._id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                <Link to={`/sticker/${s._id}`} className="flex flex-col items-center gap-2 text-center">
                  <StickerArt circle product={s.product} vibe={s.vibe} src={s.url} alt={s.text || t.occasions[s.occasion]} scale={0.7} />
                  <span className="text-[15px] text-slate">{s.text || t.occasions[s.occasion]}</span>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
          {STARTERS.map((s) => (
            <figure key={s.src} className="m-0 text-center">
              <img src={s.src} alt={s[lang]} className="mx-auto block aspect-square object-contain" style={{ width: 240 * 0.7, maxWidth: "100%" }} />
              <figcaption className="mt-2 text-[15px] text-slate">{s[lang]}</figcaption>
            </figure>
          ))}
        </motion.div>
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

      <Section id="lollipops" title={t.lolliTitle} sub={t.lolliSub}>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-5">
          {LOLLIPOP_PACKS.map((p, i) => {
            const popular = "popular" in p && p.popular;
            return (
              <motion.div
                key={p.lollipops}
                whileHover={{ y: -4 }}
                className={`relative flex flex-col items-center gap-2.5 rounded-[20px] p-6 ${popular ? "border-2 border-wine" : "border border-field"}`}
              >
                {popular && <span className="absolute -top-3 rounded-xl bg-wine px-3 py-0.5 text-[13px] text-white">{t.popular}</span>}
                <div className="flex h-24 items-end">
                  {Array.from({ length: i + 1 }, (_, k) => (
                    <img key={k} src="/img/lollipop.png" alt="" className="-mx-3.5 h-24 w-auto max-w-none shrink-0" />
                  ))}
                </div>
                <b className="text-[22px]">{p.lollipops} {t.lollipops}</b>
                <span className="text-[17px] whitespace-nowrap text-slate">{formatKD(p.priceFils)} {t.kd}</span>
                <button onClick={open} className="mt-1.5 h-11 rounded-full border border-black bg-white px-[22px] text-[15px]">
                  {t.buy}
                </button>
              </motion.div>
            );
          })}
        </div>
        <ul className="mt-6 grid list-none gap-2 p-0 text-base text-slate">
          <li>{t.rule1}</li>
          <li>{t.rule2}</li>
        </ul>
      </Section>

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
