import { AnimatePresence, motion } from "framer-motion";
import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { useEffect } from "react";
import { api } from "../../convex/_generated/api";
import { Link, NavLink, useLocation, useOutlet } from "react-router-dom";
import { useLang, type Lang } from "../i18n";
import { guestId } from "../lib/guest";
import { Heart } from "./Heart";
import { BalanceButton } from "./Lollipops";
import { useToast } from "./Toast";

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

/** Log in when signed out; log out when signed in. */
function AccountLink() {
  const { t } = useLang();
  const toast = useToast();
  const { isAuthenticated } = useConvexAuth();
  const { signOut } = useAuthActions();
  if (isAuthenticated) {
    return (
      <button onClick={() => void signOut().then(() => toast(t.loggedOut))} className="px-1.5 py-2.5 text-[15px] font-medium text-slate hover:text-ink">
        {t.logout}
      </button>
    );
  }
  return (
    <NavLink to="/login" className={({ isActive }) => `px-1.5 py-2.5 text-[15px] font-medium ${isActive ? "text-ink underline underline-offset-4" : "text-slate"}`}>
      {t.login}
    </NavLink>
  );
}

/** Review, Accounts and Stats, shown only to admins. */
function AdminLinks() {
  const { t } = useLang();
  const { isAuthenticated } = useConvexAuth();
  const me = useQuery(api.users.me, isAuthenticated ? {} : "skip");
  if (!me?.isAdmin) return null;
  return (
    <>
      <NavItem to="/review">{t.reviewNav}</NavItem>
      <NavItem to="/accounts">{t.accountsTitle}</NavItem>
      <NavItem to="/stats">{t.statsTitle}</NavItem>
    </>
  );
}

const VISITED = "herz.visited";

/** Counts this browser tab's visit once, after sign-in has loaded so admins can be left out. */
function useCountVisit() {
  const { isLoading } = useConvexAuth();
  const record = useMutation(api.visits.record);
  useEffect(() => {
    if (isLoading || sessionStorage.getItem(VISITED)) return;
    sessionStorage.setItem(VISITED, "1");
    record({ guestId }).catch(() => sessionStorage.removeItem(VISITED));
  }, [isLoading, record]);
}

export function Layout() {
  const { t } = useLang();
  useCountVisit();
  const location = useLocation();
  const outlet = useOutlet();
  return (
    <div className="flex min-h-dvh flex-col">
      <div className="bg-sage px-3 py-1.5 text-center text-[13px] text-white">{t.note}</div>
      {/* Top line: log in, the heart in the middle, language switch. */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-4 px-4 pt-5 pb-1 sm:px-10">
        <div className="justify-self-start">
          <AccountLink />
        </div>
        {/* The heart is the way to the live feed; there is no separate Live feed tab. */}
        <Link to="/feed" aria-label={t.home}>
          <Heart beatKey={location.pathname} />
        </Link>
        <div className="justify-self-end">
          <LangSwitch />
        </div>
      </div>
      {/* Page links in the middle, lollipops on the far side. */}
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 border-b border-line px-4 py-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:gap-x-4 sm:px-10 sm:py-3.5">
        <div className="hidden sm:block" aria-hidden="true" />
        <nav aria-label="Main" className="flex flex-wrap justify-center gap-x-3 sm:gap-x-7">
          <NavItem to="/upload" also={["/create", "/print"]}>{t.create}</NavItem>
          <NavItem to="/originals" also={["/originals/"]}>{t.originals}</NavItem>
          <NavItem to="/story">{t.story}</NavItem>
          <NavItem to="/about">{t.about}</NavItem>
          <AdminLinks />
        </nav>
        <div className="justify-self-end">
          <BalanceButton />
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
