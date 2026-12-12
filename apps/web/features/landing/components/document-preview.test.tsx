import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DocumentPreview } from "./document-preview";

describe("DocumentPreview", () => {
  it("renders the source, three transformations, the developer's rubriques, and the approval note", () => {
    render(<DocumentPreview />);

    expect(screen.getByText("documentBadge")).toBeInTheDocument();
    expect(screen.getByText("sourceTitle")).toBeInTheDocument();
    expect(screen.getByText("storeTitle")).toBeInTheDocument();
    expect(screen.getByText("referenceTitle")).toBeInTheDocument();
    expect(screen.getByText("rubriqueTitle")).toBeInTheDocument();
    expect(screen.getByText("projectCategory")).toBeInTheDocument();
    expect(screen.getByText("auditCategory")).toBeInTheDocument();
    expect(screen.getByText("roadmapCategory")).toBeInTheDocument();
    expect(screen.getByText("controlText")).toBeInTheDocument();
  });
});
