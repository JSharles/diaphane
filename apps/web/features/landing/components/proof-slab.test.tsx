import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProofSlab } from "./proof-slab";

describe("ProofSlab", () => {
  it("names the sources Diaphane reads", () => {
    render(<ProofSlab />);

    const sources = screen.getByRole("list", { name: "sourcesLabel" });
    expect(sources.querySelectorAll("li")).toHaveLength(6);
    expect(screen.getByText("inputs.notion")).toBeInTheDocument();
    expect(screen.getByText("inputs.linear")).toBeInTheDocument();
  });

  it("states product facts on paper cards, not usage figures", () => {
    render(<ProofSlab />);

    for (const key of ["sources", "approval", "readings", "languages", "jargon"]) {
      expect(screen.getByText(`${key}.value`)).toBeInTheDocument();
      expect(screen.getByText(`${key}.text`)).toBeInTheDocument();
    }
  });
});
