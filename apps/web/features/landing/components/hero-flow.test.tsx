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

  it("starts complete: the documents round, from the sources to the client's view", () => {
    mockReducedMotion(false);
    const { container } = render(<HeroFlow />);
    const figure = screen.getByRole("figure", { name: "label" });
    expect(figure).toHaveAttribute("data-step", "6");
    expect(figure).toHaveAttribute("data-kind", "docs");
    expect(figure).toHaveAttribute("data-level", "low");

    // Left: connect a tool or drop files.
    expect(container.querySelector('[data-left="docs"]')).not.toBeNull();
    expect(screen.getAllByText("connectTool").length).toBeGreaterThan(0);
    expect(screen.getAllByText("dropFiles").length).toBeGreaterThan(0);
    // The hub: reference document, familiarity, approval.
    expect(screen.getAllByText("hub.reference").length).toBeGreaterThan(0);
    expect(screen.getAllByText("hub.familiarity").length).toBeGreaterThan(0);
    expect(container.querySelector('[data-approved="true"]')).not.toBeNull();
    // Right: the client's documentation, on paper, with the new rubrique.
    const output = container.querySelector('[data-output="docs"]');
    expect(output).toHaveAttribute("data-theme", "lait");
    expect(output).toHaveAttribute("data-active", "true");
    expect(screen.getAllByText("tabAudit").length).toBeGreaterThan(0);
  });

  it("loops: then a task goes round, from the task manager, with the other familiarity level", () => {
    mockReducedMotion(false);
    const { container } = render(<HeroFlow />);
    const figure = screen.getByRole("figure");

    advance(2800);
    expect(figure).toHaveAttribute("data-kind", "tasks");
    expect(figure).toHaveAttribute("data-level", "high");
    expect(figure).toHaveAttribute("data-step", "0");
    // Left: the task manager; GitHub Projects today, the others to come.
    expect(container.querySelector('[data-left="tasks"]')).not.toBeNull();
    expect(screen.getAllByText("github").length).toBeGreaterThan(0);
    expect(screen.getAllByText("soon").length).toBeGreaterThan(0);
    expect(container.querySelector('[data-approved="false"]')).not.toBeNull();
    expect(screen.getAllByText("hub.low").length).toBeGreaterThan(0);
    // The client still reads the previous task.
    expect(screen.getAllByText("previousTitle").length).toBeGreaterThan(0);

    for (let i = 0; i < 6; i++) advance(1200);
    expect(figure).toHaveAttribute("data-step", "6");
    // The hub read the ticket with the reference document, then approved it.
    expect(screen.getAllByText("stage.ticketTitle").length).toBeGreaterThan(0);
    expect(screen.getAllByText("hub.high").length).toBeGreaterThan(0);
    expect(container.querySelector('[data-approved="true"]')).not.toBeNull();
    // The client's current task changed.
    expect(container.querySelector('[data-output="tasks"]')).toHaveAttribute("data-active", "true");
    expect(screen.getAllByText("taskTitle").length).toBeGreaterThan(0);
  });

  it("stays still and complete when the visitor asks for reduced motion", () => {
    mockReducedMotion(true);
    render(<HeroFlow />);
    const figure = screen.getByRole("figure");

    advance(20000);
    expect(figure).toHaveAttribute("data-step", "6");
    expect(figure).toHaveAttribute("data-kind", "docs");
  });
});
