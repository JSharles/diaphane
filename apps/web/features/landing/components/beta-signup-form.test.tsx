import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/shared/lib/api-client";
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

  it("says how long to wait when the API refuses too many attempts", async () => {
    joinBeta.mockRejectedValue(
      new ApiError("Too many requests. Try again in 42 seconds.", 429, "TOO_MANY_REQUESTS", 42),
    );
    render(<BetaSignupForm />);
    await userEvent.type(screen.getByRole("textbox", { name: "label" }), "dev@agence.fr");
    await userEvent.click(screen.getByRole("button", { name: "cta" }));

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("tooManyRequests"));
    expect(screen.queryByText(/Too many requests/)).not.toBeInTheDocument();
  });

  it("keeps its own sentence for any other API refusal", async () => {
    joinBeta.mockRejectedValue(new ApiError("Internal server error", 500));
    render(<BetaSignupForm />);
    await userEvent.type(screen.getByRole("textbox", { name: "label" }), "dev@agence.fr");
    await userEvent.click(screen.getByRole("button", { name: "cta" }));

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("error"));
    expect(screen.queryByText(/Internal server error/)).not.toBeInTheDocument();
  });
});
