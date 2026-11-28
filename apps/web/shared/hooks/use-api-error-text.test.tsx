import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ApiError } from "@/shared/lib/api-client";
import { useApiErrorText } from "./use-api-error-text";

// The global mock drops interpolation values; this one keeps them, so the
// wait the person reads is the one the API sent.
vi.mock("next-intl", () => ({
  useTranslations: () => (key: string, values?: Record<string, unknown>) =>
    values ? `${key}:${JSON.stringify(values)}` : key,
}));

function errorText(error: unknown) {
  const { result } = renderHook(() => useApiErrorText());
  return result.current(error);
}

describe("useApiErrorText", () => {
  it("says how long to wait when a rate-limit refusal carries the delay", () => {
    expect(errorText(new ApiError("Too many requests.", 429, "TOO_MANY_REQUESTS", 42))).toBe(
      'tooManyRequests:{"seconds":42}',
    );
  });

  it("asks to retry in a moment when the delay is unknown", () => {
    expect(errorText(new ApiError("Too many requests.", 429, "TOO_MANY_REQUESTS"))).toBe(
      "tooManyRequestsSoon",
    );
  });

  it("shows the API message for any other refusal", () => {
    expect(errorText(new ApiError("Invalid credentials", 401))).toBe("Invalid credentials");
  });

  it("falls back to the generic error for anything that is not an API refusal", () => {
    expect(errorText(new Error("network down"))).toBe("genericError");
  });
});
