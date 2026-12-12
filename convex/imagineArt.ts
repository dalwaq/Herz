// A small client for the ImagineArt image API (https://api.imagine.art/v1).
//
// generateImage(prompt) starts a generation, checks its status every 2 seconds until it is
// done, and returns the image URLs. It reads the key from IMAGINE_API_KEY and sends it as a
// Bearer token. The key is never logged or put in an error message.
//
// Only the local key check (`bun run imagine:test`, which reads IMAGINE_API_KEY from .env.local)
// uses it. The site never draws from a description: everything starts from the person's own photo
// or sketch, which styles.ts restyles through imagineRestyle.ts with the same key.
// It has no Convex imports, so scripts can use it directly.
declare const process: { env: Record<string, string | undefined> };

const API = "https://api.imagine.art/v1";
const POLL_MS = 2_000;
const DEFAULT_TIMEOUT_MS = 120_000;
/** Longest Retry-After wait we accept before giving up on a rate-limited call. */
const MAX_RETRY_AFTER_MS = 30_000;

export type AspectRatio = "1:1" | "9:16" | "16:9" | "4:3" | "3:4" | "1:3" | "3:1" | "2:3" | "3:2";

export type GenerateOptions = {
  /** Default "imagineart-1.5-pro". Other models: https://api.imagine.art/v1/models */
  model?: string;
  /** Default "1:1". */
  aspectRatio?: AspectRatio;
  /** Optional preset look for imagineart-1.5 / 1.5-pro, such as "honey" or "graphic". */
  style?: string;
  /** Extra model inputs, merged into `input` (for example image_urls for imagineart-2.0-edit). */
  extraInput?: Record<string, unknown>;
  /** Whole job, from start to finished image. Default 120 seconds. */
  timeoutMs?: number;
  /** Defaults to the IMAGINE_API_KEY environment variable. */
  apiKey?: string;
};

export type GeneratedImage = { id: string; images: string[] };

/** Why a generation failed. `code` is stable for code to check; `message` is plain English. */
export type ImagineErrorCode =
  | "missing_key"
  | "bad_key"
  | "no_credits"
  | "rate_limited"
  | "timeout"
  | "failed"
  | "bad_request"
  | "network"
  | "unexpected";

export class ImagineError extends Error {
  readonly code: ImagineErrorCode;
  readonly status: number | undefined;
  /** Seconds to wait, when the API sent Retry-After. */
  readonly retryAfter: number | undefined;
  constructor(code: ImagineErrorCode, message: string, status?: number, retryAfter?: number) {
    super(message);
    this.name = "ImagineError";
    this.code = code;
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

/** Generates one image from a text prompt and returns its URLs. Throws ImagineError. */
export async function generateImage(prompt: string, options: GenerateOptions = {}): Promise<GeneratedImage> {
  const key = (options.apiKey ?? process.env.IMAGINE_API_KEY ?? "").trim();
  if (!key) {
    throw new ImagineError("missing_key", "IMAGINE_API_KEY is not set. Add it to .env.local (and to Convex with `bun run imagine:key`).");
  }
  const text = prompt.trim();
  if (!text) throw new ImagineError("bad_request", "The prompt is empty.");
  if (text.length > 2000) throw new ImagineError("bad_request", "The prompt is longer than 2000 characters.");

  const deadline = Date.now() + (options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  const input: Record<string, unknown> = { prompt: text, aspect_ratio: options.aspectRatio ?? "1:1", ...options.extraInput };
  if (options.style) input.style = options.style;

  const started = await call<{ data?: { id?: string } }>(key, deadline, "/image/generate", {
    method: "POST",
    body: JSON.stringify({ model: options.model ?? "imagineart-1.5-pro", input }),
  });
  const id = started.data?.id;
  if (!id) throw new ImagineError("unexpected", "ImagineArt didn't return a generation id.");

  for (;;) {
    await sleep(Math.min(POLL_MS, Math.max(0, deadline - Date.now())));
    if (Date.now() >= deadline) throw timeout();
    const res = await call<StatusResponse>(key, deadline, `/generations/${encodeURIComponent(id)}/status`, { method: "GET" });
    const status = res.data?.status;
    if (status === "completed") {
      const images = (res.data?.images ?? [])
        .map((img) => (typeof img === "string" ? img : img?.url))
        .filter((url): url is string => typeof url === "string" && url.length > 0);
      if (images.length === 0) throw new ImagineError("unexpected", "The generation finished without an image.");
      return { id, images };
    }
    if (status === "failed") {
      const reason = res.data?.error ?? res.data?.message;
      throw new ImagineError("failed", `The generation failed${reason ? `: ${String(reason).slice(0, 200)}` : "."}`);
    }
  }
}

type StatusResponse = {
  data?: {
    status?: string;
    images?: (string | { url?: string } | null)[];
    error?: unknown;
    message?: unknown;
  };
};

/** One API request with the key, the overall deadline, and the API's error format handled. */
async function call<T>(key: string, deadline: number, path: string, init: { method: string; body?: string }): Promise<T> {
  for (;;) {
    const left = deadline - Date.now();
    if (left <= 0) throw timeout();
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), left);
    let res: Response;
    try {
      res = await fetch(API + path, {
        ...init,
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", Accept: "application/json" },
        signal: abort.signal,
      });
    } catch {
      if (abort.signal.aborted) throw timeout();
      throw new ImagineError("network", "Couldn't reach ImagineArt. Check the internet connection and try again.");
    } finally {
      clearTimeout(timer);
    }
    if (res.ok) {
      try {
        return (await res.json()) as T;
      } catch {
        throw new ImagineError("unexpected", "ImagineArt sent a reply that isn't JSON.", res.status);
      }
    }

    const body = (await res.json().catch(() => null)) as { status?: string; code?: unknown; message?: unknown } | null;
    const detail = typeof body?.message === "string" ? ` (${body.message.slice(0, 200)})` : "";
    if (res.status === 429) {
      const retryAfter = Number(res.headers.get("Retry-After")) || 2;
      const waitMs = retryAfter * 1000;
      // Wait and try again if that still fits in the time we have; otherwise report it.
      if (waitMs <= MAX_RETRY_AFTER_MS && Date.now() + waitMs < deadline) {
        await sleep(waitMs);
        continue;
      }
      throw new ImagineError("rate_limited", `ImagineArt is rate limiting requests. Try again in ${retryAfter} seconds.`, 429, retryAfter);
    }
    if (res.status === 401) throw new ImagineError("bad_key", "The ImagineArt API key is wrong or was deleted. Make a new key and update IMAGINE_API_KEY.", 401);
    if (res.status === 402) throw new ImagineError("no_credits", "The ImagineArt account is out of credits. Top up to keep generating.", 402);
    if (res.status >= 400 && res.status < 500) throw new ImagineError("bad_request", `ImagineArt refused the request${detail}.`, res.status);
    throw new ImagineError("unexpected", `ImagineArt had a problem (HTTP ${res.status})${detail}. Try again later.`, res.status);
  }
}

function timeout(): ImagineError {
  return new ImagineError("timeout", "The image took too long to generate. Try again.");
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
