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

// A client's own photo (2026-12-15), already cropped and shrunk in the
// browser (see square-photo.ts).
export function uploadAvatar(photo: Blob) {
  const form = new FormData();
  form.append("file", photo, "avatar.jpg");
  return apiFetch<User>("/auth/me/avatar", { method: "PUT", body: form });
}

export function removeAvatar() {
  return apiFetch<User>("/auth/me/avatar", { method: "DELETE" });
}
