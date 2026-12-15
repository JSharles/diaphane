import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useTheme } from "next-themes";
import { describe, expect, it, vi } from "vitest";
import { AppearanceSettings } from "./appearance-settings";

vi.mock("next-themes", () => ({ useTheme: vi.fn() }));

const mockedUseTheme = vi.mocked(useTheme);

describe("AppearanceSettings", () => {
  it("offers light, dark and system, with the stored theme checked", () => {
    mockedUseTheme.mockReturnValue({ theme: "dark", setTheme: vi.fn() } as unknown as ReturnType<
      typeof useTheme
    >);

    render(<AppearanceSettings />);

    expect(screen.getByRole("radiogroup", { name: "theme" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "theme_dark" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "theme_light" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
    expect(screen.getByRole("radio", { name: "theme_system" })).toBeInTheDocument();
  });

  it("falls back to light when no theme is stored", () => {
    mockedUseTheme.mockReturnValue({ theme: undefined, setTheme: vi.fn() } as unknown as ReturnType<
      typeof useTheme
    >);

    render(<AppearanceSettings />);

    expect(screen.getByRole("radio", { name: "theme_light" })).toHaveAttribute("aria-checked", "true");
  });

  it("stores the theme picked", async () => {
    const user = userEvent.setup();
    const setTheme = vi.fn();
    mockedUseTheme.mockReturnValue({ theme: "light", setTheme } as unknown as ReturnType<
      typeof useTheme
    >);

    render(<AppearanceSettings />);

    await user.click(screen.getByRole("radio", { name: "theme_system" }));

    expect(setTheme).toHaveBeenCalledWith("system");
  });
});
