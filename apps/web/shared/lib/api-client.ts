export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

// The code the API answers with when an address has made too many attempts
// (apps/api/src/rate-limit). The wait comes in the `Retry-After` header.
export const TOO_MANY_REQUESTS_CODE = "TOO_MANY_REQUESTS";

export class ApiError extends Error {
  status: number;
  // The API answers a refusal with a stable `code` and no prose (its own
  // convention: the wording belongs to whichever screen is asking). Carrying it
  // here is what lets a screen tell one 400 from another — mapping every 400 to
  // a single sentence turned a serialisation bug into "add a document first".
  code?: string;
  // Seconds to wait before trying again, from the `Retry-After` header of a
  // 429. Absent when the API did not send one (or CORS did not expose it).
  retryAfterSeconds?: number;

  constructor(message: string, status: number, code?: string, retryAfterSeconds?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

type ApiFetchOptions = Omit<RequestInit, "body"> & { body?: unknown };

// Single entry point for every call to apps/api. Client Components rely on
// `credentials: "include"` to send the session cookie automatically; Server
// Components have no browser to do that for them and must forward the
// incoming request's cookie explicitly via `headers: { Cookie: ... }`.
export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { body, headers, ...rest } = options;

  // The API writes to the contributor in the background — when it raises a
  // point to clarify, when it writes the reference document — with no browser
  // to ask. Carrying the interface language on every call is what lets it
  // address them in their own, without a setting they have to fill.
  const locale =
    typeof document !== "undefined" ? document.documentElement.lang : undefined;

  // A FormData body (a file upload) goes as is: the browser writes its own
  // multipart Content-Type, boundary included.
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    credentials: "include",
    headers: {
      ...(body !== undefined && !isForm ? { "Content-Type": "application/json" } : {}),
      ...(locale ? { "X-Interface-Locale": locale } : {}),
      ...headers,
    },
    body: isForm ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const data: unknown = await res.json().catch(() => null);
    const rawMessage =
      data && typeof data === "object" && "message" in data
        ? (data as { message: unknown }).message
        : undefined;
    const message = Array.isArray(rawMessage) ? rawMessage.join(", ") : (rawMessage ?? res.statusText);
    const code =
      data && typeof data === "object" && "code" in data
        ? String((data as { code: unknown }).code)
        : undefined;
    throw new ApiError(String(message), res.status, code, parseRetryAfter(res));
  }

  if (res.status === 204) {
    return undefined as T;
  }

  // NestJS sends an empty body (no Content-Type) for a controller returning
  // `null`/`undefined` regardless of status code — res.json() would throw on
  // that, so treat any empty body the same as 204 rather than only checking
  // the status.
  const text = await res.text();
  if (text.length === 0) {
    return undefined as T;
  }
  return JSON.parse(text) as T;
}

// Only the delay-in-seconds form: the API never sends an HTTP date here.
function parseRetryAfter(res: Response): number | undefined {
  const seconds = Number(res.headers?.get("Retry-After"));
  return Number.isFinite(seconds) && seconds > 0 ? Math.ceil(seconds) : undefined;
}

// What a failed call says on screen: the API's own message when it sent one,
// the caller's fallback otherwise.
export function apiErrorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}
