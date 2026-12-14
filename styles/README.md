# Sticker styles

Each folder here is one vibe that restyles photos with AI (the folder name is the vibe's
name in lowercase, e.g. `dq` for the DQ vibe).

- Put 3–8 example images in the folder (JPG, PNG or WebP, ideally under 500 KB each,
  around 1024 px on the long side). Use finished stickers in the style, not photos,
  and pick examples that agree on line, colour and texture.
- `prompt.txt` is the instruction sent with them. Edit it to describe the style better.

After adding or changing images, run `bun run styles` (or `node scripts/build-styles.mjs`)
to rebuild `convex/styleRefs.ts` and `src/lib/styledVibes.generated.ts`, then deploy.
A vibe only restyles photos once its folder has at least one image.

The backend restyles with ImagineArt when `IMAGINE_API_KEY` is set, otherwise with Gemini
(`GEMINI_API_KEY`). ImagineArt gets only the customer's picture and `prompt.txt`: it blends every
image it is given into the result, so the examples are never sent to it. Gemini also gets the
examples (up to 8), labelled as style references only. Keep `prompt.txt` under about 1,750
characters: ImagineArt cuts the whole prompt at 2,000.

`dq/gemini-skill.md` is the Gemini app skill the original DQ stickers were made with, kept for
reference; `dq/prompt.txt` is built from it. The website draws the ink ring and the caption
itself (`src/lib/finishSticker.ts`), so the prompt asks for artwork without them.
