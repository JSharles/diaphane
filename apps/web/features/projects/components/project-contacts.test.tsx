import { render, screen } from "@testing-library/react";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import type { ProjectMember } from "schemas";
import { describe, expect, it, vi } from "vitest";
import { useProjectMembers } from "../hooks";
import { ProjectContacts } from "./project-contacts";

vi.mock("../hooks", () => ({ useProjectMembers: vi.fn() }));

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

vi.mock("./person-card", () => ({
  PersonCard: ({ member, eyebrow }: { member: ProjectMember; eyebrow: string }) => (
    <div>
      person-card:{member.firstName}:{eyebrow}
    </div>
  ),
}));

const mockedUseProjectMembers = vi.mocked(useProjectMembers);

function member(userId: string, firstName: string, accountKind: "client" | "developer") {
  return { userId, firstName, lastName: "X", accountKind } as ProjectMember;
}

function withMembers(data: ProjectMember[] | undefined) {
  mockedUseProjectMembers.mockReturnValue({ data } as unknown as ReturnType<
    typeof useProjectMembers
  >);
}

describe("ProjectContacts", () => {
  it("renders nothing while the members load", () => {
    withMembers(undefined);

    const { container } = render(<ProjectContacts projectId="p" viewerIsDeveloper />);

    expect(container).toBeEmptyDOMElement();
  });

  it("invites a developer to add a client when there is none", () => {
    withMembers([member("d", "Jean", "developer")]);

    render(<ProjectContacts projectId="p" viewerIsDeveloper />);

    expect(screen.getByText("noClientYet")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "invite" })).toHaveAttribute(
      "href",
      "/projects/p/team",
    );
  });

  it("shows a client nothing when the project has no developer", () => {
    withMembers([member("c", "Sophie", "client")]);

    const { container } = render(<ProjectContacts projectId="p" viewerIsDeveloper={false} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("shows a client their developer on the person card", () => {
    withMembers([member("d", "Jean", "developer"), member("c", "Sophie", "client")]);

    render(<ProjectContacts projectId="p" viewerIsDeveloper={false} />);

    expect(screen.getByText("person-card:Jean:yourDeveloper")).toBeInTheDocument();
    expect(screen.queryByText(/Sophie/)).not.toBeInTheDocument();
  });

  it("shows a developer their client on the same card", () => {
    withMembers([member("d", "Jean", "developer"), member("c", "Sophie", "client")]);

    render(<ProjectContacts projectId="p" viewerIsDeveloper />);

    expect(screen.getByText("person-card:Sophie:yourClient")).toBeInTheDocument();
    expect(screen.queryByText(/Jean/)).not.toBeInTheDocument();
  });

  it("gives each of several clients their own card", () => {
    withMembers([member("c1", "Sophie", "client"), member("c2", "Paul", "client")]);

    render(<ProjectContacts projectId="p" viewerIsDeveloper />);

    expect(screen.getByText("person-card:Sophie:yourClient")).toBeInTheDocument();
    expect(screen.getByText("person-card:Paul:yourClient")).toBeInTheDocument();
  });
});
