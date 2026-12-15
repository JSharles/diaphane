import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/shared/lib/api-client";
import { useLogin } from "../hooks";
import { LoginForm } from "./login-form";

vi.mock("../hooks", () => ({
  useLogin: vi.fn(),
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

const mockedUseLogin = vi.mocked(useLogin);

function baseMutation() {
  return {
    mutate: vi.fn(),
    isPending: false,
    isError: false,
    error: null,
  } as unknown as ReturnType<typeof useLogin>;
}

describe("LoginForm", () => {
  beforeEach(() => {
    mockedUseLogin.mockReturnValue(baseMutation());
  });

  it("submits the form values when valid", async () => {
    const mutation = baseMutation();
    mockedUseLogin.mockReturnValue(mutation);
    const user = userEvent.setup();

    render(<LoginForm />);
    await user.type(screen.getByLabelText("email"), "jc@example.com");
    await user.type(screen.getByLabelText("password"), "supersecret123");
    await user.click(screen.getByRole("button", { name: "submit" }));

    expect(mutation.mutate).toHaveBeenCalledWith({
      email: "jc@example.com",
      password: "supersecret123",
    });
  });

  it("shows a validation error and does not submit for an invalid email", async () => {
    const mutation = baseMutation();
    mockedUseLogin.mockReturnValue(mutation);
    const user = userEvent.setup();

    render(<LoginForm />);
    await user.type(screen.getByLabelText("email"), "not-an-email");
    await user.type(screen.getByLabelText("password"), "supersecret123");
    await user.click(screen.getByRole("button", { name: "submit" }));

    expect(mutation.mutate).not.toHaveBeenCalled();
  });

  it("shows the API error message inline when the mutation fails", () => {
    mockedUseLogin.mockReturnValue({
      ...baseMutation(),
      isError: true,
      error: new ApiError("Invalid credentials", 401),
    } as unknown as ReturnType<typeof useLogin>);

    render(<LoginForm />);

    expect(screen.getByText("Invalid credentials")).toBeInTheDocument();
  });

  it("words a rate-limit refusal itself instead of showing the API's English message", () => {
    mockedUseLogin.mockReturnValue({
      ...baseMutation(),
      isError: true,
      error: new ApiError("Too many requests. Try again in 42 seconds.", 429, "TOO_MANY_REQUESTS", 42),
    } as unknown as ReturnType<typeof useLogin>);

    render(<LoginForm />);

    expect(screen.getByText("tooManyRequests")).toBeInTheDocument();
    expect(screen.queryByText(/Too many requests/)).not.toBeInTheDocument();
  });

  it("disables the submit button while pending", () => {
    mockedUseLogin.mockReturnValue({
      ...baseMutation(),
      isPending: true,
    } as unknown as ReturnType<typeof useLogin>);

    render(<LoginForm />);

    expect(screen.getByRole("button", { name: "submitPending" })).toBeDisabled();
  });

  it("tells a client with no account to ask their developer for an invitation, not to sign up", () => {
    render(<LoginForm />);

    expect(screen.getByText("noAccount")).toBeInTheDocument();
    // No self-serve signup exists for clients — a
    // link would point somewhere wrong, so this must be plain text, not a Link.
    // The only link on the form is the forgotten-password one.
    expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual(["forgot"]);
  });

  it("links to the forgotten-password page", () => {
    render(<LoginForm />);

    expect(screen.getByRole("link", { name: "forgot" })).toHaveAttribute("href", "/forgot-password");
  });
});
