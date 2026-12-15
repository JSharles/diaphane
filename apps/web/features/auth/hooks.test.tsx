import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { currentUserKey } from "@/shared/hooks/use-current-user";
import {
  confirmPasswordReset,
  login,
  logout,
  removeAvatar,
  requestPasswordReset,
  updateProfile,
  uploadAvatar,
} from "./api";
import { squarePhoto } from "./square-photo";
import {
  useConfirmPasswordReset,
  useLogin,
  useLogout,
  useRemoveAvatar,
  useRequestPasswordReset,
  useUpdateProfile,
  useUploadAvatar,
} from "./hooks";

vi.mock("./api", () => ({
  login: vi.fn(),
  logout: vi.fn(),
  updateProfile: vi.fn(),
  requestPasswordReset: vi.fn(),
  confirmPasswordReset: vi.fn(),
  uploadAvatar: vi.fn(),
  removeAvatar: vi.fn(),
}));

vi.mock("./square-photo", () => ({
  squarePhoto: vi.fn(),
}));

const push = vi.fn();
const refresh = vi.fn();
vi.mock("@/i18n/navigation", () => ({
  useRouter: () => ({ push, refresh }),
}));

const mockedLogin = vi.mocked(login);
const mockedLogout = vi.mocked(logout);
const mockedUpdateProfile = vi.mocked(updateProfile);

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  return {
    queryClient,
    Wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  };
}

const fakeUser = { id: "1", firstName: "Jean" } as never;

describe("auth hooks", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("useLogin caches the user, redirects to /home, and clears any stale cached data from a prior session", async () => {
    mockedLogin.mockResolvedValue(fakeUser);
    const { Wrapper, queryClient } = createWrapper();
    queryClient.setQueryData(["projects", "1"], { id: "1", title: "Someone else's project" });

    const { result } = renderHook(() => useLogin(), { wrapper: Wrapper });
    act(() => {
      result.current.mutate({ email: "jc@example.com", password: "supersecret123" });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(queryClient.getQueryData(currentUserKey)).toBe(fakeUser);
    expect(queryClient.getQueryData(["projects", "1"])).toBeUndefined();
    expect(push).toHaveBeenCalledWith("/home");
  });

  it("useLogout clears the cached user, any other cached data, and redirects to /", async () => {
    mockedLogout.mockResolvedValue({ success: true });
    const { Wrapper, queryClient } = createWrapper();
    queryClient.setQueryData(currentUserKey, fakeUser);
    queryClient.setQueryData(["projects", "1"], { id: "1", title: "Their project" });

    const { result } = renderHook(() => useLogout(), { wrapper: Wrapper });
    act(() => {
      result.current.mutate();
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(queryClient.getQueryData(currentUserKey)).toBeNull();
    expect(queryClient.getQueryData(["projects", "1"])).toBeUndefined();
    expect(push).toHaveBeenCalledWith("/");
  });

  it("useUpdateProfile replaces the cached user with the mutation's response", async () => {
    const updatedUser = { id: "1", firstName: "Jean", roleTitle: "Lead developer" } as never;
    mockedUpdateProfile.mockResolvedValue(updatedUser);
    const { Wrapper, queryClient } = createWrapper();
    queryClient.setQueryData(currentUserKey, fakeUser);

    const { result } = renderHook(() => useUpdateProfile(), { wrapper: Wrapper });
    act(() => {
      result.current.mutate({ roleTitle: "Lead developer" });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(queryClient.getQueryData(currentUserKey)).toEqual(updatedUser);
  });

  it("useUpdateProfile refreshes the server-rendered top nav, so a new name shows there at once", async () => {
    mockedUpdateProfile.mockResolvedValue({ id: "1", firstName: "Jean-Charles" } as never);
    const { Wrapper } = createWrapper();
    refresh.mockClear();

    const { result } = renderHook(() => useUpdateProfile(), { wrapper: Wrapper });
    act(() => {
      result.current.mutate({ firstName: "Jean-Charles" });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(refresh).toHaveBeenCalled();
  });

  it("useRequestPasswordReset and useConfirmPasswordReset call the matching API", async () => {
    vi.mocked(requestPasswordReset).mockResolvedValue(undefined);
    vi.mocked(confirmPasswordReset).mockResolvedValue(undefined);
    const { Wrapper } = createWrapper();

    const request = renderHook(() => useRequestPasswordReset(), { wrapper: Wrapper });
    const confirm = renderHook(() => useConfirmPasswordReset(), { wrapper: Wrapper });
    act(() => {
      request.result.current.mutate({ email: "client@example.com", locale: "fr" });
      confirm.result.current.mutate({ token: "abc", password: "nouveau-mot-de-passe" });
    });

    await waitFor(() => expect(confirm.result.current.isSuccess).toBe(true));
    await waitFor(() => expect(request.result.current.isSuccess).toBe(true));
    expect(vi.mocked(requestPasswordReset).mock.calls[0][0]).toEqual({
      email: "client@example.com",
      locale: "fr",
    });
    expect(vi.mocked(confirmPasswordReset).mock.calls[0][0]).toEqual({
      token: "abc",
      password: "nouveau-mot-de-passe",
    });
  });

  it("useUploadAvatar squares the photo, sends it and caches the updated user", async () => {
    const square = new Blob(["square"]);
    vi.mocked(squarePhoto).mockResolvedValue(square);
    const updatedUser = { id: "1", image: "https://api/users/1/avatar?v=1" } as never;
    vi.mocked(uploadAvatar).mockResolvedValue(updatedUser);
    const { Wrapper, queryClient } = createWrapper();
    const invalidate = vi.spyOn(queryClient, "invalidateQueries");
    const file = new File(["raw"], "me.jpg", { type: "image/jpeg" });

    const { result } = renderHook(() => useUploadAvatar(), { wrapper: Wrapper });
    act(() => {
      result.current.mutate(file);
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(squarePhoto).toHaveBeenCalledWith(file);
    expect(uploadAvatar).toHaveBeenCalledWith(square);
    expect(queryClient.getQueryData(currentUserKey)).toEqual(updatedUser);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["projects"] });
  });

  it("useRemoveAvatar removes the photo and caches the updated user", async () => {
    const updatedUser = { id: "1", image: null } as never;
    vi.mocked(removeAvatar).mockResolvedValue(updatedUser);
    const { Wrapper, queryClient } = createWrapper();

    const { result } = renderHook(() => useRemoveAvatar(), { wrapper: Wrapper });
    act(() => {
      result.current.mutate();
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(queryClient.getQueryData(currentUserKey)).toEqual(updatedUser);
  });
});
