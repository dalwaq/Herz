# Postcard template: handoff for Claude Code

You're picking up a printable postcard template. Everything needed to rebuild it is in this folder.

## Folder contents

```
postcard/
  HANDOFF.md                  this file
  postcard-guide.pdf          2 pages (front, back) showing guides: punch outline, dashed area boxes and labels
  postcard-print.pdf          2 pages (front, back), clean, for printing onto the cards (duplex)
  postcard-front.svg          editable front; font embedded as base64
  postcard-back.svg           editable back; font embedded as base64
  src/build_postcard.py       generates all four outputs above (Python 3 + reportlab)
  src/ArchitectsDaughter-Regular.ttf   font (Google Fonts, SIL OFL)
```

Rebuild: `pip install reportlab` then `python3 src/build_postcard.py`. It writes the outputs to the folder above `src/`.
Preview: `pdftoppm -r 70 -png postcard-guide.pdf preview`.

## Physical card

- An A5 sheet cut to **21 × 12.5 cm, landscape**.
- A **3 cm chevron punch strip** runs down one short edge. It is on the **right of the front** and the **left of the back**, because the card flips side to side. Never print inside that strip.
- What the punch looks like (taken from a photo, not measured): the outer edge is a zig-zag pointing outward, and inside it are **10 rows of 3 ">"-shaped slots**.

## Layout (all sizes in cm, origin at top-left)

Constants in the script: `W=21, H=12.5, P=3` (punch), `M=0.5` (safe margin), `HALF=9`, `FS=9` pt.

- **Usable area:** 18 × 12.5 cm. On the front it's x 0–18, and on the back it's x 3–21.
- The usable area is split into two **9 cm halves** by a **faint vertical divider** (light grey, 0.4 pt), inset 0.8 cm from the top and bottom.
- **Front:**
  - Left half: **SKETCH OF THE ITEM**, 8 × 11.5 cm (full height).
  - Right half: **STORY OF THE ITEM**, 8 × 10.2 cm, with the measurement line under it at y = 11.65.
- **Back ("Backstory"):** same layout, with no measurement line.
  - Left half (of the usable area): SKETCH, 8 × 11.5 cm.
  - Right half: **BACKSTORY**, 8 × 11.5 cm.
- **Measurement line** (front only), on one line: `W ___ cm | H ___ cm | D ___ cm`. The gaps are written as spaces in a single text element, so the numbers can be filled in by hand or typed into the SVG.

## Style rules from DQ

- Minimal and clean.
- **All text in an architectural block (hand-lettered drafting) font**: Architects Daughter.
- The left area is for a **sketch** of the item, not a photo.
- **No ruled lines** in the story area.
- Guide-only elements (punch outline and shading, dashed boxes, area labels) are drawn only on the guide PDF. In the SVGs they are in `<g id="guides-delete-before-printing">`.
- The print PDF contains only the divider and the measurement line. The rest is left blank for handwriting or typing. Each SVG has an empty `<text id="story-text">` to type into.

## Printing

- Print at **100% / actual size** on a custom paper size of **21 × 12.5 cm**.
- For duplex printing, use **flip on short edge** (the card turns over side to side). Test on plain paper first, because printers handle custom sizes differently.

## History of changes (in order)

1. First version: a photo box plus Height/Width/Depth lines on the left, and ruled story lines on the right.
2. Removed the story lines. Switched to the Architects Daughter font. Changed the photo to a sketch. Measurements moved to one line, `W cm | H cm | D cm`.
3. Drew the chevron punch on the guide pages. Added the back side (Backstory), with the punch strip mirrored to the left.
4. DQ said "flip the sizing allocated to the sketch and the story". This was read as swapping the two heights: the sketch got the full 11.5 cm, and the measurement line moved under the story.

## Open items

- **Not yet confirmed: what "flip the sizing" meant.** Change 4 above is one reading. The others:
  - (b) Move the divider so the sketch gets about 11 cm of width and the story about 7 cm, on both sides.
  - (c) Swap sides, so the story is on the left and the sketch with its measurements is on the right.

  Ask DQ before you rework it.
- **The chevron spacing was estimated from a photo.** The settings are in `chevron_shapes()`: 5 zig-zag peaks with depth 0.45 cm, 10 rows, and slot tips at 0.95, 1.6 and 2.25 cm into the strip. It only appears on the guide, but measure a real card if it needs to match.
- A Word (.docx) version was offered but hasn't been requested.
