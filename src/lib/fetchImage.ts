/**
 * A finished picture as stored, ready to save to the phone: stickers, cards and digital greeting
 * cards are kept exactly as they were made (story cards are redrawn instead; see storyCardImage).
 */
export async function fetchImage(src: string): Promise<Blob | null> {
  try {
    const res = await fetch(src);
    return res.ok ? await res.blob() : null;
  } catch {
    return null;
  }
}
