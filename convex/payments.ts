import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError, v } from "convex/values";
import { internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { action, internalAction, internalMutation, internalQuery, query, type ActionCtx, type MutationCtx } from "./_generated/server";
import { LOLLIPOP_PACKS } from "./catalog";
import { assertGuest, guestId } from "./guest";

// Online payments through Upay (UPayments, Kuwait): KNET or card on Upay's own payment page.
//
// 1. buyLollipops / payOrder save a pending payment, ask Upay for a payment page and return its
//    link; the website sends the person there.
// 2. Upay sends them back to /paid on the website (which calls confirm), and separately calls our
//    webhook (http.ts › /upay/webhook).
// 3. Neither is trusted on its own: both ask Upay's status API whether the money was captured,
//    for the right amount, before the payment is marked paid. Marking it paid adds the lollipops
//    or marks the print order paid, once only.
//
// Settings › Environment variables:
//   UPAY_API_KEY  the merchant API key from Upay (my.upayments.com). Without it, payments are off.
//   UPAY_API_URL  optional; Upay's API address. Defaults to the sandbox (test payments only):
//                 set Upay's production address here together with the live key.

declare const process: { env: Record<string, string | undefined> };

const SANDBOX_API = "https://sandboxapi.upayments.com/api/v1";

function apiBase(): string {
  return (process.env.UPAY_API_URL ?? SANDBOX_API).replace(/\/+$/, "");
}

function apiKey(): string {
  const key = process.env.UPAY_API_KEY;
  if (!key) throw new ConvexError("Online payment isn't set up yet. Please try again later.");
  return key;
}

/** The website addresses Upay may send people back to after paying (the live site answers on several). */
function returnOrigin(requested: string): string {
  const site = new URL(process.env.SITE_URL ?? "http://localhost:5173").origin;
  const allowed = new Set([site, "https://www.7erz.com", "https://7erz.com", "https://herz.gocortex.app", "http://localhost:5173"]);
  try {
    const url = new URL(requested);
    if (allowed.has(url.origin) || (url.protocol === "https:" && url.hostname.endsWith(".preview.gocortex.app"))) {
      return url.origin;
    }
  } catch {
    // Not a URL: use the site's own address.
  }
  return site;
}

/** Fils (1 KD = 1000 fils) as the KD amount Upay expects, e.g. 1110 → 1.11. */
const kd = (fils: number) => Math.round(fils) / 1000;

const startArgs = { guestId, origin: v.string(), language: v.union(v.literal("en"), v.literal("ar")) };

type Opened = { paymentId: Id<"payments">; amountFils: number; title: string; customer?: { name: string; mobile: string } };

/** Ask Upay for a payment page for this pending payment, remember its session, and return the link. */
async function openPaymentPage(ctx: ActionCtx, opened: Opened, origin: string, language: "en" | "ar"): Promise<string> {
  const key = apiKey();
  const back = `${returnOrigin(origin)}/paid?payment=${opened.paymentId}`;
  const site = process.env.CONVEX_SITE_URL;
  if (!site) throw new ConvexError("Online payment isn't set up yet. Please try again later.");
  const res = await fetch(`${apiBase()}/charge`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      products: [{ name: opened.title, description: opened.title, price: kd(opened.amountFils), quantity: 1 }],
      order: { id: opened.paymentId, reference: opened.paymentId, description: opened.title, currency: "KWD", amount: kd(opened.amountFils) },
      language,
      reference: { id: opened.paymentId },
      ...(opened.customer ? { customer: opened.customer } : {}),
      returnUrl: back,
      cancelUrl: `${back}&cancelled=1`,
      notificationUrl: `${site}/upay/webhook`,
    }),
  });
  const body = (await res.json().catch(() => null)) as { status?: boolean; message?: string; data?: { link?: string } } | null;
  const link = body?.data?.link;
  if (!res.ok || !body?.status || !link) {
    console.error("Upay charge failed", res.status, body?.message);
    throw new ConvexError("We couldn't open the payment page. Please try again.");
  }
  const sessionId = new URL(link).searchParams.get("session_id");
  if (sessionId) await ctx.runMutation(internal.payments.saveSession, { paymentId: opened.paymentId, sessionId });
  return link;
}

/** Pay for a lollipop pack. Returns the Upay page to send the person to. */
export const buyLollipops = action({
  args: { ...startArgs, lollipops: v.number() },
  returns: v.string(),
  handler: async (ctx, args): Promise<string> => {
    apiKey();
    const opened: Opened = await ctx.runMutation(internal.payments.openLollipops, { guestId: args.guestId, lollipops: args.lollipops });
    return await openPaymentPage(ctx, opened, args.origin, args.language);
  },
});

/** Pay for a print order placed on this browser. Returns the Upay page to send the person to. */
export const payOrder = action({
  args: { ...startArgs, orderId: v.id("orders") },
  returns: v.string(),
  handler: async (ctx, args): Promise<string> => {
    apiKey();
    const opened: Opened = await ctx.runMutation(internal.payments.openOrder, { guestId: args.guestId, orderId: args.orderId });
    return await openPaymentPage(ctx, opened, args.origin, args.language);
  },
});

export const openLollipops = internalMutation({
  args: { guestId, lollipops: v.number() },
  handler: async (ctx, args): Promise<Opened> => {
    const pack = LOLLIPOP_PACKS.find((p) => p.lollipops === args.lollipops);
    if (!pack) throw new ConvexError("Unknown lollipop pack.");
    const userId = await getAuthUserId(ctx);
    if (userId === null) assertGuest(args.guestId);
    const paymentId = await ctx.db.insert("payments", {
      kind: "lollipops",
      ...(userId !== null ? { userId } : { guestId: args.guestId }),
      lollipops: pack.lollipops,
      amountFils: pack.priceFils,
      status: "pending",
    });
    return { paymentId, amountFils: pack.priceFils, title: `${pack.lollipops} lollipops` };
  },
});

export const openOrder = internalMutation({
  args: { guestId, orderId: v.id("orders") },
  handler: async (ctx, args): Promise<Opened> => {
    assertGuest(args.guestId);
    const order = await ctx.db.get(args.orderId);
    if (!order || order.guestId !== args.guestId) throw new ConvexError("Order not found.");
    if (order.status === "paid") throw new ConvexError("This order is already paid.");
    const paymentId = await ctx.db.insert("payments", {
      kind: "print",
      guestId: args.guestId,
      orderId: order._id,
      amountFils: order.totalFils,
      status: "pending",
    });
    return {
      paymentId,
      amountFils: order.totalFils,
      title: `7erz print order ${order._id.slice(-8).toUpperCase()}`,
      customer: { name: order.name, mobile: `+965${order.phone}` },
    };
  },
});

export const saveSession = internalMutation({
  args: { paymentId: v.id("payments"), sessionId: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.patch(args.paymentId, { sessionId: args.sessionId });
    return null;
  },
});

type Transaction = {
  result?: string | null;
  status?: string | null;
  total_price?: string | null;
  currency_type?: string | null;
  merchant_requested_order_id?: string | null;
};

/** Upay's record of a payment, by its session (from the payment link) or its track id (from the webhook). */
async function fetchTransaction(lookup: { sessionId: string } | { trackId: string }): Promise<Transaction | null> {
  const url =
    "sessionId" in lookup
      ? `${apiBase()}/get-payment-status?session_id=${encodeURIComponent(lookup.sessionId)}`
      : `${apiBase()}/get-payment-status/${encodeURIComponent(lookup.trackId)}`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${apiKey()}`, Accept: "application/json" } });
  if (res.status === 404) return null;
  const body = (await res.json().catch(() => null)) as { status?: boolean; data?: { transaction?: Transaction } } | null;
  if (!res.ok || !body?.status) {
    console.error("Upay status check failed", res.status);
    return null;
  }
  return body.data?.transaction ?? null;
}

type Outcome = "paid" | "pending" | "failed";

/** Apply what Upay says about one of our payments. Upay's word is the only thing trusted here. */
async function applyTransaction(ctx: ActionCtx, paymentId: Id<"payments">, tx: Transaction | null): Promise<Outcome> {
  if (!tx || tx.merchant_requested_order_id !== paymentId) return "pending";
  if (tx.result === "CAPTURED") {
    const paidFils = Math.round(Number(tx.total_price ?? "0") * 1000);
    return await ctx.runMutation(internal.payments.markPaid, { paymentId, paidFils, currency: tx.currency_type ?? "" });
  }
  return tx.status === "PENDING" ? "pending" : "failed";
}

export const markPaid = internalMutation({
  args: { paymentId: v.id("payments"), paidFils: v.number(), currency: v.string() },
  handler: async (ctx, args): Promise<Outcome> => {
    const payment = await ctx.db.get(args.paymentId);
    if (!payment) return "failed";
    if (payment.status === "paid") return "paid";
    if (args.currency !== "KWD" || args.paidFils !== payment.amountFils) {
      console.error("Upay payment amount mismatch", payment._id, args.paidFils, args.currency);
      return "failed";
    }
    await ctx.db.patch(payment._id, { status: "paid", paidAt: Date.now() });
    if (payment.kind === "lollipops" && payment.lollipops) {
      await addLollipops(ctx, payment, payment.lollipops);
    }
    if (payment.kind === "print" && payment.orderId) {
      const order = await ctx.db.get(payment.orderId);
      if (order && order.status !== "paid") await ctx.db.patch(order._id, { status: "paid" });
    }
    return "paid";
  },
});

async function addLollipops(ctx: MutationCtx, payment: Doc<"payments">, n: number) {
  const wallet = payment.userId
    ? await ctx.db.query("wallets").withIndex("by_user", (q) => q.eq("userId", payment.userId)).unique()
    : await ctx.db.query("wallets").withIndex("by_guest", (q) => q.eq("guestId", payment.guestId)).unique();
  if (wallet) {
    await ctx.db.patch(wallet._id, { balance: wallet.balance + n });
  } else if (payment.userId) {
    await ctx.db.insert("wallets", { userId: payment.userId, balance: n, unlocked: [] });
  } else if (payment.guestId) {
    await ctx.db.insert("wallets", { guestId: payment.guestId, balance: n, unlocked: [] });
  }
}

export const sessionOf = internalQuery({
  args: { paymentId: v.id("payments") },
  handler: async (ctx, args) => {
    const payment = await ctx.db.get(args.paymentId);
    return payment ? { status: payment.status, sessionId: payment.sessionId ?? null } : null;
  },
});

/** Called by /paid when Upay sends the person back: checks with Upay and applies the result. */
export const confirm = action({
  args: { paymentId: v.string() },
  returns: v.union(v.literal("paid"), v.literal("pending"), v.literal("failed")),
  handler: async (ctx, args): Promise<Outcome> => {
    const paymentId = await ctx.runQuery(internal.payments.normalize, { id: args.paymentId });
    if (!paymentId) return "failed";
    const saved = await ctx.runQuery(internal.payments.sessionOf, { paymentId });
    if (!saved) return "failed";
    if (saved.status === "paid") return "paid";
    if (!saved.sessionId) return "pending";
    return await applyTransaction(ctx, paymentId, await fetchTransaction({ sessionId: saved.sessionId }));
  },
});

export const normalize = internalQuery({
  args: { id: v.string() },
  handler: async (ctx, args) => ctx.db.normalizeId("payments", args.id),
});

/** The webhook (http.ts): Upay says something happened to a payment; check it with Upay. */
export const fromWebhook = internalAction({
  args: { trackId: v.optional(v.string()), orderId: v.optional(v.string()) },
  returns: v.null(),
  handler: async (ctx, args) => {
    if (args.trackId) {
      const tx = await fetchTransaction({ trackId: args.trackId });
      const paymentId = tx?.merchant_requested_order_id
        ? await ctx.runQuery(internal.payments.normalize, { id: tx.merchant_requested_order_id })
        : null;
      if (paymentId) await applyTransaction(ctx, paymentId, tx);
      return null;
    }
    if (args.orderId) {
      const paymentId = await ctx.runQuery(internal.payments.normalize, { id: args.orderId });
      const saved = paymentId ? await ctx.runQuery(internal.payments.sessionOf, { paymentId }) : null;
      if (paymentId && saved?.sessionId && saved.status !== "paid") {
        await applyTransaction(ctx, paymentId, await fetchTransaction({ sessionId: saved.sessionId }));
      }
    }
    return null;
  },
});

/** What /paid shows: what was bought and whether it's paid. Only for the account or browser that paid. */
export const get = query({
  args: { paymentId: v.string(), guestId },
  handler: async (ctx, args) => {
    const id = ctx.db.normalizeId("payments", args.paymentId);
    const payment = id ? await ctx.db.get(id) : null;
    if (!payment) return null;
    const userId = await getAuthUserId(ctx);
    const mine = (payment.userId && payment.userId === userId) || (payment.guestId && payment.guestId === args.guestId);
    if (!mine) return null;
    return {
      kind: payment.kind,
      status: payment.status,
      lollipops: payment.lollipops ?? 0,
      amountFils: payment.amountFils,
      orderId: payment.orderId ?? null,
    };
  },
});
