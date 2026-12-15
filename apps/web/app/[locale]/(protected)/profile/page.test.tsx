import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useCurrentUser } from "@/shared/hooks/use-current-user";
import ProfilePage from "./page";

vi.mock("@/shared/hooks/use-current-user", () => ({
  useCurrentUser: vi.fn(),
}));

const mockedBack = vi.fn();
vi.mock("@/i18n/navigation", () => ({
  useRouter: () => ({ back: mockedBack }),
}));

vi.mock("@/features/auth/components/profile-fields", () => ({
  ProfileFields: () => <div>profile-fields</div>,
}));

vi.mock("@/features/auth/components/profile-photo", () => ({
  ProfilePhoto: ({ user }: { user: { firstName: string } }) => (
    <div>profile-photo:{user.firstName}</div>
  ),
}));

vi.mock("@/features/connections/components/connections-card", () => ({
  ConnectionsCard: () => <div>connections-card</div>,
}));

const mockedUseCurrentUser = vi.mocked(useCurrentUser);

describe("ProfilePage", () => {
  beforeEach(() => {
    mockedUseCurrentUser.mockReset();
  });

  it("shows a skeleton while pending", () => {
    mockedUseCurrentUser.mockReturnValue({
      isPending: true,
      data: undefined,
    } as unknown as ReturnType<typeof useCurrentUser>);

    const { container } = render(<ProfilePage />);

    expect(container.querySelector('[data-slot="skeleton"]')).toBeInTheDocument();
  });

  it("renders the photo header and the editable fields once loaded, in that order", () => {
    mockedUseCurrentUser.mockReturnValue({
      isPending: false,
      data: { firstName: "Jean", lastName: "Charles", email: "jc@example.com", image: null },
    } as unknown as ReturnType<typeof useCurrentUser>);

    render(<ProfilePage />);

    const photo = screen.getByText("profile-photo:Jean");
    const fields = screen.getByText("profile-fields");
    expect(photo.compareDocumentPosition(fields) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("shows no tool connections: they live in the settings now", () => {
    mockedUseCurrentUser.mockReturnValue({
      isPending: false,
      data: { firstName: "Jean", lastName: "Charles", email: "jc@example.com", accountKind: "developer" },
    } as unknown as ReturnType<typeof useCurrentUser>);

    render(<ProfilePage />);

    expect(screen.queryByText("connections-card")).not.toBeInTheDocument();
  });

  it("navigates back to wherever the user came from when Back is clicked", async () => {
    mockedUseCurrentUser.mockReturnValue({
      isPending: false,
      data: { firstName: "Jean", lastName: "Charles", email: "jc@example.com" },
    } as unknown as ReturnType<typeof useCurrentUser>);
    const user = userEvent.setup();

    render(<ProfilePage />);
    await user.click(screen.getByRole("button", { name: "back" }));

    expect(mockedBack).toHaveBeenCalled();
  });

  it("renders nothing when there is no user", () => {
    mockedUseCurrentUser.mockReturnValue({
      isPending: false,
      data: null,
    } as unknown as ReturnType<typeof useCurrentUser>);

    const { container } = render(<ProfilePage />);

    expect(container).toBeEmptyDOMElement();
  });
});
