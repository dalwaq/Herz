import { motion } from "framer-motion";
import { useLang } from "../i18n";
import { SOUNDTRACK } from "../lib/links";
import { Arrow } from "../components/ui";

/** Music note, as on the live feed's Soundtrack link. */
function Note() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 18V6l11-2v12" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="17" cy="16" r="3" />
    </svg>
  );
}

function Listen() {
  const { t } = useLang();
  return (
    <motion.a
      href={SOUNDTRACK}
      target="_blank"
      rel="noopener"
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.97 }}
      className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-black px-7 text-[17px] font-semibold text-white"
    >
      <Note />
      {t.aboutPage.listen}
      <Arrow />
    </motion.a>
  );
}

/** What 7erz means, what its logo says, and where to find the soundtracks. */
export function About() {
  const { t, lang } = useLang();
  const a = t.aboutPage;
  return (
    <motion.article
      key={lang}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="mx-auto flex max-w-[720px] flex-col gap-9 px-5 pt-8 pb-16 sm:px-10 sm:pt-12"
    >
      <header className="flex flex-col items-center gap-5 text-center">
        {/* The 7erz logo: a brick heart over an architect's sketch, a lock at its centre, a soundwave for a key. */}
        <motion.img
          src="/img/about-heart.webp"
          alt={a.logoAlt}
          width={1200}
          height={900}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="h-auto w-full max-w-[440px]"
        />
        <h1 className="m-0 text-[28px] font-semibold sm:text-4xl">{t.about}</h1>
        <p className="m-0 text-[19px] leading-relaxed text-slate">
          <b className="text-ink">{a.word}</b>
          {a.say && <i className="ms-1.5">{a.say}</i>}
          <span aria-hidden="true" className="mx-2">·</span>
          {a.meaning}
        </p>
      </header>

      <div className="flex flex-col gap-4">
        {a.parts.map((p, i) => (
          <motion.section
            key={p.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className="rounded-3xl border border-field p-5 sm:p-7"
          >
            <p className="m-0 text-[17px] leading-relaxed text-slate">
              <b className="text-ink">{p.title}</b> {p.text}
            </p>
          </motion.section>
        ))}
      </div>

      <p className="m-0 text-center text-2xl leading-snug font-semibold sm:text-[28px]">{a.tagline}</p>

      <div className="flex flex-col gap-4">
        {a.body.map((para) => (
          <p key={para} className="m-0 text-[17px] leading-relaxed text-slate">{para}</p>
        ))}
      </div>

      <div className="flex justify-center">
        <Listen />
      </div>
    </motion.article>
  );
}
