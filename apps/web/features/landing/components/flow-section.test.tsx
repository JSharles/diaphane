import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FlowSection } from "./flow-section";

describe("FlowSection", () => {
  it("shows the product's mechanism on a Graphite block inside the Lait page", () => {
    render(<FlowSection />);

    const figure = screen.getByRole("figure", { name: "label" });
    expect(figure.closest('[data-theme="graphite"]')).not.toBeNull();
  });
});
