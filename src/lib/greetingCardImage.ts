/**
 * The finished digital greeting card, ready to send or save: the stored picture itself, which
 * already has its design, greeting and name drawn in (see lib/greetingCards).
 */
export async function greetingCardImage(src: string): Promise<Blob | null> {
  try {
    const res = await fetch(src);
    return res.ok ? await res.blob() : null;
  } catch {
    return null;
  }
}
