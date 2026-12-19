import { ConvexError, v } from "convex/values";
import { action, internalMutation, type ActionCtx } from "./_generated/server";
import { internal } from "./_generated/api";
import { product } from "./schema";
import { MAX_PHOTOS, VIBES, monogramLetters, vibeKey, type MonogramLetter, type Product } from "./catalog";
import { assertGuest, guestId } from "./guest";
import { requireUserInAction } from "./users";
import { STYLE_REFS } from "./styleRefs";
import { DESIGN_STYLES } from "./designStyles";
import { fromBase64, toBase64 } from "./base64";
import { DEFAULT_IMAGINE_MODEL, restyleWithImagineArt } from "./imagineRestyle";

// Restyles an uploaded photo or sketch in a vibe's style, described in words by
// styles/<vibe>/prompt.txt. With IMAGINE_API_KEY set it uses ImagineArt (IMAGINE_IMAGE_MODEL
// optional); otherwise Google's Gemini image model with GEMINI_API_KEY (GEMINI_IMAGE_MODEL optional).
//
// THE RULE, for both: the model gets the customer's own pictures and no other image. Image models
// merge whatever pictures they're given, so an example sticker's background ended up behind a
// customer's photo. The bundled examples in styles/<vibe>/ are never sent to a model. A customer
// may give several pictures of their own (up to MAX_PHOTOS): those are combined on purpose.
// Convex provides process.env at runtime; the browser build also reads this file for types.
declare const process: { env: Record<string, string | undefined> };

const DEFAULT_MODEL = "gemini-nano-banana-2.1";
const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
/** All of one request's pictures together, well under Convex's 16 MiB argument limit. */
const MAX_TOTAL_BYTES = 10 * 1024 * 1024;
const TIMEOUT_MS = 120_000;
const DAY_MS = 24 * 60 * 60 * 1000;
/** Restyles one visitor may run per day. */
const PER_GUEST_DAILY = 10;
/** Restyles the whole site may run per day unless STYLE_DAILY_LIMIT says otherwise. */
const SITE_DAILY = 300;

/**
 * Added for wrapping paper, whose drawing is mirror-repeated edge to edge across the sheet (see
 * src/lib/wrapPattern.ts). Kept short: ImagineArt cuts the whole prompt at 2,000 characters.
 */
const WRAP_NOTE =
  "\n\nThis becomes wrapping paper, repeated edge to edge: fill the whole square right to the " +
  "edges with the subject and colour, leaving little plain paper.";

/** Closest aspect ratio the model offers; the browser then crops the result to the exact template. */
const ASPECT: Record<Product, string> = {
  sticker: "1:1",
  // Digital greeting card: portrait, shaped for a phone screen.
  "card-digital": "3:4",
  "pc-a6": "4:3",
  "pc-5x7": "4:3",
  "pc-story": "4:3",
  "ty-a6": "4:3",
  invite: "4:3",
  "wed-5x7": "4:3",
  "baby-5x7": "4:3",
  // Gift bag and box prints and the monogram are square.
  "bag-20": "1:1",
  "mono-10": "1:1",
  "box-20": "1:1",
  // Business card, 8.5 × 5.5 cm.
  "biz-card": "3:2",
  // 3 cm heart enamel pin: drawn square, the heart is cut from it.
  "pin-heart": "1:1",
  // Wrapping paper: the AI draws one square motif, which the browser repeats across the sheet.
  "wrap-a2": "1:1",
  "env-c6": "4:3",
  "env-a7": "4:3",
};

/** Counts one restyle against the daily limits, or refuses when a limit is reached. */
export const claim = internalMutation({
  args: { guestId },
  handler: async (ctx, args) => {
    const since = Date.now() - DAY_MS;
    const mine = await ctx.db
      .query("restyles")
      .withIndex("by_guest", (q) => q.eq("guestId", args.guestId).gt("_creationTime", since))
      .take(PER_GUEST_DAILY);
    if (mine.length >= PER_GUEST_DAILY) {
      throw new ConvexError("You've styled a lot of photos today. Please try again tomorrow.");
    }
    const siteLimit = Number(process.env.STYLE_DAILY_LIMIT) || SITE_DAILY;
    const site = await ctx.db
      .query("restyles")
      .withIndex("by_creation_time", (q) => q.gt("_creationTime", since))
      .take(siteLimit);
    if (site.length >= siteLimit) {
      throw new ConvexError("Styling is very busy today. Please try again tomorrow.");
    }
    await ctx.db.insert("restyles", { guestId: args.guestId });
    return null;
  },
});

/**
 * Redraws a cropped photo in the vibe's style and returns the new image's bytes. `extras` are more
 * of the customer's own pictures, combined with the photo into one piece.
 */
export const restyle = action({
  args: { guestId, vibe: v.number(), product, photo: v.bytes(), extras: v.optional(v.array(v.bytes())) },
  handler: async (ctx, args): Promise<ArrayBuffer> => {
    assertGuest(args.guestId);
    await requireUserInAction(ctx);
    const vibe = vibeKey(VIBES[args.vibe]?.name ?? "");
    const style = STYLE_REFS[vibe];
    if (!style || style.images.length === 0) throw new ConvexError("This vibe doesn't restyle photos yet.");
    const photos = [args.photo, ...(args.extras ?? [])];
    if (photos.length > MAX_PHOTOS) throw new ConvexError(`Please use at most ${MAX_PHOTOS} pictures.`);
    const total = photos.reduce((n, p) => n + p.byteLength, 0);
    if (photos.some((p) => p.byteLength === 0 || p.byteLength > MAX_PHOTO_BYTES) || total > MAX_TOTAL_BYTES) {
      throw new ConvexError("Please choose a smaller photo.");
    }
    const prompt = style.prompt + (args.product === "wrap-a2" ? WRAP_NOTE : "");
    return await generate(ctx, args.guestId, prompt, photos, ASPECT[args.product]);
  },
});

/**
 * Redraws the customer's picture for a ready-made postcard design (src/lib/postcardDesigns.ts) in
 * that design's style (convex/designStyles.ts) and returns the new image's bytes. The website then
 * places it in the design with the customer's exact words and logo.
 */
export const restyleDesign = action({
  args: { guestId, design: v.string(), photo: v.bytes() },
  handler: async (ctx, args): Promise<ArrayBuffer> => {
    assertGuest(args.guestId);
    await requireUserInAction(ctx);
    const style = Object.prototype.hasOwnProperty.call(DESIGN_STYLES, args.design) ? DESIGN_STYLES[args.design] : undefined;
    if (!style) throw new ConvexError("This design doesn't restyle pictures.");
    if (args.photo.byteLength === 0 || args.photo.byteLength > MAX_PHOTO_BYTES) throw new ConvexError("Please choose a smaller photo.");
    return await generate(ctx, args.guestId, style.prompt, [args.photo], style.aspect);
  },
});

/**
 * How a monogram is drawn: the two letters merged into one embossed calligraphic mark, like the
 * house example (public/img/monograms/embossed.webp). Described in words only: THE RULE above.
 */
const monogramPrompt = ([a, b]: [MonogramLetter, MonogramLetter]) => {
  const same = a.letter === b.letter;
  const letters = same
    ? `the Arabic letter ${a.letter} (${a.name}, ${a.dots}) twice`
    : `the Arabic letters ${a.letter} (${a.name}, ${a.dots}) and ${b.letter} (${b.name}, ${b.dots})`;
  return (
    `The image shows ${letters}, typed plainly. Redraw them as ONE monogram made of exactly these ` +
    "two letters and nothing else. The two letters cross over and weave through each other, " +
    (a.joinsNext ? "and may also join with one connecting stroke. " : "without being joined into a word. ") +
    "Each letter keeps its correct isolated Arabic shape, stays easy to read, and has only its own " +
    "dots. Add no other letters, words, numbers, dots, diacritics, flourishes or ornaments.\n\n" +
    "Style: bold, smooth, rounded calligraphic strokes that taper to fine points. Blind-embossed: " +
    "the letters are raised from the paper, white on white, no ink, no colour, shown only by soft " +
    "shadows from light coming from the top left.\n\n" +
    "Paper: one flat sheet of plain white matte paper with a fine, even texture, filling the whole " +
    "image edge to edge, seen straight on. No paper edges, corners, folds, curls, cards, table, " +
    "frame or background. The monogram is centred with plenty of empty paper around it."
  );
};

/**
 * Draws a monogram from two letters and returns the image's bytes. `photo` is the two letters typed
 * plainly (drawn by the website), which the model redraws merged into one embossed mark.
 */
export const drawMonogram = action({
  args: { guestId, letters: v.string(), photo: v.bytes() },
  handler: async (ctx, args): Promise<ArrayBuffer> => {
    assertGuest(args.guestId);
    await requireUserInAction(ctx);
    const letters = monogramLetters(args.letters);
    if (!letters) throw new ConvexError("Please type two Arabic letters.");
    if (args.photo.byteLength === 0 || args.photo.byteLength > MAX_PHOTO_BYTES) throw new ConvexError("We couldn't draw these letters. Please try again.");
    return await generate(ctx, args.guestId, monogramPrompt(letters), [args.photo], ASPECT["mono-10"]);
  },
});

/** Counts the restyle against the daily limits, then redraws the pictures with ImagineArt or Gemini. */
async function generate(ctx: ActionCtx, guest: string, prompt: string, photos: ArrayBuffer[], aspectRatio: string): Promise<ArrayBuffer> {
  const imagineKey = process.env.IMAGINE_API_KEY;
  const key = process.env.GEMINI_API_KEY;
  if (!imagineKey && !key) throw new ConvexError("Styling isn't set up yet. Please try again later.");
  await ctx.runMutation(internal.styles.claim, { guestId: guest });

  if (imagineKey) {
    return await restyleWithImagineArt(ctx.storage, {
      key: imagineKey,
      model: process.env.IMAGINE_IMAGE_MODEL || DEFAULT_IMAGINE_MODEL,
      prompt,
      photos,
      aspectRatio,
    });
  }
  if (!key) throw new ConvexError("Styling isn't set up yet. Please try again later.");

  const model = process.env.GEMINI_IMAGE_MODEL || DEFAULT_MODEL;
  const body = {
    contents: [
      {
        role: "user",
        parts: [
          { text: prompt },
          // Only the customer's pictures: see THE RULE above.
          {
            text:
              photos.length === 1
                ? "The customer's photo or sketch. Redraw only this image, in the style above:"
                : `The customer's ${photos.length} photos or sketches. Combine them into one artwork in the style above, ` +
                  "keeping the subjects of each together in a single scene, and add nothing that is not in them:",
          },
          ...photos.map((p) => ({ inlineData: { mimeType: "image/jpeg", data: toBase64(new Uint8Array(p)) } })),
        ],
      },
    ],
    generationConfig: {
      responseModalities: ["IMAGE"],
      imageConfig: { aspectRatio },
    },
  };

  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify(body),
      signal: abort.signal,
    });
  } catch {
    throw new ConvexError("Styling took too long. Please try again.");
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) {
    // Logged for the developer (never the key); the visitor gets a plain message.
    console.error(`Gemini ${model} returned ${res.status}: ${(await res.text()).slice(0, 500)}`);
    throw new ConvexError("We couldn't style this photo. Please try again.");
  }
  const json = (await res.json()) as GeminiResponse;
  const image = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)?.inlineData;
  if (!image?.data) {
    console.error(`Gemini ${model} returned no image: ${json.promptFeedback?.blockReason ?? json.candidates?.[0]?.finishReason ?? "unknown"}`);
    throw new ConvexError("We couldn't style this photo. Please try a different one.");
  }
  return fromBase64(image.data).buffer as ArrayBuffer;
}

type GeminiResponse = {
  candidates?: { finishReason?: string; content?: { parts?: { inlineData?: { mimeType?: string; data?: string } }[] } }[];
  promptFeedback?: { blockReason?: string };
};
