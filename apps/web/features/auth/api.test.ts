import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiFetch } from "@/shared/lib/api-client";
import { confirmPasswordReset, login, logout, requestPasswordReset, updateProfile } from "./api";

vi.mock("@/shared/lib/api-client", () => ({
  apiFetch: vi.fn(),
}));

const mockedApiFetch = vi.mocked(apiFetch);

describe("features/auth/api", () => {
  beforeEach(() => {
    mockedApiFetch.mockReset();
  });

  it("login posts to /auth/login", async () => {
    mockedApiFetch.mockResolvedValue({ id: "1" });
    const data = { email: "jc@example.com", password: "supersecret123" };

    await login(data);

    expect(mockedApiFetch).toHaveBeenCalledWith("/auth/login", { method: "POST", body: data });
  });

  it("logout posts to /auth/logout", async () => {
    mockedApiFetch.mockResolvedValue({ success: true });

    await logout();

    expect(mockedApiFetch).toHaveBeenCalledWith("/auth/logout", { method: "POST" });
  });

  it("updateProfile patches /auth/me", async () => {
    mockedApiFetch.mockResolvedValue({ id: "1" });
    const data = { roleTitle: "Lead developer" };

    await updateProfile(data);

    expect(mockedApiFetch).toHaveBeenCalledWith("/auth/me", { method: "PATCH", body: data });
  });

  it("requestPasswordReset posts the address and language to /auth/password-reset", async () => {
    mockedApiFetch.mockResolvedValue(undefined);
    const data = { email: "client@example.com", locale: "fr" as const };

    await requestPasswordReset(data);

    expect(mockedApiFetch).toHaveBeenCalledWith("/auth/password-reset", { method: "POST", body: data });
  });

  it("confirmPasswordReset posts the token and new password to /auth/password-reset/confirm", async () => {
    mockedApiFetch.mockResolvedValue(undefined);
    const data = { token: "abc", password: "nouveau-mot-de-passe" };

    await confirmPasswordReset(data);

    expect(mockedApiFetch).toHaveBeenCalledWith("/auth/password-reset/confirm", {
      method: "POST",
      body: data,
    });
  });
});
