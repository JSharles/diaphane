import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DiaphaneLogo, DiaphaneMark } from "./diaphane-mark";

describe("DiaphaneMark", () => {
  it("draws the d in the theme's two mark colours by default", () => {
    render(<DiaphaneMark />);
    const mark = screen.getByRole("img", { name: "Diaphane" });
    const fills = [...mark.querySelectorAll("path")].map((path) => path.getAttribute("fill"));
    expect(fills).toEqual(["var(--emblem-top)", "var(--emblem-bottom)"]);
  });

  it("takes a forced colourway and the small drawing", () => {
    render(<DiaphaneMark variant="petit" top="#F0EFEB" bottom="#F0EFEB" title="d" />);
    const mark = screen.getByRole("img", { name: "d" });
    expect(mark).toHaveAttribute("viewBox", "0 0 120 180");
    expect(mark.querySelector("path")).toHaveAttribute("fill", "#F0EFEB");
  });
});

describe("DiaphaneLogo", () => {
  it("sets the word in the bottom colour, in the compact format", () => {
    render(<DiaphaneLogo format="compact" />);
    const logo = screen.getByRole("img", { name: "Diaphane" });
    expect(logo).toHaveAttribute("viewBox", "0 -72.75 419.8 96.75");
    expect(logo.querySelectorAll("path")[2]).toHaveAttribute("fill", "var(--emblem-bottom)");
  });
});
