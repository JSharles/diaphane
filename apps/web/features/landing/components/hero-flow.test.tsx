import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HeroFlow } from "./hero-flow";

function mockReducedMotion(reduce: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockImplementation((query: string) => ({
      matches: reduce && query.includes("reduce"),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
}

describe("HeroFlow", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("starts complete: every stage, the review and the client's paper view", () => {
    mockReducedMotion(false);
    render(<HeroFlow />);

    const figure = screen.getByRole("figure", { name: "label" });
    expect(figure).toHaveAttribute("data-step", "5");
    expect(figure).toHaveAttribute("data-item", "ticket");
    for (const stage of ["source", "classify", "structure", "simplify", "review", "client"]) {
      expect(screen.getByText(`stages.${stage}`)).toBeInTheDocument();
    }
    expect(screen.getAllByText("ticket.source")[0].className).toContain("font-mono");
    expect(screen.getAllByText("ticket.title")[0].className).toContain("font-serif");
    expect(screen.getByText("approved")).toHaveClass("opacity-100");
    expect(
      screen.getByText("ticket.clientWhy").closest("[data-theme]"),
    ).toHaveAttribute("data-theme", "lait");
  });

  it("loops: the next source starts at its first stage, then moves one stage at a time", () => {
    mockReducedMotion(false);
    render(<HeroFlow />);
    const figure = screen.getByRole("figure");

    act(() => {
      vi.advanceTimersByTime(3200);
    });
    expect(figure).toHaveAttribute("data-item", "doc");
    expect(figure).toHaveAttribute("data-step", "0");
    expect(screen.getByText("doc.source")).toBeInTheDocument();
    expect(screen.queryByText("doc.clientWhy")).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1100);
    });
    expect(figure).toHaveAttribute("data-step", "1");
    expect(screen.getByText("doc.rubrique")).toBeInTheDocument();
  });

  it("stays still and complete when the visitor asks for reduced motion", () => {
    mockReducedMotion(true);
    render(<HeroFlow />);
    const figure = screen.getByRole("figure");

    act(() => {
      vi.advanceTimersByTime(20000);
    });
    expect(figure).toHaveAttribute("data-step", "5");
    expect(figure).toHaveAttribute("data-item", "ticket");
  });
});
