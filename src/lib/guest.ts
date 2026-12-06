const KEY = "herz.guest";

/** A random key that identifies this browser until sign-in is built. */
export function getGuestId(): string {
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
  }
  return id;
}

export const guestId = getGuestId();
