import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/shared/lib/api-client";
import { useConfirmPasswordReset } from "../hooks";
import { ResetPasswordForm } from "./reset-password-form";

const searchParams = { token: "abc123" as string | null };

vi.mock("next/navigation", () => ({
  useSearchParams: () => ({ get: () => searchParams.token }),
}));

vi.mock("../hooks", () => ({
  useConfirmPasswordReset: vi.fn(),
}));

vi.mock("@/i18n/navigation", () => ({
  Link: ({
    href,
    children,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

const mocked = vi.mocked(useConfirmPasswordReset);

function mutation(overrides: Record<string, unknown> = {}) {
  return {
    mutate: vi.fn(),
    isPending: false,
    isError: false,
    isSuccess: false,
    error: null,
    ...overrides,
  } as unknown as ReturnType<typeof useConfirmPasswordReset>;
}

describe("ResetPasswordForm", () => {
  beforeEach(() => {
    searchParams.token = "abc123";
    mocked.mockReturnValue(mutation());
  });

  it("sends the token and the new password when both entries match", async () => {
    const m = mutation();
    mocked.mockReturnValue(m);
    const user = userEvent.setup();

    render(<ResetPasswordForm />);
    await user.type(screen.getByLabelText("password"), "nouveau-mot-de-passe");
    await user.type(screen.getByLabelText("repeat"), "nouveau-mot-de-passe");
    await user.click(screen.getByRole("button", { name: "submit" }));

    expect(m.mutate).toHaveBeenCalledWith({ token: "abc123", password: "nouveau-mot-de-passe" });
  });

  it("refuses a password that is too short", async () => {
    const m = mutation();
    mocked.mockReturnValue(m);
    const user = userEvent.setup();

    render(<ResetPasswordForm />);
    await user.type(screen.getByLabelText("password"), "court");
    await user.type(screen.getByLabelText("repeat"), "court");
    await user.click(screen.getByRole("button", { name: "submit" }));

    expect(m.mutate).not.toHaveBeenCalled();
    expect(screen.getByText("tooShort")).toBeInTheDocument();
  });

  it("refuses two entries that differ", async () => {
    const m = mutation();
    mocked.mockReturnValue(m);
    const user = userEvent.setup();

    render(<ResetPasswordForm />);
    await user.type(screen.getByLabelText("password"), "nouveau-mot-de-passe");
    await user.type(screen.getByLabelText("repeat"), "autre-mot-de-passe");
    await user.click(screen.getByRole("button", { name: "submit" }));

    expect(m.mutate).not.toHaveBeenCalled();
    expect(screen.getByText("mismatch")).toBeInTheDocument();
  });

  it("offers a new link when the URL has no token", () => {
    searchParams.token = null;

    render(<ResetPasswordForm />);

    expect(screen.getByText("invalidLink")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "askAgain" })).toHaveAttribute("href", "/forgot-password");
  });

  it("offers a new link when the API calls the token invalid", () => {
    mocked.mockReturnValue(
      mutation({ isError: true, error: new ApiError("Invalid", 400, "INVALID_RESET_TOKEN") }),
    );

    render(<ResetPasswordForm />);

    expect(screen.getByText("invalidLink")).toBeInTheDocument();
  });

  it("points to the login page once the password is changed", () => {
    mocked.mockReturnValue(mutation({ isSuccess: true }));

    render(<ResetPasswordForm />);

    expect(screen.getByText("done")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "toLogin" })).toHaveAttribute("href", "/login");
  });

  it("shows any other API error inline", () => {
    mocked.mockReturnValue(mutation({ isError: true, error: new ApiError("Boom", 500) }));

    render(<ResetPasswordForm />);

    expect(screen.getByText("Boom")).toBeInTheDocument();
  });
});
