// Simple line drawings standing in for a template's example on its Create card, until there is a
// photo of the real thing (then use an <img> in Upload's ART instead, like the postcard).

const INK = "#555b4e";
const ACCENT = "#6b1d3a";

export type SketchKind = "greeting" | "thankyou" | "party" | "newborn" | "giftbag" | "monogram" | "giftbox" | "business" | "envelope";

export function TemplateSketch({ kind }: { kind: SketchKind }) {
  return (
    <svg viewBox="0 0 160 160" className="h-full max-h-[200px] w-auto drop-shadow-[0_8px_14px_rgba(21,21,42,.12)]" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {DRAWINGS[kind]}
    </svg>
  );
}

const script = { fontFamily: "'Architects Daughter', cursive", fill: INK, stroke: "none" } as const;

const DRAWINGS: Record<SketchKind, React.ReactNode> = {
  greeting: (
    <>
      {/* a phone showing a greeting card, with a little sparkle */}
      <rect x="50" y="18" width="60" height="124" rx="10" fill="#fff" />
      <path d="M72 26h16" strokeWidth="1.6" />
      <rect x="57" y="36" width="46" height="88" rx="3" fill="#f3dde5" stroke={ACCENT} strokeWidth="1.4" />
      <path d="M80 54l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" stroke={ACCENT} fill="#fff" strokeWidth="1.4" />
      <text x="80" y="96" textAnchor="middle" fontSize="9" style={script}>
        <tspan x="80">Happy</tspan>
        <tspan x="80" dy="11">holidays</tspan>
      </text>
      <path d="M118 40l4-4M124 52h5M116 28l1-5" stroke={ACCENT} strokeWidth="2" />
    </>
  ),
  thankyou: (
    <>
      <rect x="22" y="44" width="116" height="80" rx="3" fill="#fff" />
      <text x="80" y="88" textAnchor="middle" fontSize="19" style={script}>Thank you</text>
      <path d="M80 108c-4-4-9-6-9-10a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 4-5 6-9 10z" stroke={ACCENT} fill="#f3dde5" strokeWidth="1.6" />
    </>
  ),
  party: (
    <>
      <rect x="40" y="22" width="80" height="116" rx="3" fill="#fff" />
      {/* two balloons and a little confetti */}
      <ellipse cx="70" cy="62" rx="12" ry="15" fill="#f3dde5" stroke={ACCENT} />
      <ellipse cx="90" cy="58" rx="12" ry="15" fill="#e6eef5" />
      <path d="M70 77c-2 8 4 12 2 22M90 73c3 8-3 14 0 26" strokeWidth="1.4" />
      <path d="M54 40l3 3M106 92l3-3M58 112l4 1M100 40l-2 4" stroke={ACCENT} strokeWidth="2.4" />
      <path d="M62 122h36" strokeWidth="1.6" />
    </>
  ),
  newborn: (
    <>
      <rect x="22" y="44" width="116" height="80" rx="3" fill="#fff" />
      {/* a little bodysuit */}
      <path d="M68 62l-10 6 5 9 5-3v22h24V74l5 3 5-9-10-6c-2 4-6 6-12 6s-10-2-12-6z" fill="#e6eef5" />
      <path d="M72 102c2 3 5 4 8 4s6-1 8-4" strokeWidth="1.6" />
    </>
  ),
  giftbag: (
    <>
      <path d="M62 56c0-14 8-22 18-22s18 8 18 22" />
      <path d="M40 56h80l-6 80H46z" fill="#fff" />
      <path d="M58 82c8 8 36 8 44 0" stroke={ACCENT} />
      <circle cx="68" cy="104" r="3" fill={INK} stroke="none" />
      <circle cx="92" cy="110" r="3" fill={INK} stroke="none" />
      <circle cx="80" cy="120" r="2" fill={INK} stroke="none" />
    </>
  ),
  monogram: (
    <>
      <rect x="30" y="30" width="100" height="100" rx="3" fill="#fff" />
      <circle cx="80" cy="80" r="36" strokeWidth="1.4" />
      <circle cx="80" cy="80" r="31" strokeWidth="1" />
      <text x="80" y="92" textAnchor="middle" fontSize="34" fontFamily="Georgia, 'Times New Roman', serif" fontStyle="italic" fill={ACCENT} stroke="none">A&amp;M</text>
    </>
  ),
  giftbox: (
    <>
      <rect x="38" y="70" width="84" height="64" fill="#fff" />
      <rect x="32" y="56" width="96" height="16" fill="#fff" />
      <path d="M80 56v78" stroke={ACCENT} strokeWidth="5" />
      <path d="M80 56c-6-14-26-18-26-6s18 6 26 6zM80 56c6-14 26-18 26-6s-18 6-26 6z" stroke={ACCENT} fill="#f3dde5" />
    </>
  ),
  business: (
    <>
      <rect x="20" y="52" width="120" height="78" rx="4" fill="#fff" />
      <circle cx="44" cy="76" r="11" fill="#f3dde5" stroke={ACCENT} />
      <path d="M64 72h50" strokeWidth="2.4" />
      <path d="M64 82h32" strokeWidth="1.4" />
      <path d="M34 108h40M34 116h56" strokeWidth="1.2" />
    </>
  ),
  envelope: (
    <>
      <rect x="22" y="46" width="116" height="80" rx="3" fill="#fff" />
      <path d="M22 49l58 42 58-42" />
      <path d="M22 123l44-36M138 123l-44-36" strokeWidth="1.2" />
      <rect x="112" y="54" width="18" height="20" rx="1" stroke={ACCENT} fill="#f3dde5" strokeWidth="1.4" />
    </>
  ),
};
