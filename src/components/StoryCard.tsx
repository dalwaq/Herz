import type { CSSProperties } from "react";
import type { StoryLayout } from "../../convex/catalog";

/**
 * The Story postcard as it looks printed and punched: a landscape card 21 × 12.8 cm (A5 width) on
 * cream paper. The last 3.5 cm on the right is the punch strip, cut to a zig-zag edge with rows of
 * chevron holes, behind a dashed fold line. All lettering is in Architects Daughter capitals.
 *
 * Two layouts, as in DQ's cards:
 * - "side" (vertical): the sketch on the left, then the title, the story and the measurements on the right.
 * - "top" (horizontal): the sketch across the top, then the title, the story and the measurements below it.
 *
 * Everything is placed in centimetres of the real card, so the preview keeps the printed proportions.
 */

const W = 21;
const H = 12.8;
const PUNCH = 3.5;
const PAPER = "#faf6ee";
const INK = "#1d1d1d";
const RULE = "#cfcac0";

/** Horizontal centimetres as a share of the card's width. */
const x = (cm: number) => `${(cm / W) * 100}%`;
/** Vertical centimetres as a share of the card's height. */
const y = (cm: number) => `${(cm / H) * 100}%`;
/** Type size in centimetres, scaled with the card's width. */
const pt = (cm: number) => `${(cm / W) * 100}cqw`;

/**
 * The card's outline with its zig-zag right edge, with 10 rows of 3 chevron holes cut out of it,
 * as one even-odd SVG path in millimetres (210 × 128). Also used to draw the card as an image.
 */
export const CARD_PATH: string = (() => {
  const mm = (n: number) => n.toFixed(2);
  // Millimetres of the real card: 210 × 128, the punch strip from 175 to 210.
  const edge = [`0,0`, `210,0`];
  for (let i = 0; i < 5; i++) edge.push(`204,${mm(12.8 + i * 25.6)}`, `210,${mm(25.6 + i * 25.6)}`);
  edge.push(`0,128`);
  const paths = [`M${edge.join(" L")} Z`];
  for (let row = 0; row < 10; row++) {
    const c = 6.4 + row * 12.8;
    const top = c - 4.3;
    const bottom = c + 4.3;
    for (const left of [178.5, 186.3, 194.1]) {
      paths.push(
        `M${mm(left)},${mm(top)} L${mm(left + 2)},${mm(top)} L${mm(left + 5.4)},${mm(c)} L${mm(left + 2)},${mm(bottom)} L${mm(left)},${mm(bottom)} L${mm(left + 3.4)},${mm(c)} Z`,
      );
    }
  }
  return paths.join(" ");
})();

const CARD_MASK = (() => {
  // One even-odd path: the holes are fully transparent, so the page shows through them.
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 210 128' preserveAspectRatio='none'><path fill='white' fill-rule='evenodd' d='${CARD_PATH}'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
})();

const card: CSSProperties = {
  position: "relative",
  width: "100%",
  aspectRatio: `${W} / ${H}`,
  background: PAPER,
  color: INK,
  containerType: "inline-size",
  fontFamily: '"Architects Daughter", cursive',
  textTransform: "uppercase",
  maskImage: CARD_MASK,
  maskSize: "100% 100%",
  WebkitMaskImage: CARD_MASK,
  WebkitMaskSize: "100% 100%",
};

type Props = {
  src?: string | null;
  alt: string;
  title?: string;
  story?: string;
  measure?: string;
  layout?: StoryLayout;
  /** Width in pixels; the card never grows wider than its container. */
  width: number;
};

function Paragraphs({ text, justify }: { text: string; justify: boolean }) {
  const parts = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return (
    <>
      {parts.map((p, i) => (
        <p key={i} dir="auto" style={{ margin: 0, marginTop: i ? pt(0.38) : 0, textAlign: justify ? "justify" : "start", whiteSpace: "pre-line" }}>
          {p}
        </p>
      ))}
    </>
  );
}

export function StoryCard({ src, alt, title, story, measure, layout = "side", width }: Props) {
  const body: CSSProperties = { fontSize: pt(0.28), lineHeight: 1.3 };
  const image = src ? (
    <img src={src} alt={alt} style={{ width: "100%", height: "100%", objectFit: "contain", mixBlendMode: "multiply" }} />
  ) : (
    <div role="img" aria-label={alt} style={{ width: "100%", height: "100%", border: `1px dashed ${RULE}` }} />
  );

  return (
    <div style={{ width, maxWidth: "100%", filter: "drop-shadow(0 8px 16px rgba(21,21,42,.16))" }}>
      <div style={card}>
        {/* The fold line in front of the punch strip. */}
        <div aria-hidden style={{ position: "absolute", top: 0, bottom: 0, left: x(W - PUNCH), borderLeft: `1px dashed #a9a49a` }} />

        {layout === "side" ? (
          <>
            <div style={{ position: "absolute", left: x(0.8), top: y(1), width: x(8.4), height: y(10.8) }}>{image}</div>
            <div style={{ position: "absolute", left: x(10), width: x(6.9), top: y(1), height: y(10.8), display: "flex", flexDirection: "column", justifyContent: "center", overflow: "hidden", ...body }}>
              {title && <div dir="auto" style={{ fontSize: pt(0.4), lineHeight: 1.2, marginBottom: pt(0.42) }}>{title}</div>}
              {story && <Paragraphs text={story} justify={false} />}
              {measure && <div dir="auto" style={{ marginTop: pt(0.4), textTransform: "none" }}>{measure}</div>}
            </div>
          </>
        ) : (
          <>
            <div style={{ position: "absolute", left: x(1), width: x(15.5), top: y(0.8), height: y(6.6) }}>{image}</div>
            <div style={{ position: "absolute", left: x(1.2), width: x(15.1), top: y(7.8), bottom: y(0.5), overflow: "hidden", ...body }}>
              {title && <div dir="auto" style={{ fontSize: pt(0.32), textAlign: "center", marginBottom: pt(0.25) }}>{title}</div>}
              {story && <Paragraphs text={story} justify={false} />}
              {measure && <div dir="auto" style={{ marginTop: pt(0.2), textTransform: "none" }}>{measure}</div>}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
