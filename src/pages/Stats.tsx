import { useQuery } from "convex/react";
import { useState } from "react";
import { api } from "../../convex/_generated/api";
import { useLang } from "../i18n";

/** Admins see how many visits the site had and how many different people (browsers) made them. */
export function Stats() {
  const { t, lang } = useLang();
  const data = useQuery(api.visits.summary);
  const num = (n: number) => n.toLocaleString(lang === "ar" ? "ar-KW" : "en-GB");
  const date = (day: string) =>
    new Date(`${day}T12:00:00Z`).toLocaleDateString(lang === "ar" ? "ar-KW" : "en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

  return (
    <div className="mx-auto max-w-[900px] px-5 pt-6 pb-16 sm:px-10">
      <h1 className="m-0 text-[28px] font-semibold">{t.statsTitle}</h1>
      <p className="mt-2 text-sm text-slate">{t.statsSub}</p>
      {data === undefined ? (
        <p className="text-slate">{t.loading}</p>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Tile label={`${t.statsVisits} · ${t.statsAllTime}`} value={num(data.total.visits)} />
            <Tile label={`${t.statsPeople} · ${t.statsAllTime}`} value={num(data.total.visitors)} />
            <Tile label={`${t.statsVisits} · ${t.statsToday}`} value={num(data.today.visits)} />
            <Tile label={`${t.statsPeople} · ${t.statsToday}`} value={num(data.today.visitors)} />
          </div>
          <h2 className="mt-10 mb-3 text-lg font-semibold">{t.statsLast30}</h2>
          {data.days.length === 0 ? (
            <p className="text-slate">{t.statsNone}</p>
          ) : (
            <>
            <VisitsChart today={data.today.day} days={data.days} num={num} date={date} />
            <div className="overflow-x-auto rounded-2xl border border-field">
              <table className="w-full border-collapse text-start text-[15px]">
                <thead className="bg-moss">
                  <tr>
                    <th className="px-4 py-3 text-start font-semibold">{t.statsDay}</th>
                    <th className="px-4 py-3 text-end font-semibold">{t.statsVisits}</th>
                    <th className="px-4 py-3 text-end font-semibold">{t.statsPeople}</th>
                    <th className="px-4 py-3 text-end font-semibold">{t.statsNew}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.days.map((d) => (
                    <tr key={d.day} className="border-t border-field">
                      <td className="px-4 py-3">{date(d.day)}</td>
                      <td className="px-4 py-3 text-end tabular-nums">{num(d.visits)}</td>
                      <td className="px-4 py-3 text-end tabular-nums">{num(d.visitors)}</td>
                      <td className="px-4 py-3 text-end tabular-nums">{num(d.newVisitors)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

type Day = { day: string; visits: number; visitors: number };

/** The 30 Kuwait days ending today, oldest first, with days nobody visited as zero. */
function lastDays(today: string, days: Day[]): Day[] {
  const byDay = new Map(days.map((d) => [d.day, d]));
  const end = Date.parse(`${today}T00:00:00Z`);
  return Array.from({ length: 30 }, (_, i) => {
    const day = new Date(end - (29 - i) * 86_400_000).toISOString().slice(0, 10);
    return byDay.get(day) ?? { day, visits: 0, visitors: 0 };
  });
}

const CHART_HEIGHT = 140;

/** Daily visits as bars. Hovering or focusing a bar shows that day's numbers above the chart. */
function VisitsChart({ today, days, num, date }: { today: string; days: Day[]; num: (n: number) => string; date: (day: string) => string }) {
  const { t } = useLang();
  const series = lastDays(today, days);
  const [picked, setPicked] = useState<number | null>(null);
  const shown = series[picked ?? series.length - 1]!;
  const peak = Math.max(1, ...series.map((d) => d.visits));

  return (
    <div className="mb-6 rounded-2xl border border-field px-4 pt-4 pb-3">
      <p className="m-0 text-sm text-slate" aria-live="polite">
        <span className="font-semibold text-ink">{date(shown.day)}</span>
        {" · "}
        {t.statsVisits}: <span className="tabular-nums text-ink">{num(shown.visits)}</span>
        {" · "}
        {t.statsPeople}: <span className="tabular-nums text-ink">{num(shown.visitors)}</span>
      </p>
      <div className="relative mt-4" style={{ height: CHART_HEIGHT }} onMouseLeave={() => setPicked(null)}>
        {/* One recessive gridline at the peak, labelled with its value. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-line" />
        <span className="pointer-events-none absolute -top-2.5 end-0 bg-bone ps-1 text-xs text-slate tabular-nums">{num(peak)}</span>
        <div className="absolute inset-0 flex items-end gap-[2px] border-b border-field">
          {series.map((d, i) => (
            <button
              key={d.day}
              type="button"
              onMouseEnter={() => setPicked(i)}
              onFocus={() => setPicked(i)}
              onBlur={() => setPicked(null)}
              aria-label={`${date(d.day)}: ${num(d.visits)} ${t.statsVisits}, ${num(d.visitors)} ${t.statsPeople}`}
              className="group flex h-full min-w-0 flex-1 items-end outline-none"
            >
              <span
                className={`block w-full rounded-t-[4px] transition-colors ${picked === i ? "bg-ink" : "bg-sage group-focus-visible:bg-ink"}`}
                style={{ height: d.visits === 0 ? 0 : `max(2px, ${(d.visits / peak) * 100}%)` }}
              />
            </button>
          ))}
        </div>
      </div>
      <div className="mt-1.5 flex justify-between text-xs text-slate">
        <span>{date(series[0]!.day)}</span>
        <span>{t.statsToday}</span>
      </div>
    </div>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-field px-4 py-4">
      <div className="text-[13px] text-slate">{label}</div>
      <div className="mt-1 text-[28px] font-semibold tabular-nums">{value}</div>
    </div>
  );
}
