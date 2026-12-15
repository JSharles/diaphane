import type { LoginRequest, UpdateProfileRequest, User } from "schemas";
import { apiFetch } from "@/shared/lib/api-client";

export function login(data: LoginRequest) {
  return apiFetch<User>("/auth/login", { method: "POST", body: data });
}

export function logout() {
  return apiFetch<{ success: boolean }>("/auth/logout", { method: "POST" });
}

export function updateProfile(data: UpdateProfileRequest) {
  return apiFetch<User>("/auth/me", { method: "PATCH", body: data });
}

// Both answer nothing: asking for a link says the same whether the address
// has an account or not.
export function requestPasswordReset(data: { email: string; locale: "fr" | "en" }) {
  return apiFetch<void>("/auth/password-reset", { method: "POST", body: data });
}

export function confirmPasswordReset(data: { token: string; password: string }) {
  return apiFetch<void>("/auth/password-reset/confirm", { method: "POST", body: data });
}
