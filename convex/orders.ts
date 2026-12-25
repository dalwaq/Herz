import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { paper } from "./schema";
import { MAX_QUANTITY, PRINT_PRICE_FILS, isDigital } from "./catalog";
import { assertGuest, guestId } from "./guest";

export const KUWAIT_MOBILE = /^[0-9]{8}$/;

/** Places a print order. Payment is not connected yet, so it waits as pending_payment. */
export const create = mutation({
  args: {
    guestId,
    stickerId: v.id("stickers"),
    quantity: v.number(),
    paper,
    name: v.string(),
    phone: v.string(),
  },
  handler: async (ctx, args) => {
    assertGuest(args.guestId);
    const sticker = await ctx.db.get(args.stickerId);
    if (!sticker || sticker.guestId !== args.guestId) throw new ConvexError("Sticker not found.");
    if (isDigital(sticker.product)) throw new ConvexError("Digital greeting cards aren't printed.");
    if (!Number.isInteger(args.quantity) || args.quantity < 1 || args.quantity > MAX_QUANTITY) {
      throw new ConvexError(`Quantity must be between 1 and ${MAX_QUANTITY}.`);
    }
    const name = args.name.trim();
    const phone = args.phone.replace(/\s+/g, "");
    if (!name) throw new ConvexError("Please enter your name.");
    if (!KUWAIT_MOBILE.test(phone)) throw new ConvexError("Please enter an 8-digit phone number.");
    return await ctx.db.insert("orders", {
      guestId: args.guestId,
      stickerId: sticker._id,
      quantity: args.quantity,
      paper: args.paper,
      totalFils: PRINT_PRICE_FILS[sticker.product] * args.quantity,
      name: name.slice(0, 80),
      phone,
      status: "pending_payment",
    });
  },
});

export const get = query({
  args: { guestId, id: v.string() },
  handler: async (ctx, args) => {
    assertGuest(args.guestId);
    const id = ctx.db.normalizeId("orders", args.id);
    const order = id ? await ctx.db.get(id) : null;
    if (!order || order.guestId !== args.guestId) return null;
    return {
      _id: order._id,
      stickerId: order.stickerId,
      quantity: order.quantity,
      paper: order.paper,
      totalFils: order.totalFils,
      status: order.status,
    };
  },
});
