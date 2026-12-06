import { ConvexError } from "convex/values";

/** The message a Convex function threw on purpose, or a fallback. */
export function errorMessage(err: unknown, fallback: string): string {
  if (err instanceof ConvexError && typeof err.data === "string") return err.data;
  return fallback;
}
