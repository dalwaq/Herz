# Postcard designs

The ready-made designs offered on the postcard page (`/upload/postcard`). Customers pick one, then
swap in their own picture, logo and words on `/upload/postcard/<id>`.

Put each design's picture here, named as listed in `src/lib/postcardDesigns.ts`:

- `Khan.jpg.jpeg`: Artistic, Khan el-Khalili under the arch (portrait)
- `Postcard 04.png`: Corporate, an Archlab interior photo with the logo and email underneath (landscape)
- `Gemini_Generated_Image_f69dd8dd2f431d18.jpeg`: With love, a paper card with a wax seal and a hand-lettered note

A new picture can have any file name, as long as its design's `image` in that file points to it.

Poster uses the existing `../cairo-design-week.webp`.

Use the largest version you have (ideally about 2480 px on the long side, A5 at 300 dpi): it is
what gets printed. A design whose picture is missing simply isn't shown.

Each design lists its changeable spots in `src/lib/postcardDesigns.ts`, as fractions of the picture's
width and height, so the same numbers work at any size. A spot can be:

- **photo**: the customer's picture fills it, cropped to its shape (rectangle or ellipse);
- **logo**: their logo is shown whole inside it, lined up left, centre or right;
- **text**: their words, starting from what the design says now, shrunk to fit.

A spot the customer doesn't change keeps the design's own artwork. When they do change it, its
`patch` colour is painted first to cover the old picture or words (or, on textured paper, a clean
part of the same design is copied over them with soft edges). A version of the design without
the sample photo and words gives the cleanest result, if you have one.

**AI.** A design with an entry in `convex/designStyles.ts` redraws the customer's picture in that
style before it is placed (the customer can switch it off or ask for another version). As with the
sticker styles, the AI gets only the customer's picture and those words, never the design image:
describe how it is drawn, never what the design shows. Words and logos are never drawn by the AI;
the website writes them exactly as typed.

**Required spots.** Mark a spot `required` when the design's own content there is someone else's
photo, brand, name or contact details. The customer can't continue until they've put in their own,
so nobody can order a card with another business's branding.
