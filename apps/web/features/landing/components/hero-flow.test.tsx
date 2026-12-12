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

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

describe("HeroFlow", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("starts complete: documents and tasks, one Diaphane hub, two paper outputs", () => {
    mockReducedMotion(false);
    const { container } = render(<HeroFlow />);

    const figure = screen.getByRole("figure", { name: "label" });
    expect(figure).toHaveAttribute("data-step", "4");
    expect(figure).toHaveAttribute("data-kind", "docs");
    expect(figure).toHaveAttribute("data-level", "low");

    // Several kinds of document and several task managers.
    for (const input of ["notion", "files", "images", "github", "jira", "linear"]) {
      expect(container.querySelector(`[data-input="${input}"]`)).not.toBeNull();
      expect(screen.getAllByText(`inputs.${input}`).length).toBeGreaterThan(0);
    }
    // The same loop for both: reference document, familiarity, approval.
    expect(screen.getAllByText("hub.reference").length).toBeGreaterThan(0);
    expect(screen.getAllByText("hub.familiarity").length).toBeGreaterThan(0);
    expect(container.querySelector('[data-approved="true"]')).not.toBeNull();
    // Both outputs on paper, the documents one active.
    for (const kind of ["docs", "tasks"]) {
      expect(container.querySelector(`[data-output="${kind}"]`)).toHaveAttribute(
        "data-theme",
        "lait",
      );
    }
    expect(container.querySelector('[data-output="docs"]')).toHaveAttribute(
      "data-active",
      "true",
    );
  });

  it("loops: then the tasks go round, with the other familiarity level", () => {
    mockReducedMotion(false);
    const { container } = render(<HeroFlow />);
    const figure = screen.getByRole("figure");

    advance(2600);
    expect(figure).toHaveAttribute("data-kind", "tasks");
    expect(figure).toHaveAttribute("data-level", "high");
    expect(figure).toHaveAttribute("data-step", "0");
    expect(container.querySelector('[data-approved="false"]')).not.toBeNull();
    // The stage switches to the ticket, read with the reference document.
    expect(screen.getAllByText("stage.ticketTitle").length).toBeGreaterThan(0);
    expect(screen.getAllByText("stage.phase_tasks").length).toBeGreaterThan(0);
    // The knob still shows the old level until its step.
    expect(screen.getAllByText("hub.low").length).toBeGreaterThan(0);

    for (let i = 0; i < 4; i++) advance(1300);
    expect(figure).toHaveAttribute("data-step", "4");
    expect(screen.getAllByText("hub.high").length).toBeGreaterThan(0);
    expect(container.querySelector('[data-output="tasks"]')).toHaveAttribute(
      "data-active",
      "true",
    );
  });

  it("stays still and complete when the visitor asks for reduced motion", () => {
    mockReducedMotion(true);
    render(<HeroFlow />);
    const figure = screen.getByRole("figure");

    advance(20000);
    expect(figure).toHaveAttribute("data-step", "4");
    expect(figure).toHaveAttribute("data-kind", "docs");
  });
});
