import { ConvexError } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { fromBase64 } from "./base64";

// Restyles a photo with ImagineArt's image edit model (https://platform.imagine.art/docs).
// The model takes image links rather than bytes, so the photo and the chosen style examples are
// kept in Convex file storage just long enough to be read by URL, then deleted.

const API = "https://api.imagine.art/v1";
export const DEFAULT_IMAGINE_MODEL = "imagineart-2.0-edit";
/** The edit model takes at most 3 images (`image_urls`): the photo plus two style examples. */
export const MAX_STYLE_IMAGES = 2;
const MAX_PROMPT = 2000;
const POLL_MS = 3_000;
const DEADLINE_MS = 150_000;

const PROMPT_HEADER =
  "The first image is the photo to redraw. The other images are examples of the style: " +
  "copy their linework, colour and paper texture, not their subjects.\n\n";

const COULDNT = "We couldn't style this photo. Please try again.";
const REJECTED = "We couldn't style this photo. Please try a different one.";

export type StyleImage = { name: string; mimeType: string; data: string };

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

/** The preferred examples (by file name) first, topped up from the rest, at most MAX_STYLE_IMAGES. */
export function pickStyleImages(images: StyleImage[], preferred: readonly string[] = []): StyleImage[] {
  const chosen: StyleImage[] = [];
  for (const name of preferred) {
    const image = images.find((i) => i.name === name);
    if (image && !chosen.includes(image)) chosen.push(image);
  }
  for (const image of images) if (!chosen.includes(image)) chosen.push(image);
  return chosen.slice(0, MAX_STYLE_IMAGES);
}

export async function restyleWithImagineArt(
  storage: Storage,
  req: { key: string; model: string; prompt: string; photo: ArrayBuffer; styleImages: StyleImage[]; aspectRatio: string },
  io: Io = defaultIo,
): Promise<ArrayBuffer> {
  const auth = { Authorization: `Bearer ${req.key}` };
  let prompt = PROMPT_HEADER + req.prompt;
  if (prompt.length > MAX_PROMPT) {
    console.warn(`ImagineArt prompt is ${prompt.length} characters; trimmed to ${MAX_PROMPT}. Shorten prompt.txt.`);
    prompt = prompt.slice(0, MAX_PROMPT);
  }

  const stored: Id<"_storage">[] = [];
  try {
    stored.push(await storage.store(new Blob([req.photo], { type: "image/jpeg" })));
    for (const image of req.styleImages.slice(0, MAX_STYLE_IMAGES)) {
      stored.push(await storage.store(new Blob([fromBase64(image.data).buffer as ArrayBuffer], { type: image.mimeType })));
    }
    const urls = await Promise.all(stored.map((id) => storage.getUrl(id)));
    if (urls.some((u) => !u)) throw new Error("a stored image has no URL");

    const submit = await io.fetch(`${API}/image/generate`, {
      method: "POST",
      headers: { ...auth, "Content-Type": "application/json" },
      body: JSON.stringify({ model: req.model, input: { prompt, image_urls: urls, aspect_ratio: req.aspectRatio } }),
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
