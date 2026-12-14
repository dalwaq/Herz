<!--
The Gemini app skill used to make the original DQ stickers, kept for reference. It is NOT sent
to the AI: the website sends styles/dq/prompt.txt, which takes this skill's drawing style and
clean-up rules. The framing (sketchy ink ring) and the curved bottom caption are drawn by the
website itself (src/lib/finishSticker.ts), so the prompt asks for artwork with no ring and no text.
-->

# dq-sketch-style-circle

Generate or edit circular die-cut stickers in the user's custom sketching style (bold black ink on clean textured cream paper without grid lines, with expressive cross-hatching and natural color washes/markers). Use when the user asks to create, turn a photo/object/person/scene into, or edit a sticker in the "DQ sketch style circle" style or asks for circular sketchy stickers in their sketching style.

## Instructions

### DQ Sketch Style Circle

Generate or edit circular die-cut stickers in the user's custom sketching style—bold, expressive black ink or fine-liner penwork with parallel hatching and cross-hatching paired with natural color washes or markers, on clean, unlined textured cream paper with circular sticker framing.

### When to Use

- The user asks to use the "DQ sketch style circle" style.
- The user uploads a photo (people, pets, figurines, cars, food, objects, or scenes) and asks to turn it into a circular sticker matching this series.
- The user asks to edit an existing circular sticker in this style (changing colors, adjusting elements, or adding/modifying curved text below).

### Visual Style Guidelines

- **Illustration Style:** Hand-drawn sketchy black ink or fine-liner pen linework with bold, expressive, rapidly drawn contours and aggressive, thick parallel hatching and cross-hatching to build shadows, volume, and texture—paired with natural color washes, colored markers, or watercolor fills (not strictly black and white; preserve and translate the subject's natural colors into sketchy washes unless the user explicitly asks for monochrome).
- **Framing & Border:** Always compose the scene inside a single circular frame bordered by a sketchy, slightly imperfect hand-drawn black ink ring, surrounded by a thick white die-cut sticker margin with a subtle drop shadow.
- **Background Paper (No Grid Lines):** Place the die-cut sticker centered on a clean, lightly textured warm cream paper background (1:1 aspect ratio). Do NOT include grid lines or graph paper lines inside the sticker or on the background paper.
- **Containment:** Keep all subjects, backgrounds, and props strictly inside the circular ink frame so nothing spills outside the sticker boundary (except optional curved text along the bottom edge, which gets its own continuous white die-cut border).
- **Clean Backgrounds:** When turning a photo into a sticker, remove distracting real-world clutter (such as phone UI, screenshots, laptop keyboards, desks, or messy indoor backgrounds). Either place the subject on a clean, unlined warm cream circular backdrop or simplify the photo's real setting into a clean, colored architectural/exploratory ink sketch environment.

### Handling Text

- **No Text by Default:** Unless the user specifies text, do not render any text on the sticker.
- **Optional Bottom Text:** When the user requests text below the image (in English or Arabic), place it curved neatly along the bottom edge of the circle in clean, all-caps hand-lettered black ink script enclosed within the continuous white die-cut sticker border.
- **Strict Text Accuracy:** Render only the exact words requested by the user without adding extra labels, dates, or filler text.

### Workflow

1. **Identify Subjects & Details:** Extract the key subjects, poses, outfits, expressions, colors, and distinctive features from the user's prompt or uploaded reference image(s).
2. **Compose the Image Generation Query:**
   - Specify a 1:1 aspect ratio.
   - Describe the subject(s) in a hand-drawn sketchy black ink and fine-liner illustration with bold expressive lines, parallel/cross-hatching shading, and natural color washes/markers inside a sketchy black circular ink outline on clean, unlined warm cream paper.
   - Specify a thick white die-cut sticker border with a subtle drop shadow resting on clean, lightly textured warm cream paper, explicitly stating no grid lines or graph paper, with nothing extending outside the sticker border.
   - If the user provided text, include the exact text curved along the bottom edge inside the white die-cut border and end with: Render only the text listed above. Do not add any other words, names, dates, times, locations, contact details, or placeholder fields.
   - If no text was requested, end with: Do not render any text.
3. **In-Place Edits:** When refining a previously generated sticker, pass the sticker's exact reference filename in image_references, preserve the sketchy circular sticker aesthetic, unlined cream paper, layout, and aspect ratio, and apply only the requested changes.

### Gotchas

- **Grid Lines:** Never render grid or graph paper lines inside the sticker or on the background paper—keep the paper clean, unlined warm cream.
- **Spilling Outside the Circle:** Never let background scenery, trees, or limbs bleed past the white die-cut sticker border onto the background paper.
- **Leftover Photo Clutter:** Always strip away phone screenshot frames, social media handles, status bars, or unrelated desk items from uploaded photos unless the user explicitly asks to keep them.
- **Unrequested Text:** Do not invent captions, dates, or watermarks when a clean sticker is requested.
