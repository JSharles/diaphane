"use client";

import { Camera, LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";
import type { User } from "schemas";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import { useApiErrorText } from "@/shared/hooks/use-api-error-text";
import { ApiError } from "@/shared/lib/api-client";
import { useRemoveAvatar, useUploadAvatar } from "../hooks";
import { PhotoUnreadableError } from "../square-photo";

function initials(user: Pick<User, "firstName" | "lastName">) {
  return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
}

const linkButton =
  "rounded-sm text-sm font-medium text-fg-2 underline-offset-4 transition-colors duration-fast hover:text-fg hover:underline disabled:pointer-events-none disabled:opacity-50";

// The photo at the head of the profile (2026-12-15). A client picks their
// own: a click on the portrait (or on "Ajouter une photo") opens the file
// picker, the photo is cropped and sent at once, no extra step. A
// developer's photo is their GitHub one, so it is shown with where it comes
// from instead.
export function ProfilePhoto({ user }: { user: User }) {
  const t = useTranslations("Profile.photo");
  const errorText = useApiErrorText();
  const picker = useRef<HTMLInputElement>(null);
  const upload = useUploadAvatar();
  const remove = useRemoveAvatar();
  const canEdit = user.accountKind === "client";
  const busy = upload.isPending || remove.isPending;
  const failure = upload.error ?? remove.error;

  const portrait = (
    <Avatar className="size-20">
      <AvatarImage src={user.image ?? undefined} alt="" className="object-cover" />
      <AvatarFallback className="bg-brume text-xl font-medium text-cobalt">
        {initials(user)}
      </AvatarFallback>
    </Avatar>
  );

  function failureText(error: unknown) {
    if (error instanceof PhotoUnreadableError) return t("unreadable");
    if (error instanceof ApiError && error.code === "AVATAR_NOT_AN_IMAGE") return t("unreadable");
    if (error instanceof ApiError && error.code === "AVATAR_TOO_LARGE") return t("tooLarge");
    return errorText(error);
  }

  return (
    <div className="flex items-center gap-5">
      {canEdit ? (
        <button
          type="button"
          onClick={() => picker.current?.click()}
          disabled={busy}
          // A mouse shortcut: the link under the name is the control for the
          // keyboard and screen readers, so the portrait doesn't repeat it.
          tabIndex={-1}
          aria-hidden="true"
          className="group relative shrink-0 rounded-full"
        >
          {portrait}
          {/* A veil on hover says the portrait is the way to change it. */}
          <span
            aria-hidden="true"
            className={`absolute inset-0 flex items-center justify-center rounded-full bg-anthracite/55 text-lait transition-opacity duration-fast ${
              busy ? "opacity-100" : "opacity-0 group-hover:opacity-100"
            }`}
          >
            {busy ? (
              <LoaderCircle className="size-5 animate-spin motion-reduce:animate-none" />
            ) : (
              <Camera className="size-5" />
            )}
          </span>
        </button>
      ) : (
        <div className="shrink-0">{portrait}</div>
      )}

      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="truncate text-xl font-medium">
          {user.firstName} {user.lastName}
        </h1>
        <p className="truncate text-sm text-muted-foreground">{user.email}</p>
        {canEdit ? (
          <div className="mt-1 flex items-center gap-4">
            <button
              type="button"
              className={linkButton}
              onClick={() => picker.current?.click()}
              disabled={busy}
            >
              {user.image ? t("change") : t("add")}
            </button>
            {user.image ? (
              <button
                type="button"
                className={linkButton}
                onClick={() => remove.mutate()}
                disabled={busy}
              >
                {t("remove")}
              </button>
            ) : null}
          </div>
        ) : (
          <p className="text-xs text-fg-3">{t("fromGithub")}</p>
        )}
        {failure ? (
          <p role="alert" className="text-xs text-destructive">
            {failureText(failure)}
          </p>
        ) : null}
      </div>

      {canEdit ? (
        <input
          ref={picker}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          data-testid="photo-picker"
          onChange={(event) => {
            const file = event.target.files?.[0];
            // Reset, so picking the same file again still sends it.
            event.target.value = "";
            if (file) {
              remove.reset();
              upload.mutate(file);
            }
          }}
        />
      ) : null}
    </div>
  );
}
