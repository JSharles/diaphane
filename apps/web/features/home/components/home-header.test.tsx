import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useCurrentUser } from "@/shared/hooks/use-current-user";
import { HomeHeader } from "./home-header";

vi.mock("@/shared/hooks/use-current-user", () => ({ useCurrentUser: vi.fn() }));

const mockedUseCurrentUser = vi.mocked(useCurrentUser);

function withUser(user: Record<string, unknown> | undefined) {
  mockedUseCurrentUser.mockReturnValue({ data: user } as unknown as ReturnType<
    typeof useCurrentUser
  >);
}

describe("HomeHeader", () => {
  it("renders nothing until the user is known", () => {
    withUser(undefined);

    const { container } = render(<HomeHeader />);

    expect(container).toBeEmptyDOMElement();
  });

  it("greets the person, with their initials and role", () => {
    withUser({ firstName: "jean", lastName: "barq", image: null, roleTitle: "Freelance developer" });

    render(<HomeHeader />);

    expect(screen.getByRole("heading", { level: 1, name: "greeting" })).toBeInTheDocument();
    expect(screen.getByText("JB")).toBeInTheDocument();
    expect(screen.getByText("Freelance developer")).toBeInTheDocument();
  });

  it("leaves the role line out when no role is set", () => {
    withUser({ firstName: "Jean", lastName: "Barq", image: null, roleTitle: null });

    const { container } = render(<HomeHeader />);

    expect(container.querySelectorAll("p")).toHaveLength(0);
  });
});
