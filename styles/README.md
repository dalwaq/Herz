# Sticker styles

Each folder here is one vibe that restyles photos with AI (the folder name is the vibe's
name in lowercase with spaces as dashes, e.g. `dq` for DQ and `poetic-beast` for Poetic Beast;
see `vibeKey` in `convex/catalog.ts`). A new vibe is added at the end of `VIBES` there, and its
picker picture goes in `public/img/vibes/<folder>.webp` (listed in `src/lib/styles.ts`).

- Put 3–8 example images in the folder (JPG, PNG or WebP, ideally under 500 KB each,
  around 1024 px on the long side): finished stickers in the style. They are for people to
  look at, not sent to the AI (see the rule below).
- `prompt.txt` is the instruction sent to the AI, with the customer's picture. It is the only
  description of the style the AI gets.

After adding or changing images, run `bun run styles` (or `node scripts/build-styles.mjs`)
to rebuild `convex/styleRefs.ts` and `src/lib/styledVibes.generated.ts`, then deploy.
A vibe only restyles photos once its folder has at least one image.

The backend restyles with ImagineArt when `IMAGINE_API_KEY` is set, otherwise with Gemini
(`GEMINI_API_KEY`).

**The rule: a model only ever gets the customer's own pictures and `prompt.txt`.** Image models
merge every picture they are given into the result (an example sticker's skyline ended up behind
a customer's Christmas tree), so the example images here are never sent to a model, by either
service. A customer can upload up to 4 pictures of their own; those are combined on purpose. They document the style and switch the vibe on. Describe the style in `prompt.txt`
instead: how it is drawn (lines, ink, colour, detail), never what the examples show. Naming their
characters or props (a smiling star, music notes, a triangle dress) puts them into every customer's
sticker just as surely as sending the pictures would. Keep it under about 1,650 characters: ImagineArt cuts the whole prompt (with the header for
several pictures) at 2,000.

`dq/gemini-skill.md` and `poetic-beast/gemini-skill.md` are the Gemini app skills the original
stickers were made with, kept for reference; each folder's `prompt.txt` is built from its skill. The website draws the ink ring and the caption
itself (`src/lib/finishSticker.ts`), shrinking the picture inside the circle to make room for a
caption, so the prompt asks for artwork without them and needs no space kept for text.
