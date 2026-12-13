import { httpRouter } from "convex/server";
import { internal } from "./_generated/api";
import { httpAction } from "./_generated/server";

// The app's own web routes. Sign-in components add theirs under their own prefix (convex.config.ts).
const http = httpRouter();

/**
 * Upay's payment notification (the charge's notificationUrl). Its contents are only a hint of
 * which payment changed: payments.fromWebhook asks Upay's status API before anything is marked
 * paid, so a forged call can't add lollipops. Upay's docs don't say how the call is encoded, so
 * JSON, form posts and query strings are all read.
 */
const notify = httpAction(async (ctx, request) => {
  const fields = new URL(request.url).searchParams;
  if (request.method === "POST") {
    const text = await request.text();
    try {
      for (const [k, val] of Object.entries(JSON.parse(text) as Record<string, unknown>)) {
        if (typeof val === "string" || typeof val === "number") fields.set(k, String(val));
      }
    } catch {
      for (const [k, val] of new URLSearchParams(text)) fields.set(k, val);
    }
  }
  const trackId = fields.get("track_id") || undefined;
  const orderId = fields.get("requested_order_id") || fields.get("merchant_requested_order_id") || undefined;
  if (trackId || orderId) {
    await ctx.scheduler.runAfter(0, internal.payments.fromWebhook, { trackId, orderId });
  }
  return new Response(null, { status: 200 });
});

http.route({ path: "/upay/webhook", method: "POST", handler: notify });
http.route({ path: "/upay/webhook", method: "GET", handler: notify });

export default http;
