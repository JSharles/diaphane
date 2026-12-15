import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import HomePage from "./page";

vi.mock("@/features/projects/components/project-list", () => ({
  ProjectList: () => <div>project-list</div>,
}));

describe("HomePage", () => {
  it("renders the project list without a greeting", () => {
    render(<HomePage />);

    expect(screen.getByText("project-list")).toBeInTheDocument();
    expect(screen.queryByText(/Bienvenue|Welcome/)).not.toBeInTheDocument();
  });
});
