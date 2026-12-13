import { useMutation, usePaginatedQuery } from "convex/react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { useLang } from "../i18n";
import { errorMessage } from "../lib/errors";
import { useToast } from "../components/Toast";
import { Button } from "../components/ui";

const PAGE = 50;

/** Admins see every signed-up account with its email address, choose who else is an admin, and can delete accounts. */
export function Accounts() {
  const { t } = useLang();
  const { results, status, loadMore } = usePaginatedQuery(api.admin.accounts, {}, { initialNumItems: PAGE });

  return (
    <div className="mx-auto max-w-[900px] px-5 pt-6 pb-16 sm:px-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="m-0 text-[28px] font-semibold">{t.accountsTitle}</h1>
        <Link to="/review" className="px-2 py-2.5 text-[15px] text-slate underline underline-offset-4">{t.reviewTitle}</Link>
      </div>
      {status === "LoadingFirstPage" ? (
        <p className="text-slate">{t.loading}</p>
      ) : results.length === 0 ? (
        <p className="mt-8 text-slate">{t.noAccounts}</p>
      ) : (
        <>
          <p className="mt-6 mb-3 text-sm text-slate">{t.accountsShown(results.length, status === "Exhausted")}</p>
          <div className="overflow-x-auto rounded-2xl border border-field">
            <table className="w-full border-collapse text-start text-[15px]">
              <thead className="bg-moss">
                <tr>
                  <th className="px-4 py-3 text-start font-semibold">{t.accEmail}</th>
                  <th className="px-4 py-3 text-start font-semibold">{t.accJoined}</th>
                  <th className="px-4 py-3 text-end font-semibold">{t.accLollipops}</th>
                  <th className="px-4 py-3 text-start font-semibold">{t.accRole}</th>
                </tr>
              </thead>
              <tbody>
                {results.map((a) => (
                  <tr key={a._id} className="border-t border-field">
                    <td className="px-4 py-3 break-all">
                      <span dir="ltr">{a.email ?? <span className="text-slate">{t.accUnconfirmed}</span>}</span>
                      {a.isYou && <span className="text-slate"> ({t.you})</span>}
                      {a.otherEmails.length > 0 && <span dir="ltr" className="block text-sm text-slate">{a.otherEmails.join(", ")}</span>}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-slate">{new Date(a.joinedAt).toLocaleString()}</td>
                    <td className="px-4 py-3 text-end tabular-nums">{a.lollipops}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <RoleCell userId={a._id} email={a.email} isAdmin={a.isAdmin} isYou={a.isYou} />
                    </td>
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
      )}
    </div>
  );
}

function RoleCell({ userId, email, isAdmin, isYou }: { userId: Id<"users">; email: string | null; isAdmin: boolean; isYou: boolean }) {
  const { t } = useLang();
  const toast = useToast();
  const setAdmin = useMutation(api.admin.setAdmin);
  const deleteAccount = useMutation(api.admin.deleteAccount);
  const [busy, setBusy] = useState(false);

  async function change(admin: boolean) {
    setBusy(true);
    try {
      await setAdmin({ userId, admin });
      toast(admin ? t.madeAdminToast : t.removedAdminToast);
    } catch (err) {
      toast(errorMessage(err, t.error));
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm(t.deleteAccountConfirm(email ?? t.unconfirmedAccount))) return;
    setBusy(true);
    try {
      await deleteAccount({ userId });
      toast(t.deletedAccountToast);
    } catch (err) {
      toast(errorMessage(err, t.error));
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      {isAdmin && <span className="rounded-full bg-moss px-2.5 py-1 text-sm font-medium">{t.adminBadge}</span>}
      {/* An admin can't remove their own role, so there is always at least one admin. */}
      {!isYou && (
        <button
          disabled={busy}
          onClick={() => void change(!isAdmin)}
          className="text-sm text-slate underline underline-offset-4 disabled:opacity-50"
        >
          {isAdmin ? t.removeAdmin : t.makeAdmin}
        </button>
      )}
      {/* Admins (and you) can't be deleted: remove the admin role first. */}
      {!isYou && !isAdmin && (
        <button
          disabled={busy}
          onClick={() => void remove()}
          className="text-sm text-wine underline underline-offset-4 disabled:opacity-50"
        >
          {t.deleteAccount}
        </button>
      )}
    </div>
  );
}
