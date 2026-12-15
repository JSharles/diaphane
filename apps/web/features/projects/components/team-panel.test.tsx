import { render, screen } from "@testing-library/react";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { useProjectMembers } from "../hooks";
import { TeamPanel } from "./team-panel";

vi.mock("../hooks", () => ({
  useProjectMembers: vi.fn(),
}));

vi.mock("@/i18n/navigation", () => ({
  Link: ({
    href,
    children,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

const mockedUseProjectMembers = vi.mocked(useProjectMembers);

function member(userId: string, firstName: string, lastName: string, image: string | null = null) {
  return {
    userId,
    firstName,
    lastName,
    email: `${firstName.toLowerCase()}@example.com`,
    isAdmin: false,
    accountKind: "client" as const,
    image,
    roleTitle: null,
    company: null,
    phone: null,
    github: null,
    linkedin: null,
    malt: null,
    website: null,
  };
}

function mockMembers(data: ReturnType<typeof member>[] | undefined, isPending = false) {
  mockedUseProjectMembers.mockReturnValue({ data, isPending } as unknown as ReturnType<
    typeof useProjectMembers
  >);
}

describe("TeamPanel", () => {
  it("shows a skeleton while pending", () => {
    mockMembers(undefined, true);

    const { container } = render(<TeamPanel projectId="project-1" isAdmin={true} />);

    expect(container.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(0);
  });

  it("shows an empty message when nobody is on the team", () => {
    mockMembers([]);

    render(<TeamPanel projectId="project-1" isAdmin={true} />);

    expect(screen.getByText("teamEmpty")).toBeInTheDocument();
  });

  it("shows one avatar per member, with their initials and full name", () => {
    mockMembers([member("1", "Ada", "Lovelace"), member("2", "Alan", "Turing")]);

    render(<TeamPanel projectId="project-1" isAdmin={false} />);

    expect(screen.getByText("AL")).toBeInTheDocument();
    expect(screen.getByText("AT")).toBeInTheDocument();
    expect(screen.getByTitle("Ada Lovelace")).toBeInTheDocument();
  });

  it("caps the avatars at six and counts the rest", () => {
    mockMembers(Array.from({ length: 8 }, (_, i) => member(String(i), `F${i}`, `L${i}`)));

    render(<TeamPanel projectId="project-1" isAdmin={false} />);

    expect(screen.getByText("+2")).toBeInTheDocument();
    expect(screen.queryByTitle("F6 L6")).not.toBeInTheDocument();
  });

  it("links an admin to manage the team", () => {
    mockMembers([member("1", "Ada", "Lovelace")]);

    render(<TeamPanel projectId="project-1" isAdmin={true} />);

    expect(screen.getByRole("link", { name: "manage" })).toHaveAttribute(
      "href",
      "/projects/project-1/team",
    );
  });

  it("links anyone else to view the team", () => {
    mockMembers([member("1", "Ada", "Lovelace")]);

    render(<TeamPanel projectId="project-1" isAdmin={false} />);

    expect(screen.getByRole("link", { name: "view" })).toHaveAttribute(
      "href",
      "/projects/project-1/team",
    );
  });
});
