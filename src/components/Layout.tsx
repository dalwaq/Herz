import { AnimatePresence, motion } from "framer-motion";
import { Link, NavLink, useLocation, useOutlet } from "react-router-dom";
import { useLang, type Lang } from "../i18n";
import { Heart } from "./Heart";
import { BalanceButton } from "./Lollipops";

function LangSwitch() {
  const { lang, setLang, t } = useLang();
  const opts: [Lang, string][] = [["en", "EN"], ["ar", "ع"]];
  return (
    <div role="group" aria-label={t.language} className="relative flex rounded-full border border-field p-[3px]">
      {opts.map(([l, label]) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={`relative z-10 h-8 min-w-[38px] rounded-full px-2 text-sm transition-colors ${lang === l ? "font-semibold text-white" : "text-slate"}`}
        >
          {lang === l && (
            <motion.span layoutId="lang-pill" className="absolute inset-0 -z-10 rounded-full bg-black" transition={{ type: "spring", stiffness: 500, damping: 35 }} />
          )}
          {label}
        </button>
      ))}
    </div>
  );
}

function NavItem({ to, children, also = [] }: { to: string; children: string; also?: string[] }) {
  const { pathname } = useLocation();
  const active = pathname === to || also.some((p) => pathname.startsWith(p));
  return (
    <Link to={to} aria-current={active ? "page" : undefined} className={`relative px-1 py-2.5 text-base ${active ? "font-semibold text-ink" : "text-slate hover:text-ink"}`}>
      {children}
      {active && <motion.span layoutId="nav-underline" className="absolute inset-x-0 bottom-0 h-0.5 bg-ink" />}
    </Link>
  );
}

export function Layout() {
  const { t } = useLang();
  const location = useLocation();
  const outlet = useOutlet();
  return (
    <div className="flex min-h-dvh flex-col">
      <div className="bg-sage px-3 py-1.5 text-center text-[13px] text-white">{t.note}</div>
      <div className="flex justify-center pt-5 pb-1">
        <Link to="/feed" aria-label={t.home}>
          <Heart beatKey={location.pathname} />
        </Link>
      </div>
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 border-b border-line px-5 py-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:px-10 sm:py-3.5">
        <div className="justify-self-start">
          <NavLink to="/login" className={({ isActive }) => `px-1.5 py-2.5 text-[15px] font-medium ${isActive ? "text-ink underline underline-offset-4" : "text-slate"}`}>
            {t.login}
          </NavLink>
        </div>
        <nav aria-label="Main" className="col-span-full row-start-2 flex flex-wrap justify-center gap-[18px] sm:col-span-1 sm:row-start-auto sm:gap-7">
          <NavItem to="/feed" also={["/sticker"]}>{t.feed}</NavItem>
          <NavItem to="/story">{t.story}</NavItem>
          <NavItem to="/upload" also={["/create", "/print"]}>{t.create}</NavItem>
        </nav>
        <div className="flex items-center gap-2.5 justify-self-end">
          <BalanceButton />
          <LangSwitch />
        </div>
      </header>
      <main className="flex-1">
        <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo(0, 0)}>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {outlet}
          </motion.div>
        </AnimatePresence>
      </main>
      <footer className="px-5 py-8 text-center text-[13px] text-[#8a8ea6]">{t.footer}</footer>
    </div>
  );
}
