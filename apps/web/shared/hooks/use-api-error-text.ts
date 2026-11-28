import { useTranslations } from "next-intl";
import { ApiError, TOO_MANY_REQUESTS_CODE } from "@/shared/lib/api-client";

// What a failed call says on screen, in the interface language when the API
// gives a reason the screen can word itself. A rate-limit refusal is one: its
// API message is English and meant for logs, so the person reads our own
// sentence, with the wait when the API sent it.
export function useApiErrorText() {
  const t = useTranslations("ApiErrors");
  const tToasts = useTranslations("Toasts");

  return (error: unknown): string => {
    if (!(error instanceof ApiError)) {
      return tToasts("genericError");
    }
    if (error.code === TOO_MANY_REQUESTS_CODE) {
      return error.retryAfterSeconds !== undefined
        ? t("tooManyRequests", { seconds: error.retryAfterSeconds })
        : t("tooManyRequestsSoon");
    }
    return error.message;
  };
}
