// How each ready-made postcard design (src/lib/postcardDesigns.ts) redraws the customer's picture
// before the website places it in the design with their exact words and logo.
//
// The same rule as the sticker styles (styles/README.md): the model gets only the customer's own
// picture and these words, never the design image, and the words say how it is drawn, never what
// the design shows (naming its arches, lanterns or seal would put them into every customer's card).
// Keep each prompt under about 1,650 characters: ImagineArt cuts the whole prompt at 2,000.

export type DesignStyle = {
  prompt: string;
  /** The model's closest aspect ratio to the design's picture spot; the website crops to the spot. */
  aspect: string;
};

const NO_WORDS = "Fill the whole frame edge to edge. No border, frame, text, letters, numbers, logo, watermark or signature.";

export const DESIGN_STYLES: Record<string, DesignStyle> = {
  // Khan el-Khalili: a hand-drawn travel illustration.
  artistic: {
    aspect: "1:1",
    prompt:
      "Draw it as a richly detailed hand-drawn travel-poster illustration. Use fine dark brown ink " +
      "outlines with confident, slightly varied line weight, and small cross-hatching and stippling " +
      "for shadows and texture. Colour it with flat, softly worn washes in a warm, muted palette: " +
      "sand, ochre, terracotta, dusty mauve and lavender, with touches of deep indigo and sage green. " +
      "It looks printed on warm cream paper with a faint grain. Keep faces simple and friendly with " +
      "small, neat features, and the light warm and even. " +
      NO_WORDS,
  },
  // Cairo Design Week: a screen-printed poster.
  poster: {
    aspect: "3:4",
    prompt:
      "Draw it as a bold screen-printed poster. Use a strictly limited palette of burnt orange, warm " +
      "cream and near-black, with orange as the main colour. Flat areas of colour with crisp edges, " +
      "simplified shapes and strong contrast, with halftone-dot shading for the mid tones. Add a " +
      "slight misregistration between colours and a rough, grainy print texture. Keep faces " +
      "recognisable with simple, graphic features. " +
      NO_WORDS,
  },
  // A business's own photo, made to look like a polished brand photograph.
  corporate: {
    aspect: "3:2",
    prompt:
      "Keep it a photograph, not a drawing or painting. Make it look like a polished editorial brand " +
      "photograph: bright natural daylight, soft warm tones, gentle contrast, clean whites, crisp " +
      "detail and straight vertical lines. Keep the real people, objects and place exactly as they " +
      "are, only better lit and colour graded. " +
      NO_WORDS,
  },
  // A paper card with a wax seal: a small ink-and-watercolour sketch.
  love: {
    aspect: "1:1",
    prompt:
      "Draw it as a small, loose hand-drawn sketch in black fineliner ink, with light, slightly uneven " +
      "lines and a few hatching strokes, coloured with soft, transparent watercolour washes in sage " +
      "green and muted earthy tones that don't quite stay inside the lines. Keep it simple and " +
      "charming. The background is plain pure white all around the subject, with lots of white space " +
      "and no paper texture, shadow, ground or scenery. No border, frame, text, letters, numbers, logo " +
      "or signature.",
  },
};
