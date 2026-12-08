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

  it("starts complete: two inputs, one Diaphane loop, two paper outputs", () => {
    mockReducedMotion(false);
    render(<HeroFlow />);

    const figure = screen.getByRole("figure", { name: "label" });
    expect(figure).toHaveAttribute("data-step", "5");
    expect(figure).toHaveAttribute("data-level", "low");
    for (const stage of ["sources", "board", "reference", "ticket", "rubrique", "client", "task"]) {
      expect(screen.getByText(`stages.${stage}`)).toBeInTheDocument();
    }
    // Several kinds of source, from several places.
    for (const source of ["notion", "files", "image"]) {
      expect(screen.getByText(`sources.${source}.label`)).toBeInTheDocument();
    }
    expect(screen.getByText("group")).toBeInTheDocument();
    // The reference document shows the mechanism: named parts, each
    // marked with the sources it came from, and the open points.
    expect(screen.getByText("reference.parts.context")).toBeInTheDocument();
    expect(screen.getByText("reference.open")).toBeInTheDocument();
    // Documents and tasks go through the same settings and approval.
    expect(screen.getByText("rubrique.docs")).toBeInTheDocument();
    expect(screen.getByText("rubrique.tasks")).toBeInTheDocument();
    expect(screen.getByText("task.low").closest("[data-theme]")).toHaveAttribute(
      "data-theme",
      "lait",
    );
    expect(screen.getByText("ticket.source").className).toContain("font-mono");
    expect(screen.getByText("task.low").className).toContain("font-serif");
    expect(screen.getByText("approved").closest("[data-approved]")).toHaveAttribute(
      "data-approved",
      "true",
    );
    expect(
      screen.getByText("outputs.rubriques.changes").closest("[data-theme]"),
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
    expect(screen.queryByText("outputs.rubriques.changes")).not.toBeInTheDocument();
    expect(screen.getByText("approve")).toBeInTheDocument();
    // The knob still shows the old level until the cursor drags it.
    expect(screen.getByText("rubrique.low")).toBeInTheDocument();

    for (let i = 0; i < 5; i++) {
      act(() => {
        vi.advanceTimersByTime(1100);
      });
    }
    expect(figure).toHaveAttribute("data-step", "5");
    expect(screen.getByText("rubrique.high")).toBeInTheDocument();
    expect(screen.getByText("task.high")).toBeInTheDocument();
    expect(screen.getByText("outputs.rubriques.changes")).toBeInTheDocument();
  });

  it("stays still and complete when the visitor asks for reduced motion", () => {
    mockReducedMotion(true);
    render(<HeroFlow />);
    const figure = screen.getByRole("figure");

    act(() => {
      vi.advanceTimersByTime(20000);
    });
    expect(figure).toHaveAttribute("data-step", "5");
    expect(figure).toHaveAttribute("data-level", "low");
    expect(document.querySelector('[data-slot="cursor"]')).toBeNull();
  });
});
