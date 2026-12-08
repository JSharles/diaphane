import { apiFetch } from "@/shared/lib/api-client";

// Launch: the landing collects beta testers instead of opening accounts.
// The locale picks the language of the confirmation email.
export function joinBeta(email: string, locale: string) {
  return apiFetch<void>("/beta-signups", { method: "POST", body: { email, locale } });
}
