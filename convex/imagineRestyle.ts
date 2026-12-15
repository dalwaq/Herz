import { ConvexError } from "convex/values";
import type { Id } from "./_generated/dataModel";

// Restyles a photo or sketch with ImagineArt's image edit model (https://platform.imagine.art/docs).
// The model takes image links rather than bytes, so the photo is kept in Convex file storage just
// long enough to be read by URL, then deleted.
//
// Only the customer's own pictures are sent: one, or several (up to MAX_PHOTOS) for the model to
// combine into one piece. The edit model has no "style only" input: every image it gets is treated
// as content and blended into the result (the DQ examples' succulent kept turning up in people's
// stickers). So the style is described in words (styles/<vibe>/prompt.txt).

const API = "https://api.imagine.art/v1";
export const DEFAULT_IMAGINE_MODEL = "imagineart-2.0-edit";
const MAX_PROMPT = 2000;
const POLL_MS = 3_000;
const DEADLINE_MS = 150_000;

const PROMPT_HEADER =
  "Redraw this image (a photo or a sketch) as new artwork. Keep exactly its own subject and " +
  "composition; change only how it is drawn, as described below. Add no objects, plants or " +
  "people that are not in this image.\n\n";

/** For several pictures: the customer's own, to be combined into one scene. */
export const combineHeader = (n: number) =>
  `Combine these ${n} images (photos or sketches) into one new artwork: keep the subjects of each ` +
  "and arrange them together in a single scene, drawn as described below. Add no objects, plants " +
  "or people that are not in these images.\n\n";

export const promptHeader = (photos: number) => (photos > 1 ? combineHeader(photos) : PROMPT_HEADER);

const COULDNT = "We couldn't style this photo. Please try again.";
const REJECTED = "We couldn't style this photo. Please try a different one.";

type Storage = {
  store(blob: Blob): Promise<Id<"_storage">>;
  getUrl(id: Id<"_storage">): Promise<string | null>;
  delete(id: Id<"_storage">): Promise<void>;
};

/** Network and timing, injectable so the flow can be exercised without the real API. */
export type Io = { fetch: typeof fetch; sleep: (ms: number) => Promise<void>; now: () => number };
const defaultIo: Io = {
  fetch: (input, init) => fetch(input, init),
  sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  now: () => Date.now(),
};

export async function restyleWithImagineArt(
  storage: Storage,
  req: { key: string; model: string; prompt: string; photos: ArrayBuffer[]; aspectRatio: string },
  io: Io = defaultIo,
): Promise<ArrayBuffer> {
  const auth = { Authorization: `Bearer ${req.key}` };
  let prompt = promptHeader(req.photos.length) + req.prompt;
  if (prompt.length > MAX_PROMPT) {
    console.warn(`ImagineArt prompt is ${prompt.length} characters; trimmed to ${MAX_PROMPT}. Shorten prompt.txt.`);
    prompt = prompt.slice(0, MAX_PROMPT);
  }

  const stored: Id<"_storage">[] = [];
  try {
    // THE RULE: the model gets the customer's own pictures and nothing else. Any other image (an
    // example sticker, another customer's sticker) gets merged into the result: a Christmas tree
    // came back pasted onto an example sticker's skyline. Only req.photos go in `image_urls`.
    const photoUrls: string[] = [];
    for (const photo of req.photos) {
      const photoId = await storage.store(new Blob([photo], { type: "image/jpeg" }));
      stored.push(photoId);
      const photoUrl = await storage.getUrl(photoId);
      if (!photoUrl) throw new Error("the stored photo has no URL");
      photoUrls.push(photoUrl);
    }

    const submit = await io.fetch(`${API}/image/generate`, {
      method: "POST",
      headers: { ...auth, "Content-Type": "application/json" },
      body: JSON.stringify({ model: req.model, input: { prompt, image_urls: photoUrls, aspect_ratio: req.aspectRatio } }),
    });
    if (!submit.ok) throw await apiError(submit, "submit");
    const submitted = (await submit.json()) as { id?: string; data?: { id?: string } };
    const id = submitted.data?.id ?? submitted.id;
    if (!id) {
      console.error(`ImagineArt submit returned no generation id: ${JSON.stringify(submitted).slice(0, 300)}`);
      throw new ConvexError(COULDNT);
    }

    const url = await waitForImage(id, auth, io);
    const image = await io.fetch(url);
    if (!image.ok) {
      console.error(`ImagineArt image download returned ${image.status}`);
      throw new ConvexError(COULDNT);
    }
    return await image.arrayBuffer();
  } catch (err) {
    if (err instanceof ConvexError) throw err;
    console.error(`ImagineArt restyle failed: ${err instanceof Error ? err.message : String(err)}`);
    throw new ConvexError(COULDNT);
  } finally {
    await Promise.all(stored.map((id) => storage.delete(id).catch(() => {})));
  }
}

/** Polls the generation until it completes and returns the first output image URL. */
async function waitForImage(id: string, auth: Record<string, string>, io: Io): Promise<string> {
  const deadline = io.now() + DEADLINE_MS;
  let wait = POLL_MS;
  for (;;) {
    if (io.now() + wait > deadline) throw new ConvexError("Styling took too long. Please try again.");
    await io.sleep(wait);
    wait = POLL_MS;
    const res = await io.fetch(`${API}/generations/${encodeURIComponent(id)}/status`, { headers: auth });
    if (res.status === 429) {
      wait = Math.max(POLL_MS, (Number(res.headers.get("Retry-After")) || 0) * 1000);
      continue;
    }
    if (res.status >= 500) continue;
    if (!res.ok) throw await apiError(res, "status");
    const body = (await res.json()) as { data?: { status?: string; images?: { url?: string }[] } };
    const status = body.data?.status;
    if (status === "completed") {
      const url = body.data?.images?.find((i) => i.url)?.url;
      if (!url) {
        console.error(`ImagineArt generation ${id} completed without an image`);
        throw new ConvexError(COULDNT);
      }
      return url;
    }
    if (status === "failed") {
      console.error(`ImagineArt generation ${id} failed`);
      throw new ConvexError(REJECTED);
    }
  }
}

/** Logs the API's answer for the developer (never the key) and gives the visitor a plain message. */
async function apiError(res: Response, step: string): Promise<ConvexError<string>> {
  console.error(`ImagineArt ${step} returned ${res.status}: ${(await res.text()).slice(0, 500)}`);
  if (res.status === 402) return new ConvexError("Styling is paused right now. Please try again later.");
  if (res.status === 422 || res.status === 451) return new ConvexError(REJECTED);
  if (res.status === 429) return new ConvexError("Styling is very busy right now. Please try again in a minute.");
  return new ConvexError(COULDNT);
}
