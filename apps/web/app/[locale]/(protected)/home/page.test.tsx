import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import HomePage from "./page";

vi.mock("@/features/home/components/home-header", () => ({
  HomeHeader: () => <div>home-header</div>,
}));

vi.mock("@/features/projects/components/project-list", () => ({
  ProjectList: () => <div>project-list</div>,
}));

describe("HomePage", () => {
  it("greets the person, then lists their projects", () => {
    render(<HomePage />);

    const header = screen.getByText("home-header");
    const list = screen.getByText("project-list");
    expect(header.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
