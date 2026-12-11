import { useMutation, useQuery } from "convex/react";
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { useLang } from "../i18n";
import { errorMessage } from "../lib/errors";
import { StickerArt } from "../components/StickerArt";
import { useToast } from "../components/Toast";
import { Button } from "../components/ui";

const KEY = "herz.moderator";

type Item = { _id: Id<"stickers">; product: Parameters<typeof StickerArt>[0]["product"]; vibe: number; text: string; url: string | null; occasion: string; captioned: boolean; _creationTime: number; story: string; measure: string; layout: "side" | "top" };

/** Moderators approve every upload onto the live feed, or remove it for good. */
export function Review() {
  const { t } = useLang();
  const [password, setPassword] = useState(() => sessionStorage.getItem(KEY) ?? "");
  const [draft, setDraft] = useState("");
  const data = useQuery(api.moderation.queue, password ? { password } : "skip");
  const wrong = password !== "" && data === null;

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
        <h1 className="m-0 text-[28px] font-semibold">{t.reviewTitle}</h1>
        <p className="m-0 text-slate">{t.reviewSub}</p>
        <label htmlFor="mod-pw" className="text-sm font-medium">{t.modPassword}</label>
        <input
          id="mod-pw"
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
    <div className="mx-auto max-w-[1200px] px-5 pt-6 pb-16 sm:px-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="m-0 text-[28px] font-semibold">{t.reviewTitle}</h1>
        <div className="flex items-center gap-2">
          <Link to="/accounts" className="px-2 py-2.5 text-[15px] text-slate underline underline-offset-4">{t.accountsTitle}</Link>
          <button onClick={lock} className="px-2 py-2.5 text-[15px] text-slate underline underline-offset-4">{t.lock}</button>
        </div>
      </div>
      {!data ? (
        <p className="text-slate">{t.loading}</p>
      ) : (
        <>
          <Section title={`${t.waiting} (${data.pending.length})`} empty={t.nothingWaiting} items={data.pending} password={password} canApprove />
          <Section title={`${t.onFeed} (${data.live.length})`} empty={t.nothingLive} items={data.live} password={password} />
        </>
      )}
    </div>
  );
}

function Section({ title, empty, items, password, canApprove = false }: { title: string; empty: string; items: Item[]; password: string; canApprove?: boolean }) {
  return (
    <section className="mt-8">
      <h2 className="m-0 mb-4 text-xl font-semibold">{title}</h2>
      {items.length === 0 ? (
        <p className="m-0 text-slate">{empty}</p>
      ) : (
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-5 p-0">
          {items.map((s) => (
            <Card key={s._id} item={s} password={password} canApprove={canApprove} />
          ))}
        </ul>
      )}
    </section>
  );
}

function Card({ item, password, canApprove }: { item: Item; password: string; canApprove: boolean }) {
  const { t } = useLang();
  const toast = useToast();
  const approve = useMutation(api.moderation.approve);
  const remove = useMutation(api.moderation.remove);
  const [busy, setBusy] = useState(false);
  const alt = item.text || t.occasions[item.occasion as keyof typeof t.occasions];

  async function run(fn: typeof approve, done: string) {
    setBusy(true);
    try {
      await fn({ password, id: item._id });
      toast(done);
    } catch (err) {
      toast(errorMessage(err, t.error));
      setBusy(false);
    }
  }

  return (
    <li className="flex flex-col items-center gap-4 rounded-3xl bg-moss p-5">
      <div className="flex h-[236px] items-center justify-center">
        {item.product === "pc-story" ? (
          // Story postcards are shown whole, as on the Stories page, so the story can be checked too.
          <StickerArt product={item.product} vibe={item.vibe} text={item.text} src={item.url} alt={alt} scale={0.7} story={item.story} measure={item.measure} layout={item.layout} />
        ) : (
          // Shown exactly as it will look on the live feed: a circle.
          <StickerArt circle product={item.product} vibe={item.vibe} text={item.text} captioned={item.captioned} src={item.url} alt={alt} />
        )}
      </div>
      {item.product === "pc-story" && (item.text || item.story || item.measure) && (
        <div dir="auto" className="max-h-40 w-full overflow-y-auto rounded-2xl bg-white px-4 py-3 text-sm leading-relaxed whitespace-pre-line">
          {item.text && <b className="block">{item.text}</b>}
          {item.story}
          {item.measure && <span className="mt-1 block text-slate">{item.measure}</span>}
        </div>
      )}
      <p className="m-0 text-sm text-slate">{new Date(item._creationTime).toLocaleString()}</p>
      <div className="flex w-full gap-2.5">
        {canApprove && (
          <Button className="h-11 flex-1 px-4 text-[15px]" disabled={busy} onClick={() => run(approve, t.approvedToast)}>
            {t.approve}
          </Button>
        )}
        <Button
          variant="secondary"
          className="h-11 flex-1 px-4 text-[15px]"
          disabled={busy}
          onClick={() => window.confirm(t.removeConfirm) && run(remove, t.removedToast)}
        >
          {t.remove}
        </Button>
      </div>
    </li>
  );
}
