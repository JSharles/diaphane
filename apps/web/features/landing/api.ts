import { apiFetch } from "@/shared/lib/api-client";

// Launch: the landing collects beta testers instead of opening accounts.
export function joinBeta(email: string) {
  return apiFetch<void>("/beta-signups", { method: "POST", body: { email } });
}
