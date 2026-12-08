import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { BetaSignupForm } from "./beta-signup-form";

const joinBeta = vi.fn();
vi.mock("../api", () => ({
  joinBeta: (email: string, locale: string) => joinBeta(email, locale),
}));

describe("BetaSignupForm", () => {
  beforeEach(() => {
    joinBeta.mockReset();
  });

  it("refuses an invalid address without calling the API", async () => {
    render(<BetaSignupForm />);
    await userEvent.type(screen.getByRole("textbox", { name: "label" }), "pas-un-email");
    await userEvent.click(screen.getByRole("button", { name: "cta" }));

    expect(screen.getByRole("alert")).toHaveTextContent("invalid");
    expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
    expect(joinBeta).not.toHaveBeenCalled();
  });

  it("signs the visitor up and confirms", async () => {
    joinBeta.mockResolvedValue(undefined);
    render(<BetaSignupForm id="beta" />);
    await userEvent.type(screen.getByRole("textbox", { name: "label" }), " dev@agence.fr ");
    await userEvent.click(screen.getByRole("button", { name: "cta" }));

    expect(joinBeta).toHaveBeenCalledWith("dev@agence.fr", "fr");
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("success"));
  });

  it("says so when the signup fails, and clears the message once the visitor types", async () => {
    joinBeta.mockRejectedValue(new Error("down"));
    render(<BetaSignupForm />);
    const field = screen.getByRole("textbox", { name: "label" });
    await userEvent.type(field, "dev@agence.fr");
    await userEvent.click(screen.getByRole("button", { name: "cta" }));

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("error"));
    await userEvent.type(field, "x");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
