import { render, screen } from "@testing-library/react";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { useCurrentUser } from "@/shared/hooks/use-current-user";
import SettingsPage from "./page";

vi.mock("@/shared/hooks/use-current-user", () => ({ useCurrentUser: vi.fn() }));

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

vi.mock("@/features/connections/components/connections-card", () => ({
  ConnectionsCard: () => <div>connections-card</div>,
}));

vi.mock("@/features/settings/components/appearance-settings", () => ({
  AppearanceSettings: () => <div>appearance-settings</div>,
}));

const mockedUseCurrentUser = vi.mocked(useCurrentUser);

function viewAs(accountKind: "developer" | "client") {
  mockedUseCurrentUser.mockReturnValue({ data: { accountKind } } as unknown as ReturnType<
    typeof useCurrentUser
  >);
}

describe("SettingsPage", () => {
  it("gives a developer their tool connections, then the appearance", () => {
    viewAs("developer");

    render(<SettingsPage />);

    expect(screen.getByRole("heading", { name: "title" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /back/ })).toHaveAttribute("href", "/home");
    const connections = screen.getByText("connections-card");
    const appearance = screen.getByText("appearance-settings");
    expect(
      connections.compareDocumentPosition(appearance) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("gives a client only the appearance", () => {
    viewAs("client");

    render(<SettingsPage />);

    expect(screen.queryByText("connections-card")).not.toBeInTheDocument();
    expect(screen.getByText("appearance-settings")).toBeInTheDocument();
  });
});
