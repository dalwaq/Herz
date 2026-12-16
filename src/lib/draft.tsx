import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { MAX_PHOTOS } from "../../convex/catalog";
import { PICKABLE_VIBES } from "./styles";

// The pictures picked on the upload page, kept in memory until "Generate" uploads them.
// Everything made here starts from the person's own photos or sketches: the first is the main
// picture, and any others (up to MAX_PHOTOS in all) are combined into it by the AI.
export type Photo = { file: File; previewUrl: string };
type Ctx = {
  photos: readonly Photo[];
  /** The main (first) picture, or null when none is picked. */
  draft: Photo | null;
  /** Adds pictures after the ones already picked; returns how many fitted (MAX_PHOTOS in all). */
  addFiles: (files: File[]) => number;
  removePhoto: (index: number) => void;
  clear: () => void;
  // What the person told us about the situation on the upload page; Create starts its text from it.
  note: string;
  setNote: (note: string) => void;
  // The style (index into VIBES) picked above the upload; Create draws the piece in it.
  vibe: number;
  setVibe: (vibe: number) => void;
};

// Kept across hot reloads, like LangContext in i18n.tsx.
const DraftContext: React.Context<Ctx | null> =
  (import.meta.hot?.data.DraftContext as React.Context<Ctx | null> | undefined) ?? createContext<Ctx | null>(null);
if (import.meta.hot) import.meta.hot.data.DraftContext = DraftContext;

export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/heic", "image/heif", "image/webp"];
export const MAX_BYTES = 10 * 1024 * 1024;

export function isAcceptedPhoto(f: File): boolean {
  const heicByName = /\.(heic|heif)$/i.test(f.name);
  return (ACCEPTED_TYPES.includes(f.type) || heicByName) && f.size <= MAX_BYTES;
}

export function DraftProvider({ children }: { children: ReactNode }) {
  const [photos, setPhotos] = useState<readonly Photo[]>([]);
  const [note, setNote] = useState("");
  const [vibe, setVibe] = useState(PICKABLE_VIBES[0] ?? 0);
  const count = useRef(0);
  count.current = photos.length;

  const addFiles = useCallback((files: File[]) => {
    const fitted = files.slice(0, Math.max(0, MAX_PHOTOS - count.current));
    if (fitted.length > 0) {
      setPhotos((cur) => [...cur, ...fitted.map((file) => ({ file, previewUrl: URL.createObjectURL(file) }))].slice(0, MAX_PHOTOS));
    }
    return fitted.length;
  }, []);
  const removePhoto = useCallback((index: number) => setPhotos((cur) => cur.filter((_, i) => i !== index)), []);
  const clear = useCallback(() => setPhotos([]), []);

  // Frees the previews of pictures that were removed (and all of them when the page closes).
  const shown = useRef<readonly Photo[]>([]);
  useEffect(() => {
    for (const p of shown.current) if (!photos.includes(p)) URL.revokeObjectURL(p.previewUrl);
    shown.current = photos;
  }, [photos]);
  useEffect(() => () => shown.current.forEach((p) => URL.revokeObjectURL(p.previewUrl)), []);

  const value = useMemo(
    () => ({ photos, draft: photos[0] ?? null, addFiles, removePhoto, clear, note, setNote, vibe, setVibe }),
    [photos, addFiles, removePhoto, clear, note, vibe],
  );
  return <DraftContext.Provider value={value}>{children}</DraftContext.Provider>;
}

export function useDraft(): Ctx {
  const ctx = useContext(DraftContext);
  if (!ctx) throw new Error("useDraft must be used inside DraftProvider");
  return ctx;
}
