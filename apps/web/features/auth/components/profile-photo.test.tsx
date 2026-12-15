import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { User } from "schemas";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/shared/lib/api-client";
import { useRemoveAvatar, useUploadAvatar } from "../hooks";
import { PhotoUnreadableError } from "../square-photo";
import { ProfilePhoto } from "./profile-photo";

vi.mock("../hooks", () => ({
  useUploadAvatar: vi.fn(),
  useRemoveAvatar: vi.fn(),
}));

function mutation(overrides: Record<string, unknown> = {}) {
  return { mutate: vi.fn(), reset: vi.fn(), isPending: false, error: null, ...overrides };
}

function user(overrides: Partial<User> = {}) {
  return {
    id: "1",
    firstName: "Sophie",
    lastName: "Delorme",
    email: "sophie@cabinet.fr",
    accountKind: "client",
    image: null,
    ...overrides,
  } as User;
}

let upload: ReturnType<typeof mutation>;
let remove: ReturnType<typeof mutation>;

function withMutations(u = mutation(), r = mutation()) {
  upload = u;
  remove = r;
  vi.mocked(useUploadAvatar).mockReturnValue(u as unknown as ReturnType<typeof useUploadAvatar>);
  vi.mocked(useRemoveAvatar).mockReturnValue(r as unknown as ReturnType<typeof useRemoveAvatar>);
}

describe("ProfilePhoto", () => {
  beforeEach(() => withMutations());

  it("shows the name, email and initials", () => {
    render(<ProfilePhoto user={user()} />);

    expect(screen.getByRole("heading", { name: "Sophie Delorme" })).toBeInTheDocument();
    expect(screen.getByText("sophie@cabinet.fr")).toBeInTheDocument();
    expect(screen.getByText("SD")).toBeInTheDocument();
  });

  it("lets a client without a photo add one, from the portrait or the link", async () => {
    const pick = vi.spyOn(HTMLInputElement.prototype, "click").mockImplementation(() => {});
    const u = userEvent.setup();
    render(<ProfilePhoto user={user()} />);

    await u.click(screen.getByRole("button", { name: "add" }));
    await u.click(screen.getByText("SD"));

    expect(pick).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("button", { name: "remove" })).not.toBeInTheDocument();
    pick.mockRestore();
  });

  it("sends the picked file at once", () => {
    render(<ProfilePhoto user={user()} />);
    const file = new File(["raw"], "me.jpg", { type: "image/jpeg" });

    fireEvent.change(screen.getByTestId("photo-picker"), { target: { files: [file] } });

    expect(remove.reset).toHaveBeenCalled();
    expect(upload.mutate).toHaveBeenCalledWith(file);
  });

  it("ignores a picker closed without a file", () => {
    render(<ProfilePhoto user={user()} />);

    fireEvent.change(screen.getByTestId("photo-picker"), { target: { files: [] } });

    expect(upload.mutate).not.toHaveBeenCalled();
  });

  it("lets a client with a photo change or remove it", async () => {
    const u = userEvent.setup();
    render(<ProfilePhoto user={user({ image: "https://api/users/1/avatar?v=1" })} />);

    expect(screen.getByRole("button", { name: "change" })).toBeInTheDocument();
    await u.click(screen.getByRole("button", { name: "remove" }));

    expect(remove.mutate).toHaveBeenCalled();
  });

  it("disables the controls while a photo is being sent", () => {
    withMutations(mutation({ isPending: true }));

    render(<ProfilePhoto user={user()} />);

    expect(screen.getByRole("button", { name: "add" })).toBeDisabled();
    expect(screen.getByText("SD").closest("button")).toBeDisabled();
  });

  it("tells a developer their photo comes from GitHub, with nothing to edit", () => {
    render(<ProfilePhoto user={user({ accountKind: "developer" })} />);

    expect(screen.getByText("fromGithub")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByTestId("photo-picker")).not.toBeInTheDocument();
  });

  it.each([
    [new PhotoUnreadableError(), "unreadable"],
    [new ApiError("bad", 400, "AVATAR_NOT_AN_IMAGE"), "unreadable"],
    [new ApiError("big", 400, "AVATAR_TOO_LARGE"), "tooLarge"],
    [new ApiError("Server exploded", 500), "Server exploded"],
  ])("says why a photo was refused (%s)", (error, text) => {
    withMutations(mutation({ error }));

    render(<ProfilePhoto user={user()} />);

    expect(screen.getByRole("alert")).toHaveTextContent(text);
  });
});
