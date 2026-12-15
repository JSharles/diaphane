import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/shared/lib/api-client";
import { useUpdateProfile } from "../hooks";
import { EditableField, handleFromUrl } from "./editable-field";

vi.mock("../hooks", () => ({
  useUpdateProfile: vi.fn(),
}));

const mockedUseUpdateProfile = vi.mocked(useUpdateProfile);

function baseMutation() {
  return {
    mutate: vi.fn(),
    reset: vi.fn(),
    isPending: false,
    isError: false,
    error: null,
  } as unknown as ReturnType<typeof useUpdateProfile>;
}

const onSuccess = expect.objectContaining({ onSuccess: expect.any(Function) });

describe("EditableField", () => {
  let mutation: ReturnType<typeof baseMutation>;

  beforeEach(() => {
    mutation = baseMutation();
    mockedUseUpdateProfile.mockReturnValue(mutation);
  });

  it("is a text field labelled by the row, holding the current value", () => {
    render(<EditableField fieldKey="roleTitle" label="Role title" value="Lead developer" />);

    expect(screen.getByRole("textbox", { name: "Role title" })).toHaveValue("Lead developer");
  });

  it("says a field can be filled in when there is no value yet, with no button at rest", () => {
    render(<EditableField fieldKey="phone" label="Phone" value={null} />);

    expect(screen.getByRole("textbox", { name: "Phone" })).toHaveAttribute("placeholder", "add");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("puts the caret in the field when the row's label is clicked", async () => {
    const user = userEvent.setup();
    render(<EditableField fieldKey="roleTitle" label="Role title" value={null} />);

    await user.click(screen.getByText("Role title"));

    expect(screen.getByRole("textbox")).toHaveFocus();
  });

  it("saves just that field when the focus leaves it", async () => {
    const user = userEvent.setup();
    render(<EditableField fieldKey="roleTitle" label="Role title" value={null} />);

    await user.type(screen.getByRole("textbox"), "  Lead developer ");
    await user.tab();

    expect(mutation.mutate).toHaveBeenCalledWith({ roleTitle: "Lead developer" }, onSuccess);
  });

  it("saves on Enter, and leaves the field", async () => {
    const user = userEvent.setup();
    render(<EditableField fieldKey="roleTitle" label="Role title" value="Lead" />);

    await user.type(screen.getByRole("textbox"), " developer{Enter}");

    expect(mutation.mutate).toHaveBeenCalledWith({ roleTitle: "Lead developer" }, onSuccess);
    expect(screen.getByRole("textbox")).not.toHaveFocus();
  });

  it("sends null when the field is cleared out entirely", async () => {
    const user = userEvent.setup();
    render(<EditableField fieldKey="phone" label="Phone" value="06 12 34 56 78" />);

    await user.clear(screen.getByRole("textbox"));
    await user.tab();

    expect(mutation.mutate).toHaveBeenCalledWith({ phone: null }, onSuccess);
  });

  it("sends nothing when the value did not change", async () => {
    const user = userEvent.setup();
    render(<EditableField fieldKey="roleTitle" label="Role title" value="Lead developer" />);

    await user.click(screen.getByRole("textbox"));
    await user.tab();

    expect(mutation.mutate).not.toHaveBeenCalled();
  });

  it("puts the value back on Escape, without saving", async () => {
    const user = userEvent.setup();
    render(<EditableField fieldKey="roleTitle" label="Role title" value="Lead developer" />);

    await user.type(screen.getByRole("textbox"), " oops{Escape}");
    await act(() => new Promise((resolve) => setTimeout(resolve)));

    expect(screen.getByRole("textbox")).toHaveValue("Lead developer");
    expect(screen.getByRole("textbox")).not.toHaveFocus();
    expect(mutation.mutate).not.toHaveBeenCalled();
    expect(mutation.reset).toHaveBeenCalled();
  });

  it("says it saved once the request succeeds, then lets it fade", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<EditableField fieldKey="roleTitle" label="Role title" value={null} />);

    await user.type(screen.getByRole("textbox"), "CEO{Enter}");
    const [, options] = vi.mocked(mutation.mutate).mock.calls[0] as unknown as [
      unknown,
      { onSuccess: () => void },
    ];
    act(() => options.onSuccess());

    expect(screen.getByText("saved")).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(2000));

    expect(screen.queryByText("saved")).not.toBeInTheDocument();
    vi.useRealTimers();
  });

  it("dims the field while the request runs", () => {
    mockedUseUpdateProfile.mockReturnValue({ ...mutation, isPending: true } as unknown as ReturnType<
      typeof useUpdateProfile
    >);

    render(<EditableField fieldKey="roleTitle" label="Role title" value="CEO" />);

    expect(screen.getByRole("textbox")).toHaveClass("opacity-60");
  });

  it("shows the request's error under the field", () => {
    mockedUseUpdateProfile.mockReturnValue({
      ...mutation,
      isError: true,
      error: new ApiError("Something went wrong", 500),
    } as unknown as ReturnType<typeof useUpdateProfile>);

    render(<EditableField fieldKey="roleTitle" label="Role title" value="Lead developer" />);

    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
    expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
  });

  it("never empties a required field: emptied, it goes back to its value", async () => {
    const user = userEvent.setup();
    render(
      <EditableField
        fieldKey="email"
        label="Email"
        value="sophie@cabinet.fr"
        inputType="email"
        required
      />,
    );
    const field = screen.getByRole("textbox");
    expect(field).toHaveAttribute("type", "email");

    await user.clear(field);
    await user.tab();

    expect(mutation.mutate).not.toHaveBeenCalled();
    expect(field).toHaveValue("sophie@cabinet.fr");
  });

  it("says when the email already belongs to another account", () => {
    mockedUseUpdateProfile.mockReturnValue({
      ...mutation,
      isError: true,
      error: new ApiError("taken", 409, "EMAIL_TAKEN"),
    } as unknown as ReturnType<typeof useUpdateProfile>);

    render(
      <EditableField fieldKey="email" label="Email" value="sophie@cabinet.fr" inputType="email" required />,
    );

    expect(screen.getByText("emailTaken")).toBeInTheDocument();
  });

  it("offers a clear button only while typing in a field that holds something", async () => {
    const user = userEvent.setup();
    render(<EditableField fieldKey="roleTitle" label="Role title" value="Lead developer" />);

    expect(screen.queryByRole("button", { name: "clear" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("textbox"));
    await user.click(screen.getByRole("button", { name: "clear" }));

    expect(screen.getByRole("textbox")).toHaveValue("");
    expect(screen.getByRole("textbox")).toHaveFocus();
    expect(screen.queryByRole("button", { name: "clear" })).not.toBeInTheDocument();
    expect(mutation.mutate).not.toHaveBeenCalled();
  });

  it("shows its own placeholder while typing, if it has one", async () => {
    const user = userEvent.setup();
    render(<EditableField fieldKey="website" label="Website" value={null} placeholder="yoursite.com" />);

    expect(screen.getByRole("textbox")).toHaveAttribute("placeholder", "yoursite.com");
    await user.click(screen.getByRole("textbox"));
    expect(screen.getByRole("textbox")).toHaveAttribute("placeholder", "yoursite.com");
  });

  describe("with a profile address prefix", () => {
    it("shows the prefix before the handle of the stored address", () => {
      render(
        <EditableField
          fieldKey="github"
          label="GitHub"
          value="https://github.com/jsharles"
          prefix="github.com/"
        />,
      );

      expect(screen.getByText("github.com/")).toBeInTheDocument();
      expect(screen.getByRole("textbox")).toHaveValue("jsharles");
    });

    it("hides the prefix on an empty field at rest, and shows it once the caret is in", async () => {
      const user = userEvent.setup();
      render(<EditableField fieldKey="github" label="GitHub" value={null} prefix="github.com/" />);

      expect(screen.queryByText("github.com/")).not.toBeInTheDocument();
      expect(screen.getByRole("textbox")).toHaveAttribute("placeholder", "add");

      await user.click(screen.getByRole("textbox"));

      expect(screen.getByText("github.com/")).toBeInTheDocument();
      expect(screen.getByRole("textbox")).toHaveAttribute("placeholder", "");
    });

    it("saves the typed handle as a full https address", async () => {
      const user = userEvent.setup();
      render(<EditableField fieldKey="malt" label="Malt" value={null} prefix="malt.fr/profile/" />);

      await user.type(screen.getByRole("textbox"), "jcbarq{Enter}");

      expect(mutation.mutate).toHaveBeenCalledWith(
        { malt: "https://malt.fr/profile/jcbarq" },
        onSuccess,
      );
    });

    it("saves a website typed behind https:// as is, without doubling the scheme", async () => {
      const user = userEvent.setup();
      render(<EditableField fieldKey="website" label="Website" value={null} prefix="https://" />);

      await user.type(screen.getByRole("textbox"), "https://www.a-mate.tech{Enter}");

      expect(mutation.mutate).toHaveBeenCalledWith(
        { website: "https://www.a-mate.tech" },
        onSuccess,
      );
    });

    it("sends null when the handle is cleared", async () => {
      const user = userEvent.setup();
      render(
        <EditableField
          fieldKey="linkedin"
          label="LinkedIn"
          value="https://linkedin.com/in/jc"
          prefix="linkedin.com/in/"
        />,
      );

      await user.clear(screen.getByRole("textbox"));
      await user.tab();

      expect(mutation.mutate).toHaveBeenCalledWith({ linkedin: null }, onSuccess);
    });
  });
});

describe("handleFromUrl", () => {
  it.each([
    ["https://github.com/jsharles", "jsharles"],
    ["http://www.github.com/jsharles/", "jsharles"],
    ["github.com/jsharles", "jsharles"],
    ["@jsharles", "jsharles"],
    ["  jsharles  ", "jsharles"],
  ])("reduces %s to its handle", (input, handle) => {
    expect(handleFromUrl("github.com/", input)).toBe(handle);
  });

  it.each([
    ["https://www.a-mate.tech/", "www.a-mate.tech"],
    ["http://diaphane.fr", "diaphane.fr"],
    ["jean.github.io", "jean.github.io"],
  ])("keeps the whole site address %s behind a bare https:// prefix", (input, handle) => {
    expect(handleFromUrl("https://", input)).toBe(handle);
  });

  it("gives an empty handle for no value", () => {
    expect(handleFromUrl("github.com/", null)).toBe("");
  });
});
