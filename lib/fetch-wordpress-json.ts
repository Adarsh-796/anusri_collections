import { setTimeout as delay } from "node:timers/promises";

const RETRY_DELAY_MS = 500;
const REQUEST_TIMEOUT_MS = 5_000;
const RETRYABLE_STATUSES = new Set([408, 500, 502, 503, 504]);

export class WordPressHttpError extends Error {
  readonly status: number;
  readonly retryAfter: string | null;

  constructor(status: number, retryAfter: string | null, readonly code?: string) {
    super(`WordPress returned HTTP ${status}`);
    this.name = "WordPressHttpError";
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

export async function fetchWordPressJson(
  endpoint: string | URL,
  options: RequestInit = {},
): Promise<unknown> {
  const { data } = await fetchWordPressJsonWithHeaders(endpoint, options);
  return data;
}

export async function fetchWordPressJsonWithHeaders(
  endpoint: string | URL,
  options: RequestInit = {},
): Promise<{ data: unknown; headers: Headers }> {
  const url = new URL(endpoint);
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new TypeError("WordPress endpoints must use HTTP or HTTPS");
  }

  const { signal: callerSignal, ...requestOptions } = options;
  let canRetry =
    (options.method ?? "GET").toUpperCase() === "GET" && options.body == null;

  while (true) {
    callerSignal?.throwIfAborted();
    const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
    const signal = callerSignal
      ? AbortSignal.any([callerSignal, timeout])
      : timeout;

    try {
      const response = await fetch(url, { ...requestOptions, signal });

      if (response.ok) {
        return { data: await response.json(), headers: response.headers };
      }

      let code: string | undefined;
      if (response.status === 400 && response.headers.get("content-type")?.includes("application/json")) {
        try {
          const body = await response.json();
          if (typeof body?.code === "string") code = body.code;
        } catch (error) {
          if (!(error instanceof SyntaxError)) throw error;
        }
      } else {
        await response.body?.cancel();
      }
      const retryAfter = response.headers.get("Retry-After");
      if (
        !canRetry ||
        retryAfter !== null ||
        !RETRYABLE_STATUSES.has(response.status)
      ) {
        throw new WordPressHttpError(response.status, retryAfter, code);
      }
    } catch (error) {
      callerSignal?.throwIfAborted();
      const isTransportFailure = error instanceof TypeError || timeout.aborted;
      if (!canRetry || !isTransportFailure) throw error;
    }

    canRetry = false;
    try {
      await delay(RETRY_DELAY_MS, undefined, {
        signal: callerSignal ?? undefined,
      });
    } catch (error) {
      callerSignal?.throwIfAborted();
      throw error;
    }
  }
}
