import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import type { Project, ProjectMember } from "schemas";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useCurrentUser } from "@/shared/hooks/use-current-user";
import { useProjectMembers, useProjects } from "../hooks";
import { ProjectList } from "./project-list";

vi.mock("../hooks", () => ({
  useProjects: vi.fn(),
  useProjectMembers: vi.fn(),
}));

vi.mock("@/shared/hooks/use-current-user", () => ({
  useCurrentUser: vi.fn(),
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

vi.mock("./create-project-dialog", () => ({
  CreateProjectDialog: vi.fn(({ open }: { open: boolean }) => (
    <div data-testid="create-project-dialog">{open ? "open" : "closed"}</div>
  )),
}));

const mockedUseProjects = vi.mocked(useProjects);
const mockedUseProjectMembers = vi.mocked(useProjectMembers);
const mockedUseCurrentUser = vi.mocked(useCurrentUser);

function project(id: string, title: string, overrides: Partial<Project> = {}): Project {
  return {
    id,
    title,
    progressPercentage: null,
    meetingUrl: null,
    timezone: null,
    dateFormat: null,
    language: null,
    createdAt: "2026-01-15T00:00:00.000Z",
    updatedAt: "2026-01-15T00:00:00.000Z",
    ...overrides,
  };
}

function member(
  userId: string,
  firstName: string,
  lastName: string,
  accountKind: "client" | "developer",
): ProjectMember {
  return {
    userId,
    firstName,
    lastName,
    email: `${userId}@example.com`,
    isAdmin: false,
    accountKind,
    image: null,
    roleTitle: null,
    company: null,
    phone: null,
    github: null,
    linkedin: null,
    malt: null,
    website: null,
  } as ProjectMember;
}

function viewAs(accountKind: "client" | "developer") {
  mockedUseCurrentUser.mockReturnValue({
    data: { accountKind },
    isPending: false,
  } as unknown as ReturnType<typeof useCurrentUser>);
}

function withProjects(data: Project[] | undefined, isPending = false) {
  mockedUseProjects.mockReturnValue({ data, isPending } as unknown as ReturnType<
    typeof useProjects
  >);
}

function withMembers(members: ProjectMember[] | ((projectId: string) => ProjectMember[])) {
  mockedUseProjectMembers.mockImplementation(
    (projectId: string) =>
      ({
        data: typeof members === "function" ? members(projectId) : members,
      }) as unknown as ReturnType<typeof useProjectMembers>,
  );
}

describe("ProjectList", () => {
  beforeEach(() => {
    viewAs("developer");
    withMembers([]);
  });

  it("shows skeletons while the projects load", () => {
    withProjects(undefined, true);

    const { container } = render(<ProjectList />);

    expect(container.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(0);
  });

  it("shows an empty state when there is no project", () => {
    withProjects([]);

    render(<ProjectList />);

    expect(screen.getByText("emptyTitle")).toBeInTheDocument();
    expect(screen.getByText("emptyDescription")).toBeInTheDocument();
  });

  it("lists one row per project, the most recently updated first, each linking to its page", () => {
    withProjects([
      project("1", "Old project", { updatedAt: "2026-01-01T00:00:00.000Z" }),
      project("2", "Fresh project", { updatedAt: "2026-03-01T00:00:00.000Z" }),
    ]);

    render(<ProjectList />);

    const links = screen.getAllByRole("link");
    expect(links.map((link) => link.textContent)).toEqual(["Fresh project", "Old project"]);
    expect(links[0]).toHaveAttribute("href", "/projects/2");
  });

  it("names the client for a developer, and says when there is none", () => {
    withProjects([project("1", "With client"), project("2", "Without client")]);
    withMembers((projectId) =>
      projectId === "1"
        ? [member("d", "Jean", "Dev", "developer"), member("c", "Sophie", "Delorme", "client")]
        : [member("d", "Jean", "Dev", "developer")],
    );

    render(<ProjectList />);

    const [withClient, withoutClient] = screen.getAllByRole("listitem");
    expect(within(withClient).getByText("Sophie Delorme")).toBeInTheDocument();
    expect(within(withoutClient).getByText("noClient")).toBeInTheDocument();
  });

  it("names the developer for a client, and summarizes several counterparts", () => {
    viewAs("client");
    withProjects([project("1", "Project")]);
    withMembers([
      member("d1", "Jean", "Dev", "developer"),
      member("d2", "Ada", "Lovelace", "developer"),
      member("c", "Sophie", "Delorme", "client"),
    ]);

    render(<ProjectList />);

    expect(screen.getByText("andOthers")).toBeInTheDocument();
    expect(screen.queryByText("noClient")).not.toBeInTheDocument();
  });

  it("stacks at most four member avatars and counts the rest", () => {
    withProjects([project("1", "Project")]);
    withMembers(
      Array.from({ length: 6 }, (_, i) => member(String(i), `F${i}`, `L${i}`, "client")),
    );

    render(<ProjectList />);

    expect(screen.getByText("+2")).toBeInTheDocument();
  });

  it("shows the progress when a board gives one, and says so otherwise", () => {
    withProjects([
      project("1", "Tracked", { progressPercentage: 40 }),
      project("2", "Untracked"),
    ]);

    render(<ProjectList />);

    const [tracked, untracked] = screen.getAllByRole("listitem");
    expect(within(tracked).getByText("40%")).toBeInTheDocument();
    expect(within(tracked).getByRole("progressbar")).toBeInTheDocument();
    expect(within(untracked).getByText("noBoard")).toBeInTheDocument();
  });

  it("shows when the project was updated and created", () => {
    withProjects([project("1", "Project")]);

    render(<ProjectList />);

    expect(screen.getByText("updated")).toBeInTheDocument();
    expect(screen.getByText("createdAt")).toBeInTheDocument();
  });

  it("offers the meeting as its own link, only when the project has one", () => {
    withProjects([
      project("1", "With meeting", { meetingUrl: "https://meet.example.com/abc" }),
      project("2", "Without meeting"),
    ]);

    render(<ProjectList />);

    const meeting = screen.getByRole("link", { name: "joinMeeting" });
    expect(meeting).toHaveAttribute("href", "https://meet.example.com/abc");
    expect(meeting).toHaveAttribute("target", "_blank");
    expect(screen.getAllByRole("link", { name: "joinMeeting" })).toHaveLength(1);
  });

  it("only offers search from six projects, and filters by title", async () => {
    const user = userEvent.setup();
    withProjects(Array.from({ length: 6 }, (_, i) => project(String(i), `Project ${i}`)));

    render(<ProjectList />);

    await user.type(screen.getByPlaceholderText("search"), "project 3");

    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByText("Project 3")).toBeInTheDocument();
  });

  it("says when the search matches nothing", async () => {
    const user = userEvent.setup();
    withProjects(Array.from({ length: 6 }, (_, i) => project(String(i), `Project ${i}`)));

    render(<ProjectList />);

    await user.type(screen.getByPlaceholderText("search"), "zzz");

    expect(screen.getByText("noMatch")).toBeInTheDocument();
  });

  it("hides search below six projects", () => {
    withProjects([project("1", "Project")]);

    render(<ProjectList />);

    expect(screen.queryByPlaceholderText("search")).not.toBeInTheDocument();
  });

  it("shows twenty rows, then more on demand", async () => {
    const user = userEvent.setup();
    withProjects(Array.from({ length: 25 }, (_, i) => project(String(i), `Project ${i}`)));

    render(<ProjectList />);

    expect(screen.getAllByRole("listitem")).toHaveLength(20);

    await user.click(screen.getByRole("button", { name: "showMore" }));

    expect(screen.getAllByRole("listitem")).toHaveLength(25);
    expect(screen.queryByRole("button", { name: "showMore" })).not.toBeInTheDocument();
  });

  it("lets a developer open the create-project dialog", async () => {
    const user = userEvent.setup();
    withProjects([]);

    render(<ProjectList />);

    expect(screen.getByTestId("create-project-dialog")).toHaveTextContent("closed");

    await user.click(screen.getByRole("button", { name: "newProject" }));

    expect(screen.getByTestId("create-project-dialog")).toHaveTextContent("open");
  });

  it("gives a client no way to create a project", () => {
    viewAs("client");
    withProjects([]);

    render(<ProjectList />);

    expect(screen.queryByRole("button", { name: "newProject" })).not.toBeInTheDocument();
    expect(screen.queryByTestId("create-project-dialog")).not.toBeInTheDocument();
  });
});
