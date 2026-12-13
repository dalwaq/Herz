import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

/**
 * The 7erz logo for the splash screen, with its music playing once: a little white spark
 * carries a pulse of sound in along the line on the left, through the four bars and out along
 * the line on the right. Each bar falls into line as the spark reaches it, so for a second
 * the uneven bars stand straight and level; then they ease back. The heart beats as the
 * spark crosses the bars, then everything settles into the logo as drawn and stays still.
 *
 * The heart itself is public/img/logo-blank-880.webp (the logo with its soundwave painted
 * out); the soundwave is redrawn on top as vectors, in the logo's own pixel coordinates
 * (880 x 834), so it lines up exactly. With reduced motion the plain logo is shown, still.
 */

const W = 880;
const H = 834;
const INK = "#2d4335"; // the logo's dark green
const BASE = 416.5; // y of the flat part of the line
const LINE_W = 16;
const BAR_W = 38;

/** Centre of the left half of the wave as drawn in the logo; the right half is its mirror image. */
const LEFT: [number, number][] = [
  [90, 416.5], [148, 416.5], [156, 416], [164, 415], [172, 410.5], [180, 403.5], [188, 394.5],
  [196, 388.5], [204, 386.5], [212, 390.5], [220, 401.5], [228, 415.5], [236, 433.5], [244, 446],
  [252, 455], [260, 454], [268, 444], [276, 429], [284, 408.5], [292, 389], [300, 374.5],
  [308, 363.5], [316, 359], [326, 357],
];
const BARS = [
  { x: 338.5, top: 278, bottom: 515 },
  { x: 405.5, top: 301, bottom: 537 },
  { x: 473.5, top: 274, bottom: 510 },
  { x: 540.5, top: 300, bottom: 537 },
];

/** The bars stood level: the average middle and length of the four. */
const LEVEL = {
  mid: BARS.reduce((sum, b) => sum + (b.top + b.bottom) / 2, 0) / BARS.length,
  len: BARS.reduce((sum, b) => sum + (b.bottom - b.top), 0) / BARS.length,
};

const DELAY = 0.5; // s before the pulse starts, while the page fades in
const TRAVEL = 1.5; // s for the pulse to cross the heart
const STRAIGHTEN = 0.2; // s for a bar to fall into line once the spark reaches it
const HOLD = 1.0; // s the bars stay level after the last one falls into line
const RELAX = 0.45; // s for the bars to ease back to their own heights

/** Seconds after DELAY when the spark is at x (it runs from x = -40 to 920). */
const reachAt = (x: number) => (TRAVEL * (x + 40)) / 960;
const RELAX_AT = reachAt(BARS[BARS.length - 1]!.x) + STRAIGHTEN + HOLD;
const END = Math.max(TRAVEL, RELAX_AT + RELAX);
/** When the heart's beat starts, so it peaks (0.175 s in) just as the spark reaches the middle of the bars. */
const BEAT_AT = DELAY + reachAt(W / 2) - 0.175;

const smooth = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

/** How far the bar at x has fallen into line at `sec` (0 = its own height, 1 = level with the others). */
function levelness(x: number, sec: number) {
  return smooth((sec - reachAt(x)) / STRAIGHTEN) * (1 - smooth((sec - RELAX_AT) / RELAX));
}
const REACH = 70; // how far along the line a pulse is felt, in logo pixels
const SWELL = 0.45; // how much taller the wave's curves get where the pulse is
const JOIN = 357; // y where the line meets the outer bars

/** The logo's wave height at x, for the left half (x from 90 to 326). */
function shape(x: number) {
  let prev: [number, number] = [90, BASE];
  for (const point of LEFT) {
    const [x1, y1] = point;
    if (x <= x1) {
      const [x0, y0] = prev;
      return x1 === x0 ? y1 : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
    prev = point;
  }
  return prev[1];
}

/** Path of one half of the line while the pulse is at `p` (far away = the logo as drawn). */
function linePath(side: "left" | "right", p: number) {
  let d = "";
  for (let s = 90; s <= 326; s += 4) {
    const x = side === "left" ? s : W - s;
    const near = Math.exp(-(((x - p) / REACH) ** 2));
    const ripple = 9 * near * Math.sin((x - p) * 0.11);
    const y = BASE + (shape(s) - BASE) * (1 + SWELL * near) + ripple;
    d += `${d ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}

/** End points of a bar's centre line, `level` of the way from its own place to the level row (round caps add BAR_W / 2 at each end). */
function barEnds(b: (typeof BARS)[number], level: number) {
  const mid = (b.top + b.bottom) / 2 + (LEVEL.mid - (b.top + b.bottom) / 2) * level;
  const len = b.bottom - b.top + (LEVEL.len - (b.bottom - b.top)) * level;
  const half = (len - BAR_W) / 2;
  return [mid - half, mid + half] as const;
}

/** Where the spark is when the pulse is at `p`: on the line, and straight across the bars at the height the line joins them. */
function sparkAt(p: number) {
  const lift = (y: number) => BASE + (y - BASE) * (1 + SWELL);
  if (p <= 326) return lift(shape(Math.max(p, 90)));
  if (p >= W - 326) return lift(shape(Math.max(W - p, 90)));
  return lift(JOIN);
}

/** 0 off the line, fading to 1 over the first and last 40 logo pixels of the line. */
function sparkOpacity(p: number) {
  return Math.max(0, Math.min(1, (p - 90) / 40, (W - 90 - p) / 40));
}

export function MusicHeart({ className = "" }: { className?: string }) {
  const reduce = useReducedMotion();
  const left = useRef<SVGPathElement>(null);
  const right = useRef<SVGPathElement>(null);
  const bars = useRef<(SVGLineElement | null)[]>([]);
  const spark = useRef<SVGGElement>(null);

  useEffect(() => {
    if (reduce) return;
    let raf = 0;
    const start = performance.now();
    const frame = (now: number) => {
      const sec = (now - start) / 1000 - DELAY;
      const done = sec >= END;
      // The pulse starts just off the left edge of the line and ends just past the right one;
      // before and after, it is far away and the line is exactly as drawn.
      const p = sec >= 0 && sec < TRAVEL ? -40 + (960 * sec) / TRAVEL : 5000;
      left.current?.setAttribute("d", linePath("left", p));
      right.current?.setAttribute("d", linePath("right", p));
      if (spark.current) {
        const o = sparkOpacity(p);
        spark.current.setAttribute("opacity", o.toFixed(2));
        if (o > 0) spark.current.setAttribute("transform", `translate(${p.toFixed(1)} ${sparkAt(p).toFixed(1)})`);
      }
      BARS.forEach((b, i) => {
        const el = bars.current[i];
        if (!el) return;
        const [y1, y2] = barEnds(b, done ? 0 : levelness(b.x, sec));
        el.setAttribute("y1", y1.toFixed(1));
        el.setAttribute("y2", y2.toFixed(1));
      });
      if (!done) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [reduce]);

  if (reduce) {
    return (
      <img
        src="/img/logo-880.webp"
        width={W}
        height={H}
        alt=""
        aria-hidden="true"
        draggable={false}
        className={`block h-auto select-none ${className}`}
      />
    );
  }

  return (
    <motion.div
      aria-hidden="true"
      className={`relative ${className}`}
      animate={{ scale: [1, 1.12, 0.97, 1] }}
      transition={{ duration: 0.5, times: [0, 0.35, 0.7, 1], ease: "easeOut", delay: BEAT_AT }}
    >
      <img
        src="/img/logo-blank-880.webp"
        width={W}
        height={H}
        alt=""
        draggable={false}
        className="block h-auto w-full select-none"
      />
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="absolute inset-0 h-full w-full"
        fill="none"
        stroke={INK}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <defs>
          <radialGradient id="music-heart-spark">
            <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="0.3" stopColor="#ffffff" stopOpacity="0.75" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path ref={left} d={linePath("left", 5000)} strokeWidth={LINE_W} />
        <path ref={right} d={linePath("right", 5000)} strokeWidth={LINE_W} />
        {BARS.map((b, i) => {
          const [y1, y2] = barEnds(b, 0);
          return (
            <line
              key={b.x}
              ref={(el) => {
                bars.current[i] = el;
              }}
              x1={b.x}
              x2={b.x}
              y1={y1}
              y2={y2}
              strokeWidth={BAR_W}
            />
          );
        })}
        <g ref={spark} opacity={0} stroke="none">
          <circle r={38} fill="url(#music-heart-spark)" />
          <circle r={10} fill="#ffffff" />
        </g>
      </svg>
    </motion.div>
  );
}
