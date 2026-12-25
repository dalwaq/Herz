import { motion, type HTMLMotionProps } from "framer-motion";
import { Link, useNavigate, type LinkProps } from "react-router-dom";
import type { ReactNode } from "react";
import { useLang } from "../i18n";

const primary =
  "inline-flex h-14 items-center justify-center gap-2 rounded-full bg-black px-7 text-[17px] font-semibold text-white disabled:opacity-50";
const sage =
  "inline-flex h-14 items-center justify-center gap-2 rounded-full bg-sage px-7 text-[17px] font-semibold text-white disabled:opacity-50";
const secondary =
  "inline-flex h-14 items-center justify-center gap-2 rounded-full border-[1.5px] border-black bg-white px-7 text-[17px] font-semibold text-black disabled:opacity-50";

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`rtl:-scale-x-100 ${className}`}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function Button({ variant = "primary", className = "", ...rest }: HTMLMotionProps<"button"> & { variant?: "primary" | "secondary" | "sage" }) {
  return (
    <motion.button
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.97 }}
      className={`${variant === "primary" ? primary : variant === "sage" ? sage : secondary} ${className}`}
      {...rest}
    />
  );
}

/** A router link styled as a button, with the same hover and press motion. */
export function ButtonLink({ variant = "primary", className = "", children, ...rest }: LinkProps & { variant?: "primary" | "secondary" | "sage"; children: ReactNode }) {
  return (
    <motion.span whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }} className="inline-flex">
      <Link className={`${variant === "primary" ? primary : variant === "sage" ? sage : secondary} w-full ${className}`} {...rest}>
        {children}
      </Link>
    </motion.span>
  );
}

export function BackButton({ to }: { to?: string }) {
  const { t } = useLang();
  const navigate = useNavigate();
  return (
    <button
      onClick={() => (to ? navigate(to) : navigate(-1))}
      aria-label={t.back}
      className="flex size-11 items-center justify-center rounded-full bg-[#eef0fb]"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:-scale-x-100">
        <path d="M15 6l-6 6 6 6" />
      </svg>
    </button>
  );
}

/** A choice button; tone "sage" fills the chosen one in the 7erz sage instead of black. */
export function Pill({ on, tone = "black", children, ...rest }: HTMLMotionProps<"button"> & { on: boolean; tone?: "black" | "sage" }) {
  const chosen = tone === "sage" ? "border-sage bg-sage font-semibold text-white" : "border-black bg-black font-semibold text-white";
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      aria-pressed={on}
      className={`h-11 rounded-full border px-[18px] text-[15px] transition-colors ${
        on ? chosen : "border-field bg-white text-[#3a3f5c]"
      }`}
      {...rest}
    >
      {children}
    </motion.button>
  );
}

