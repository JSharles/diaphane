import { render, screen } from "@testing-library/react";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import ResetPasswordPage from "./page";

vi.mock("@/features/auth/components/reset-password-form", () => ({
  ResetPasswordForm: () => <div data-testid="form" />,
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

describe("ResetPasswordPage", () => {
  it("renders the heading and the form", async () => {
    const ui = await ResetPasswordPage({ params: Promise.resolve({ locale: "fr" }) });
    render(ui);

    expect(screen.getByRole("heading", { name: "title" })).toBeInTheDocument();
    expect(screen.getByTestId("form")).toBeInTheDocument();
  });
});
