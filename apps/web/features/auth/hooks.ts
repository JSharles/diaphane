"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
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

// Errors are surfaced inline in the form (see LoginForm), not as a generic
// toast — skipGlobalErrorToast opts this out of that default.
export function useLogin() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: login,
    meta: { skipGlobalErrorToast: true },
    onSuccess: (user) => {
      // A browser tab keeps one QueryClient for its whole lifetime, and
      // resource keys (project, invitations, members...) carry no user
      // identity, so a previous session's cached data would otherwise leak
      // into this new account's views — clear everything first.
      queryClient.clear();
      queryClient.setQueryData(currentUserKey, user);
      router.push("/home");
    },
  });
}

// Error is surfaced inline in the form (see ProfileForm), not as a generic
// toast — skipGlobalErrorToast opts this out of that default. Success has no
// inline equivalent (the form doesn't navigate away or reset), so it still
// gets the generic success toast, same as useLogout below.
export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const t = useTranslations("Toasts");

  return useMutation({
    mutationFn: updateProfile,
    meta: { skipGlobalErrorToast: true, successMessage: t("profileSaved") },
    onSuccess: (user) => {
      queryClient.setQueryData(currentUserKey, user);
      // The top nav is rendered by the server layout from its own copy of the
      // user: without a refresh, a new name would only show there on reload.
      router.refresh();
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const t = useTranslations("Toasts");

  return useMutation({
    mutationFn: logout,
    meta: { successMessage: t("loggedOut") },
    onSuccess: () => {
      // See useLogin — same tab-lifetime cache leak risk on identity change.
      queryClient.clear();
      queryClient.setQueryData(currentUserKey, null);
      router.push("/");
    },
  });
}

// Errors are shown in the form itself, like the login's.
export function useRequestPasswordReset() {
  return useMutation({
    mutationFn: requestPasswordReset,
    meta: { skipGlobalErrorToast: true },
  });
}

export function useConfirmPasswordReset() {
  return useMutation({
    mutationFn: confirmPasswordReset,
    meta: { skipGlobalErrorToast: true },
  });
}

// The photo is cropped to a square and shrunk before it leaves the browser,
// so a 12 MB phone picture travels as about 100 KB. Errors show next to the
// photo, not as a toast.
export function useUploadAvatar() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (file: File) => uploadAvatar(await squarePhoto(file)),
    meta: { skipGlobalErrorToast: true },
    onSuccess: (user) => {
      queryClient.setQueryData(currentUserKey, user);
      // Cards on project pages read the photo from the project's members.
      void queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });
}

export function useRemoveAvatar() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: removeAvatar,
    meta: { skipGlobalErrorToast: true },
    onSuccess: (user) => {
      queryClient.setQueryData(currentUserKey, user);
      void queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });
}
