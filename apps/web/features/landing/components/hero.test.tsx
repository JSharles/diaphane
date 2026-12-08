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
  it("renders the promise, one call to action, one reassurance line and the product preview", () => {
    render(<Hero />);

    const heading = screen.getByRole("heading", { level: 1 });
    const hero = heading.closest("section");

    expect(hero?.className).toContain("lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]");
    expect(hero?.className).toContain("items-center");
    expect(heading.textContent).toBe("titleBeforetitleHighlighttitleAfter");
    expect(within(heading).getByText("titleHighlight")).toBeInTheDocument();
    expect(screen.queryByText("eyebrow")).not.toBeInTheDocument();
    expect(screen.getByText("subhead")).toBeInTheDocument();
    expect(screen.getByText("reassurance")).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();

    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute("href", "/signup");
    expect(links[0]).toHaveAttribute("data-variant", "default");
    expect(links[0]).toHaveAttribute("data-size", "lg");
    expect(links[0]).toHaveAttribute("data-typography", "marketing");

    expect(screen.getByRole("figure")).toBeInTheDocument();
  });
});
