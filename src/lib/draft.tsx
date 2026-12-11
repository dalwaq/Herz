import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

// The photo picked on the upload page, kept in memory until "Generate" uploads it.
// `drawn` marks an image already drawn by AI in a vibe's style (from a description), so it isn't restyled again.
type Draft = { file: File; previewUrl: string; drawn?: boolean } | null;
type Ctx = { draft: Draft; setFile: (f: File | null, drawn?: boolean) => void };

const DraftContext = createContext<Ctx | null>(null);

export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/heic", "image/heif", "image/webp"];
export const MAX_BYTES = 10 * 1024 * 1024;

export function isAcceptedPhoto(f: File): boolean {
  const heicByName = /\.(heic|heif)$/i.test(f.name);
  return (ACCEPTED_TYPES.includes(f.type) || heicByName) && f.size <= MAX_BYTES;
}

export function DraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<Draft>(null);
  const setFile = useCallback((f: File | null, drawn = false) => {
    setDraft(f ? { file: f, previewUrl: URL.createObjectURL(f), ...(drawn ? { drawn: true } : {}) } : null);
  }, []);
  useEffect(() => () => {
    if (draft) URL.revokeObjectURL(draft.previewUrl);
  }, [draft]);
  const value = useMemo(() => ({ draft, setFile }), [draft, setFile]);
  return <DraftContext.Provider value={value}>{children}</DraftContext.Provider>;
}

export function useDraft(): Ctx {
  const ctx = useContext(DraftContext);
  if (!ctx) throw new Error("useDraft must be used inside DraftProvider");
  return ctx;
}
