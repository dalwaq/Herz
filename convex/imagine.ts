import { ConvexError, v } from "convex/values";
import { action } from "./_generated/server";
import { internal } from "./_generated/api";
import { assertGuest, guestId } from "./guest";
import { requireUserInAction } from "./users";
import { ImagineError, generateImage } from "./imagineArt";

// Draws a round sticker from a short description, in DQ's style, with the ImagineArt API.
// Needs the IMAGINE_API_KEY Convex environment variable (`bun run imagine:key` copies it
// from .env.local). Counts against the same daily limits as photo restyles (styles.ts).

const MIN_IDEA = 3;
const MAX_IDEA = 300;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

/** DQ's sticker style, written for text-to-image. Mirrors styles/dq/prompt.txt; edit both together. */
const DQ_STYLE = [
  "Round sticker artwork, hand drawn in the DQ style.",
  "One main subject, drawn large, close up and centred, filling about 75% of the image; the image will be cut into a circle.",
  "Loose, confident black ink and pencil linework with sketchy construction lines that overshoot the corners, light cross-hatching in the shadows and a few stippled dots.",
  "Soft, transparent watercolour and marker washes laid over the lines, slightly bleeding past them.",
  "Restrained palette: warm amber, honey gold and cream for light, soft greys for shade, with only a gentle hint of the subject's own colours.",
  "Warm off-white, textured paper showing through the washes. The background runs to all four edges; no frame, border, box, panel or blank margin.",
  "Keep a thin curved strip along the bottom edge light and simple, because a caption is written there.",
  "No text, letters, labels, numbers, circles or sticker outlines in the image.",
].join(" ");

/** Generates a DQ-style sticker image from a visitor's description and returns its bytes. */
export const sticker = action({
  args: { guestId, idea: v.string() },
  handler: async (ctx, args): Promise<ArrayBuffer> => {
    assertGuest(args.guestId);
    await requireUserInAction(ctx);
    const idea = args.idea.trim().replace(/\s+/g, " ");
    if (idea.length < MIN_IDEA) throw new ConvexError("Tell us a little more about your sticker.");
    if (idea.length > MAX_IDEA) throw new ConvexError(`Please keep the description under ${MAX_IDEA} characters.`);
    await ctx.runMutation(internal.styles.claim, { guestId: args.guestId });

    let url: string;
    try {
      const result = await generateImage(`${DQ_STYLE}\n\nSubject: ${idea}`, { aspectRatio: "1:1", timeoutMs: 110_000 });
      url = result.images[0]!;
    } catch (err) {
      // The developer sees the reason in the Convex logs (never the key); the visitor gets a plain message.
      if (err instanceof ImagineError) {
        console.error(`ImagineArt ${err.code}${err.status ? ` (${err.status})` : ""}: ${err.message}`);
        throw new ConvexError(visitorMessage(err));
      }
      console.error("ImagineArt call threw", err);
      throw new ConvexError("We couldn't draw this sticker. Please try again.");
    }

    // Fetched here, not in the browser, so the site doesn't depend on the image host's CORS rules.
    const res = await fetch(url).catch(() => null);
    if (!res?.ok) {
      console.error(`ImagineArt image download failed: ${res?.status ?? "network error"}`);
      throw new ConvexError("We couldn't draw this sticker. Please try again.");
    }
    const bytes = await res.arrayBuffer();
    if (bytes.byteLength === 0 || bytes.byteLength > MAX_IMAGE_BYTES) {
      console.error(`ImagineArt image was ${bytes.byteLength} bytes`);
      throw new ConvexError("We couldn't draw this sticker. Please try again.");
    }
    return bytes;
  },
});

function visitorMessage(err: ImagineError): string {
  switch (err.code) {
    case "timeout":
      return "Drawing took too long. Please try again.";
    case "rate_limited":
      return `Lots of people are drawing right now. Please try again in ${err.retryAfter ?? 30} seconds.`;
    case "bad_request":
    case "failed":
      return "We couldn't draw that. Please try describing it differently.";
    case "missing_key":
    case "bad_key":
    case "no_credits":
      return "Drawing stickers isn't available right now. Please try again later.";
    default:
      return "We couldn't draw this sticker. Please try again.";
  }
}
