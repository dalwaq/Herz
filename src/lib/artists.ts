import { VIBES } from "../../convex/catalog";

/**
 * Artists whose drawing style can redraw a photo in Create (each is one AI vibe with a styles/ folder).
 * Pieces are example drawings in public/img/artists/<id>/.
 */
export type Artist = {
  id: string;
  name: string;
  /** Index into VIBES: the style Create uses for this artist. */
  vibe: number;
  bio: { en: string; ar: string };
  pieces: readonly string[];
};

const vibeIndex = (name: string) => VIBES.findIndex((v) => v.name === name);

export const ARTISTS: readonly Artist[] = [
  {
    id: "dq",
    name: "DQ",
    vibe: vibeIndex("DQ"),
    bio: {
      en: "Loose ink and pencil lines that run past their corners, light cross-hatching, and soft watercolour washes in amber, honey and grey on warm paper. Objects drawn the way you would study them before taking them apart.",
      ar: "خطوط حرّة بالحبر والرصاص تتجاوز زواياها، وتظليل خفيف، وألوان مائية ناعمة بدرجات الكهرماني والعسلي والرمادي على ورق دافئ. أشياء مرسومة كما تُدرَس قبل تفكيكها.",
    },
    pieces: ["dq-2", "dq-5", "dq-1", "dq-3", "dq-4", "dq-7"].map((f) => `/img/artists/dq/${f}.jpg`),
  },
];
