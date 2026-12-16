import { useQuery } from "convex/react";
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
          )}
        </>
      )}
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
