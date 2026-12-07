import { motion } from "framer-motion";
import { useState, type FormEvent } from "react";
import { useLang } from "../i18n";
import { useToast } from "../components/Toast";
import { BackButton, Button, ButtonLink } from "../components/ui";

/** Sign-in screen from the design. Accounts aren't connected yet, so actions say "Coming soon". */
export function Login() {
  const { t } = useLang();
  const toast = useToast();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const soon = (e?: FormEvent) => {
    e?.preventDefault();
    toast(t.soon);
  };
  const social = "flex h-[52px] w-full items-center justify-center gap-2 rounded-full border border-field bg-white text-base font-medium";
  return (
    <div className="mx-auto max-w-[480px] px-5 pt-6 pb-12">
      <BackButton to="/feed" />
      <form onSubmit={soon} className="mt-6 flex flex-col gap-5">
        <div>
          <h1 className="m-0 text-[28px] font-semibold sm:text-4xl">{mode === "login" ? t.welcomeBack : t.createAccount}</h1>
          <p className="mt-2 text-[17px] leading-relaxed text-slate">{t.loginSub}</p>
        </div>
        <div role="tablist" className="flex rounded-full bg-[#eef0eb] p-1">
          {(["login", "signup"] as const).map((m) => (
            <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={`relative h-11 flex-1 rounded-full text-[15px] ${mode === m ? "font-semibold text-ink" : "text-[#555b4e]"}`}>
              {mode === m && <motion.span layoutId="login-tab" className="absolute inset-0 rounded-full bg-white shadow-[0_1px_4px_rgba(21,21,42,0.12)]" />}
              <span className="relative">{m === "login" ? t.login : t.signup}</span>
            </button>
          ))}
        </div>
        <button type="button" onClick={() => soon()} className={social}>{t.apple}</button>
        <button type="button" onClick={() => soon()} className={social}>{t.google}</button>
        <div className="flex items-center gap-3 text-sm text-slate">
          <span className="h-px flex-1 bg-line" />
          {t.orPhone}
          <span className="h-px flex-1 bg-line" />
        </div>
        {mode === "signup" && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="flex flex-col gap-2">
            <label htmlFor="nm" className="font-semibold">{t.name}</label>
            <input id="nm" placeholder={t.namePh} className="h-[50px] rounded-[25px] border border-[#777e6f] bg-moss px-5" />
          </motion.div>
        )}
        <div className="flex flex-col gap-2">
          <label htmlFor="ph" className="font-semibold">{t.phone}</label>
          <div dir="ltr" className="flex h-[50px] overflow-hidden rounded-[25px] border border-[#777e6f] bg-moss">
            <span className="flex items-center border-e border-[#777e6f] px-4 font-medium">+965</span>
            <input id="ph" inputMode="tel" placeholder="5000 0000" className="min-w-0 flex-1 bg-transparent px-4 outline-none" />
          </div>
          <span className="text-sm text-slate">{t.codeNote}</span>
        </div>
        <Button type="submit">{mode === "login" ? t.login : t.sendCode}</Button>
        <ButtonLink to="/upload" variant="secondary">{t.guest}</ButtonLink>
      </form>
    </div>
  );
}
