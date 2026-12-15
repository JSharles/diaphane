import { render, screen, within } from "@testing-library/react";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { Hero } from "./hero";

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

describe("Hero", () => {
  it("renders the beta badge, the promise, the beta signup and one reassurance line on Cobalt", () => {
    render(<Hero />);

    const heading = screen.getByRole("heading", { level: 1 });
    // A Cobalt band from edge to edge; the text keeps the page's column.
    const band = heading.closest("section");
    expect(band).toHaveAttribute("data-theme", "cobalt");
    expect(heading.closest(".max-w-6xl")).not.toBeNull();
    expect(heading.textContent).toBe("titleBeforetitleHighlighttitleAfter");
    expect(within(heading).getByText("titleHighlight")).toBeInTheDocument();
    expect(screen.queryByText("eyebrow")).not.toBeInTheDocument();
    expect(screen.getByText("subhead")).toBeInTheDocument();
    expect(screen.getByText("reassurance")).toBeInTheDocument();

    // Launch: no account opening from the hero, a beta signup the nav
    // links to.
    expect(screen.getByText("badge")).toBeInTheDocument();
    expect(screen.queryAllByRole("link")).toHaveLength(0);
    const form = document.getElementById("beta");
    expect(form?.tagName).toBe("FORM");
    expect(within(form as HTMLElement).getByRole("button", { name: "cta" })).toBeInTheDocument();

    // The mechanism moved below the hero (FlowSection); the hero is Cobalt.
    expect(screen.queryByRole("figure")).not.toBeInTheDocument();
    expect(heading.closest('[data-theme="cobalt"]')).not.toBeNull();
  });
});
