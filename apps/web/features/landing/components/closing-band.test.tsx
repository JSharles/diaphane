import { render, screen } from "@testing-library/react";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { ClosingBand } from "./closing-band";

vi.mock("@/i18n/navigation", () => ({
  Link: ({
    href,
    children,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
    children: ReactNode;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

describe("ClosingBand", () => {
  it("renders the closing title and the beta signup", () => {
    render(<ClosingBand />);

    expect(screen.queryByText("eyebrow")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("title");
    expect(screen.getByText("subhead")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "label" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "cta" })).toBeInTheDocument();
  });
});
