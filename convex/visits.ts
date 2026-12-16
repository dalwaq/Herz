import { mutation, query, type MutationCtx } from "./_generated/server";
import { lollipopDay } from "./catalog";
import { assertGuest, guestId } from "./guest";
import { adminId, requireAdmin } from "./users";

// Visitor counts for the admin Stats page. Each browser has an anonymous guest key; a visit
// is one browser tab session on the site. No IP address or other personal detail is stored.

const TOTAL = "total";

async function bump(ctx: MutationCtx, day: string, by: { visitors: number; newVisitors: number }) {
  const row = await ctx.db
    .query("visitDays")
    .withIndex("by_day", (q) => q.eq("day", day))
    .unique();
  if (row) {
    await ctx.db.patch(row._id, {
      visits: row.visits + 1,
      visitors: row.visitors + by.visitors,
      newVisitors: row.newVisitors + by.newVisitors,
    });
  } else {
    await ctx.db.insert("visitDays", { day, visits: 1, ...by });
  }
}

/** Count one visit from this browser. Admins' own visits aren't counted. */
export const record = mutation({
  args: { guestId },
  handler: async (ctx, args) => {
    assertGuest(args.guestId);
    if ((await adminId(ctx)) !== null) return null;
    const today = lollipopDay(Date.now());
    const visitor = await ctx.db
      .query("visitors")
      .withIndex("by_guest", (q) => q.eq("guestId", args.guestId))
      .unique();
    const isNew = visitor === null;
    const firstToday = isNew || visitor.lastDay !== today;
    if (visitor) {
      await ctx.db.patch(visitor._id, { lastDay: today, visits: visitor.visits + 1 });
    } else {
      await ctx.db.insert("visitors", { guestId: args.guestId, lastDay: today, visits: 1 });
    }
    await bump(ctx, today, { visitors: firstToday ? 1 : 0, newVisitors: isNew ? 1 : 0 });
    await bump(ctx, TOTAL, { visitors: isNew ? 1 : 0, newVisitors: isNew ? 1 : 0 });
    return null;
  },
});

const DAYS_SHOWN = 30;

/** All-time totals, today, and the last 30 days (newest first). Admins only. */
export const summary = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const empty = { visits: 0, visitors: 0, newVisitors: 0 };
    const total = await ctx.db
      .query("visitDays")
      .withIndex("by_day", (q) => q.eq("day", TOTAL))
      .unique();
    const today = lollipopDay(Date.now());
    // Day keys sort as text; "total" sorts after every YYYY-MM-DD, so stop below it.
    const rows = await ctx.db
      .query("visitDays")
      .withIndex("by_day", (q) => q.lte("day", today))
      .order("desc")
      .take(DAYS_SHOWN);
    const days = rows.map((r) => ({ day: r.day, visits: r.visits, visitors: r.visitors, newVisitors: r.newVisitors }));
    const todayRow = days.find((d) => d.day === today);
    return {
      total: total ? { visits: total.visits, visitors: total.visitors } : { visits: 0, visitors: 0 },
      today: todayRow ?? { day: today, ...empty },
      days,
    };
  },
});

