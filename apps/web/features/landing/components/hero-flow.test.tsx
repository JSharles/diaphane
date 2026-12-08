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

  it("starts complete: both lanes, the approval and the client's paper view", () => {
    mockReducedMotion(false);
    render(<HeroFlow />);

    const figure = screen.getByRole("figure", { name: "label" });
    expect(figure).toHaveAttribute("data-step", "4");
    expect(figure).toHaveAttribute("data-level", "low");
    for (const stage of ["sources", "reference", "rubrique", "approve", "client", "board", "task"]) {
      expect(screen.getAllByText(`stages.${stage}`)[0]).toBeInTheDocument();
    }
    expect(screen.getByText("docsLane")).toBeInTheDocument();
    expect(screen.getByText("ticketsLane")).toBeInTheDocument();
    expect(screen.getByText("ticket.source").className).toContain("font-mono");
    expect(screen.getByText("ticket.title").className).toContain("font-serif");
    expect(screen.getByText("approved")).toHaveClass("opacity-100");
    expect(
      screen.getByText("client.low.title").closest("[data-theme]"),
    ).toHaveAttribute("data-theme", "lait");
  });

  it("loops: the other familiarity level starts again from the sources, one stage at a time", () => {
    mockReducedMotion(false);
    render(<HeroFlow />);
    const figure = screen.getByRole("figure");

    act(() => {
      vi.advanceTimersByTime(3400);
    });
    expect(figure).toHaveAttribute("data-level", "high");
    expect(figure).toHaveAttribute("data-step", "0");
    expect(screen.queryByText("client.high.title")).not.toBeInTheDocument();

    for (let i = 0; i < 4; i++) {
      act(() => {
        vi.advanceTimersByTime(1200);
      });
    }
    expect(figure).toHaveAttribute("data-step", "4");
    expect(screen.getByText("client.high.title")).toBeInTheDocument();
  });

  it("stays still and complete when the visitor asks for reduced motion", () => {
    mockReducedMotion(true);
    render(<HeroFlow />);
    const figure = screen.getByRole("figure");

    act(() => {
      vi.advanceTimersByTime(20000);
    });
    expect(figure).toHaveAttribute("data-step", "4");
    expect(figure).toHaveAttribute("data-level", "low");
  });
});
