import { ConvexError, v } from "convex/values";
import { mutation } from "./_generated/server";
import { frame, printSize } from "./schema";
import { MAX_QUANTITY } from "./catalog";
import { findPrint, originalPriceFils } from "./originals";
import { KUWAIT_MOBILE } from "./orders";
import { assertGuest, guestId } from "./guest";

/**
 * Orders an artist's original print. The price comes from originals.ts, never from the browser.
 * Payment is not connected yet, so it waits as pending_payment.
 */
export const create = mutation({
  args: {
    guestId,
    printId: v.string(),
    size: printSize,
    frame,
    quantity: v.number(),
    name: v.string(),
    phone: v.string(),
  },
  handler: async (ctx, args) => {
    assertGuest(args.guestId);
    const print = findPrint(args.printId);
    if (!print) throw new ConvexError("Print not found.");
    if (!print.sizes.includes(args.size)) throw new ConvexError("This print doesn't come in that size.");
    if (!Number.isInteger(args.quantity) || args.quantity < 1 || args.quantity > MAX_QUANTITY) {
      throw new ConvexError(`Quantity must be between 1 and ${MAX_QUANTITY}.`);
    }
    const name = args.name.trim();
    const phone = args.phone.replace(/\s+/g, "");
    if (!name) throw new ConvexError("Please enter your name.");
    if (!KUWAIT_MOBILE.test(phone)) throw new ConvexError("Please enter an 8-digit phone number.");
    return await ctx.db.insert("printOrders", {
      guestId: args.guestId,
      printId: print.id,
      size: args.size,
      frame: args.frame,
      quantity: args.quantity,
      totalFils: originalPriceFils(print, args.size, args.frame) * args.quantity,
      name: name.slice(0, 80),
      phone,
      status: "pending_payment",
    });
  },
});
