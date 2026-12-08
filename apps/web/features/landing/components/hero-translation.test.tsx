import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HeroTranslation } from "./hero-translation";

describe("HeroTranslation", () => {
  it("shows the board ticket in the machine register and the client's version on paper", () => {
    render(<HeroTranslation />);

    expect(screen.getByRole("figure")).toBeInTheDocument();
    expect(screen.getByText("label").tagName).toBe("FIGCAPTION");

    const ticket = screen.getByText("sourceTitle");
    expect(ticket.className).toContain("font-mono");
    expect(ticket.className).toContain("text-machine");

    const clientTitle = screen.getByText("clientTitle");
    expect(clientTitle.className).toContain("font-serif");
    expect(clientTitle.closest("[data-theme]")).toHaveAttribute("data-theme", "lait");
    expect(screen.getByText("clientText")).toBeInTheDocument();
    expect(screen.getByText("sourceStatus")).toHaveAttribute("data-slot", "badge");
    expect(screen.getByText("clientStatus")).toHaveAttribute("data-tone", "success");
  });
});
