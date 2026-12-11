import { VIBES } from "../../convex/catalog";

/**
 * Artists whose drawing style can redraw a photo in Create (each is one AI vibe with a styles/ folder).
 * Pieces are up to three example sketches in public/img/artists/<id>/, each trimmed to the same
 * 600 × 800 frame so they show at the same size.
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
      en: "DQ is one of the creative minds behind Archlab, where every project starts with a problem worth solving. She's drawn to thoughtful restorations and to using tech to make everyday life work better. Her mind runs in seasons, and she's learned to design with every one of them. Her work is guided by one simple brief: telling stories, with music as her fuel.",
      ar: "DQ واحدة من العقول المبدعة وراء Archlab، حيث يبدأ كل مشروع بمشكلة تستحق الحل. تنجذب إلى الترميم المدروس، وإلى توظيف التقنية لتجعل الحياة اليومية أسهل. عقلها يعمل بالفصول، وتعلّمت أن تصمّم مع كل فصل منها. ويقود عملها توجيه واحد بسيط: أن تروي القصص، والموسيقى وقودها.",
    },
    pieces: ["sketch-1", "sketch-2", "sketch-3"].map((f) => `/img/artists/dq/${f}.webp`),
  },
];
