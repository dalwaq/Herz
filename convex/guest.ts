import { ConvexError, v } from "convex/values";

// Visitors are anonymous until sign-in is built. Each browser keeps a random
// guest key (a UUID) and passes it with every call that reads or changes its own data.
export const guestId = v.string();

const GUEST = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function assertGuest(id: string): void {
  if (!GUEST.test(id)) throw new ConvexError("Invalid guest key.");
}
