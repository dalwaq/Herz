import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

// The photo picked on the upload page, kept in memory until "Generate" uploads it.
// Everything made here starts from the person's own photo or sketch.
type Draft = { file: File; previewUrl: string } | null;
// `note` is what the person told us about the situation on the upload page; Create starts its text from it.
type Ctx = { draft: Draft; setFile: (f: File | null) => void; note: string; setNote: (note: string) => void };

const DraftContext = createContext<Ctx | null>(null);

export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/heic", "image/heif", "image/webp"];
export const MAX_BYTES = 10 * 1024 * 1024;

export function isAcceptedPhoto(f: File): boolean {
  const heicByName = /\.(heic|heif)$/i.test(f.name);
  return (ACCEPTED_TYPES.includes(f.type) || heicByName) && f.size <= MAX_BYTES;
}

export function DraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<Draft>(null);
  const [note, setNote] = useState("");
  const setFile = useCallback((f: File | null) => {
    setDraft(f ? { file: f, previewUrl: URL.createObjectURL(f) } : null);
  }, []);
  useEffect(() => () => {
    if (draft) URL.revokeObjectURL(draft.previewUrl);
  }, [draft]);
  const value = useMemo(() => ({ draft, setFile, note, setNote }), [draft, setFile, note]);
  return <DraftContext.Provider value={value}>{children}</DraftContext.Provider>;
}

export function useDraft(): Ctx {
  const ctx = useContext(DraftContext);
  if (!ctx) throw new Error("useDraft must be used inside DraftProvider");
  return ctx;
}
