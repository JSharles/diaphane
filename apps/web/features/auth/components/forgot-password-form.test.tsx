import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/shared/lib/api-client";
import { useRequestPasswordReset } from "../hooks";
import { ForgotPasswordForm } from "./forgot-password-form";

vi.mock("../hooks", () => ({
  useRequestPasswordReset: vi.fn(),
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

const mocked = vi.mocked(useRequestPasswordReset);

function mutation(overrides: Record<string, unknown> = {}) {
  return {
    mutate: vi.fn(),
    isPending: false,
    isError: false,
    isSuccess: false,
    error: null,
    ...overrides,
  } as unknown as ReturnType<typeof useRequestPasswordReset>;
}

describe("ForgotPasswordForm", () => {
  beforeEach(() => {
    mocked.mockReturnValue(mutation());
  });

  it("asks for a link in the interface language", async () => {
    const m = mutation();
    mocked.mockReturnValue(m);
    const user = userEvent.setup();

    render(<ForgotPasswordForm />);
    await user.type(screen.getByLabelText("email"), "  client@example.com ");
    await user.click(screen.getByRole("button", { name: "submit" }));

    expect(m.mutate).toHaveBeenCalledWith({ email: "client@example.com", locale: "fr" });
  });

  it("refuses an invalid address without calling the API", async () => {
    const m = mutation();
    mocked.mockReturnValue(m);
    const user = userEvent.setup();

    render(<ForgotPasswordForm />);
    await user.type(screen.getByLabelText("email"), "not-an-email");
    await user.click(screen.getByRole("button", { name: "submit" }));

    expect(m.mutate).not.toHaveBeenCalled();
    expect(screen.getByText("emailInvalid")).toBeInTheDocument();
  });

  it("confirms the link was sent once the request succeeds", () => {
    mocked.mockReturnValue(mutation({ isSuccess: true }));

    render(<ForgotPasswordForm />);

    expect(screen.getByText("sent")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "backToLogin" })).toHaveAttribute("href", "/login");
  });

  it("shows the API error inline", () => {
    mocked.mockReturnValue(mutation({ isError: true, error: new ApiError("Boom", 500) }));

    render(<ForgotPasswordForm />);

    expect(screen.getByText("Boom")).toBeInTheDocument();
  });
});
