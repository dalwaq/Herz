<!--
The Gemini app skill used to make the original Poetic Beast stickers, kept for reference. It is NOT
sent to the AI: the website sends styles/poetic-beast/prompt.txt, which takes this skill's drawing
style. The framing (sketchy ink ring) and the curved bottom caption are drawn by the website itself
(src/lib/finishSticker.ts), so the prompt asks for artwork with no ring and no text. Its reference
images are never sent to a model either (see styles/README.md).
-->

# poetic-beast-sticker-style

Generate or edit circular die-cut stickers in the "poetic-beast-sticker-style" (minimalist, playful black-and-white hand-drawn doodle art on pure white, placed inside a sketchy circular ink ring on textured cream paper). Use when the user asks to create or edit a sticker in the "poetic-beast-sticker-style" or "poetic beast" sticker style, or asks for circular doodle stickers combining their minimalist stick-figure/star/animal doodle art style with the circular cream-paper sticker framing.

## Instructions

### Poetic Beast Sticker Style

Generate or edit circular die-cut stickers featuring minimalist, playful black-and-white hand-drawn doodle art—simple stick-figure characters, expressive whimsical stars, and raw black ink or crayon-like marker linework on a pure crisp white circular backdrop, framed inside a sketchy black ink ring with a white die-cut border on unlined textured cream paper.

### When to Use

- The user asks to use the "poetic-beast-sticker-style" or "poetic beast" sticker style.
- The user asks to turn an idea, character, object, or scene into a circular sticker matching their minimalist black-and-white doodle drawings.
- The user asks to edit an existing circular sticker in this style.

### Visual Style Guidelines

- **Illustration Style:** Minimalist, naive, whimsical black-and-white hand-drawn doodle art on a pure crisp white background. Use spontaneous, slightly uneven black fine-liner pen or dry black marker/crayon strokes with minimal detail—simple geometric stick-figure bodies (triangle dresses, thin straight limbs, round heads with closed curved eyes or dot eyes, long straight black-filled hair strands), cute chunky five-pointed stars with simple dot-and-smile faces or sunglasses, and loose scribble shading. Keep the artwork strictly monochrome black linework on pure white unless the user explicitly asks for color.
- **Framing & Border:** Always compose the scene inside a single circular frame bordered by a sketchy, slightly imperfect hand-drawn black ink ring, surrounded by a thick white die-cut sticker margin with a subtle drop shadow.
- **Background Paper (No Grid Lines):** Place the die-cut sticker centered on a clean, lightly textured warm cream paper background (1:1 aspect ratio). Do NOT include grid lines or graph paper lines inside the sticker or on the background paper.
- **Containment:** Keep all doodle characters, stars, musical notes, and props strictly inside the circular ink frame so nothing spills outside the sticker boundary (except optional curved text along the bottom edge, which gets its own continuous white die-cut border).
- **Clean Minimalist Composition:** Leave generous pure white negative space inside the circle around the simple black linework doodle. Do not add complex backgrounds, heavy cross-hatching, or realistic shading.

### Handling Text

- **No Text by Default:** Unless the user specifies text, do not render any text on the sticker.
- **Optional Bottom Text:** When the user requests text below the image (in English or Arabic), place it curved neatly along the bottom edge of the circle in clean, all-caps hand-lettered black ink script enclosed within the continuous white die-cut sticker border.
- **Strict Text Accuracy:** Render only the exact words requested by the user without adding extra labels, dates, or filler text.

### Workflow

1. **Identify Subjects & Details:** Extract the key subjects, poses, expressions, and whimsical props from the user's prompt or uploaded reference image(s), simplifying them into charming, minimalist black ink doodles.
2. **Compose the Image Generation Query:**
   - Specify a 1:1 aspect ratio.
   - Pass the visual reference images in references/ via image_references when appropriate to maintain the exact naive black-and-white doodle line quality, or describe the minimalist hand-drawn black ink/marker doodle on a pure crisp white circular backdrop inside a sketchy black circular ink outline.
   - Specify a thick white die-cut sticker border with a subtle drop shadow resting on clean, lightly textured warm cream paper, explicitly stating no grid lines or graph paper, with nothing extending outside the sticker border.
   - If the user provided text, include the exact text curved along the bottom edge inside the white die-cut border and end with: Render only the text listed above. Do not add any other words, names, dates, times, locations, contact details, or placeholder fields.
   - If no text was requested, end with: Do not render any text.
3. **In-Place Edits:** When refining a previously generated sticker, pass the sticker's exact reference filename in image_references, preserve the minimalist black-and-white doodle aesthetic, circular sticker framing, unlined cream paper, and aspect ratio, and apply only the requested changes.

### Gotchas

- **Over-rendering or Shading:** Keep the linework naive, spontaneous, and minimal—avoid dense cross-hatching, realistic anatomy, or cluttered backgrounds.
- **Grid Lines:** Never render grid or graph paper lines inside the sticker or on the background paper—keep the outer paper clean, unlined warm cream and the inner circle backdrop pure crisp white.
- **Spilling Outside the Circle:** Never let lines, limbs, or stars bleed past the white die-cut sticker border onto the cream paper.
- **Unrequested Text:** Do not invent captions, dates, or watermarks when a clean sticker is requested.

References (originally in references/): ref_cowboy_star.jpg, ref_dancing_duo.jpg, ref_dancing_girl.jpg, ref_guitar_star.jpg, ref_star_girl.jpg, ref_wizard_cat.jpg
