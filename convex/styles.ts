import { ConvexError, v } from "convex/values";
import { action, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";
import { product } from "./schema";
import { VIBES, type Product } from "./catalog";
import { assertGuest, guestId } from "./guest";
import { requireUserInAction } from "./users";
import { STYLE_REFS } from "./styleRefs";
import { fromBase64, toBase64 } from "./base64";
import { DEFAULT_IMAGINE_MODEL, restyleWithImagineArt } from "./imagineRestyle";

// Restyles an uploaded photo or sketch in a vibe's style, described by styles/<vibe>/prompt.txt.
// With IMAGINE_API_KEY set it uses ImagineArt (IMAGINE_IMAGE_MODEL optional), which gets only the
// customer's picture (see imagineRestyle.ts); otherwise Google's Gemini image model with
// GEMINI_API_KEY (GEMINI_IMAGE_MODEL optional), which also gets the bundled example images.
// Convex provides process.env at runtime; the browser build also reads this file for types.
declare const process: { env: Record<string, string | undefined> };

const DEFAULT_MODEL = "gemini-nano-banana-2.1";
const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
const TIMEOUT_MS = 120_000;
const DAY_MS = 24 * 60 * 60 * 1000;
/** Restyles one visitor may run per day. */
const PER_GUEST_DAILY = 10;
/** Restyles the whole site may run per day unless STYLE_DAILY_LIMIT says otherwise. */
const SITE_DAILY = 300;

/** Closest aspect ratio the model offers; the browser then crops the result to the exact template. */
const ASPECT: Record<Product, string> = {
  sticker: "1:1",
  "pc-a6": "4:3",
  "pc-5x7": "4:3",
  "pc-story": "4:3",
  invite: "4:3",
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

/** Redraws a cropped photo in the vibe's style and returns the new image's bytes. */
export const restyle = action({
  args: { guestId, vibe: v.number(), product, photo: v.bytes() },
  handler: async (ctx, args): Promise<ArrayBuffer> => {
    assertGuest(args.guestId);
    await requireUserInAction(ctx);
    const vibe = VIBES[args.vibe]?.name.toLowerCase() ?? "";
    const style = STYLE_REFS[vibe];
    if (!style || style.images.length === 0) throw new ConvexError("This vibe doesn't restyle photos yet.");
    if (args.photo.byteLength === 0 || args.photo.byteLength > MAX_PHOTO_BYTES) {
      throw new ConvexError("Please choose a smaller photo.");
    }
    const imagineKey = process.env.IMAGINE_API_KEY;
    const key = process.env.GEMINI_API_KEY;
    if (!imagineKey && !key) throw new ConvexError("Styling isn't set up yet. Please try again later.");
    await ctx.runMutation(internal.styles.claim, { guestId: args.guestId });

    if (imagineKey) {
      return await restyleWithImagineArt(ctx.storage, {
        key: imagineKey,
        model: process.env.IMAGINE_IMAGE_MODEL || DEFAULT_IMAGINE_MODEL,
        prompt: style.prompt,
        photo: args.photo,
        aspectRatio: ASPECT[args.product],
      });
    }
    if (!key) throw new ConvexError("Styling isn't set up yet. Please try again later.");

    const model = process.env.GEMINI_IMAGE_MODEL || DEFAULT_MODEL;
    const body = {
      contents: [
        {
          role: "user",
          parts: [
            { text: style.prompt },
            // The examples teach the drawing style only; their subjects (a succulent, buildings)
            // must never appear in a customer's sticker.
            {
              text:
                "Style examples (for the drawing style ONLY: linework, washes, colour and paper). " +
                "Do not draw, copy or combine anything shown in them:",
            },
            ...style.images.map((img) => ({ inlineData: { mimeType: img.mimeType, data: img.data } })),
            { text: "The customer's photo or sketch. Redraw only this image's own subject, in the style above:" },
            { inlineData: { mimeType: "image/jpeg", data: toBase64(new Uint8Array(args.photo)) } },
          ],
        },
      ],
      generationConfig: {
        responseModalities: ["IMAGE"],
        imageConfig: { aspectRatio: ASPECT[args.product] },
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
  },
});

type GeminiResponse = {
  candidates?: { finishReason?: string; content?: { parts?: { inlineData?: { mimeType?: string; data?: string } }[] } }[];
  promptFeedback?: { blockReason?: string };
};
