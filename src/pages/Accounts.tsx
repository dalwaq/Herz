import { usePaginatedQuery, useQuery } from "convex/react";
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import { useLang } from "../i18n";
import { Button } from "../components/ui";

// Shared with the review page, so a moderator unlocks both at once.
const KEY = "herz.moderator";
const PAGE = 50;

/** Moderators see every signed-up account with its email address. */
export function Accounts() {
  const { t } = useLang();
  const [password, setPassword] = useState(() => sessionStorage.getItem(KEY) ?? "");
  const [draft, setDraft] = useState("");
  const ok = useQuery(api.admin.unlocked, password ? { password } : "skip");
  const wrong = password !== "" && ok === false;

  function unlock(e: FormEvent) {
    e.preventDefault();
    sessionStorage.setItem(KEY, draft);
    setPassword(draft);
    setDraft("");
  }
  function lock() {
    sessionStorage.removeItem(KEY);
    setPassword("");
  }

  if (!password || wrong) {
    return (
      <form onSubmit={unlock} className="mx-auto flex max-w-[420px] flex-col gap-4 px-5 pt-10 pb-16">
        <h1 className="m-0 text-[28px] font-semibold">{t.accountsTitle}</h1>
        <p className="m-0 text-slate">{t.accountsSub}</p>
        <label htmlFor="acc-pw" className="text-sm font-medium">{t.modPassword}</label>
        <input
          id="acc-pw"
          type="password"
          autoComplete="current-password"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className="h-12 rounded-xl border border-field px-4 text-base"
          required
        />
        {wrong && <p role="alert" className="m-0 text-sm text-wine">{t.wrongPassword}</p>}
        <Button type="submit" disabled={!draft}>{t.openReview}</Button>
      </form>
    );
  }

  return (
    <div className="mx-auto max-w-[900px] px-5 pt-6 pb-16 sm:px-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="m-0 text-[28px] font-semibold">{t.accountsTitle}</h1>
        <div className="flex items-center gap-2">
          <Link to="/review" className="px-2 py-2.5 text-[15px] text-slate underline underline-offset-4">{t.reviewTitle}</Link>
          <button onClick={lock} className="px-2 py-2.5 text-[15px] text-slate underline underline-offset-4">{t.lock}</button>
        </div>
      </div>
      {ok ? <AccountList password={password} /> : <p className="text-slate">{t.loading}</p>}
    </div>
  );
}

function AccountList({ password }: { password: string }) {
  const { t } = useLang();
  const { results, status, loadMore } = usePaginatedQuery(api.admin.accounts, { password }, { initialNumItems: PAGE });

  if (status === "LoadingFirstPage") return <p className="text-slate">{t.loading}</p>;
  if (results.length === 0) return <p className="mt-8 text-slate">{t.noAccounts}</p>;

  return (
    <>
      <p className="mt-6 mb-3 text-sm text-slate">
        {t.accountsShown(results.length, status === "Exhausted")}
      </p>
      <div className="overflow-x-auto rounded-2xl border border-field">
        <table className="w-full border-collapse text-start text-[15px]">
          <thead className="bg-moss">
            <tr>
              <th className="px-4 py-3 text-start font-semibold">{t.accEmail}</th>
              <th className="px-4 py-3 text-start font-semibold">{t.accJoined}</th>
              <th className="px-4 py-3 text-end font-semibold">{t.accLollipops}</th>
            </tr>
          </thead>
          <tbody>
            {results.map((a) => (
              <tr key={a._id} className="border-t border-field">
                <td className="px-4 py-3 break-all" dir="ltr">
                  {a.email ?? <span className="text-slate">{t.accUnconfirmed}</span>}
                  {a.otherEmails.length > 0 && <span className="block text-sm text-slate">{a.otherEmails.join(", ")}</span>}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-slate">{new Date(a.joinedAt).toLocaleString()}</td>
                <td className="px-4 py-3 text-end tabular-nums">{a.lollipops}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {status === "CanLoadMore" && (
        <div className="mt-5 flex justify-center">
          <Button variant="secondary" onClick={() => loadMore(PAGE)}>{t.loadMore}</Button>
        </div>
      )}
      {status === "LoadingMore" && <p className="mt-5 text-center text-slate">{t.loading}</p>}
    </>
  );
}
