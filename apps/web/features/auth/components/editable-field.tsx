"use client";

import { CircleX } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useRef, useState } from "react";
import type { UpdateProfileRequest } from "schemas";
import { useApiErrorText } from "@/shared/hooks/use-api-error-text";
import { ApiError } from "@/shared/lib/api-client";
import { useUpdateProfile } from "../hooks";

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// A profile link typed as a handle (2026-12-15): the field shows the start of
// the address (github.com/) and only the username is typed. What is stored
// stays a full https URL, so every card that links to it keeps working, and
// an address pasted whole is reduced to its handle rather than doubled.
export function handleFromUrl(prefix: string, value: string | null) {
  if (!value) return "";
  // A bare scheme prefix (the website): only the scheme is taken off, the
  // rest of the address (www. or not) is the site's own.
  if (/^https?:\/\/$/.test(prefix)) {
    return value.trim().replace(/^https?:\/\//i, "").replace(/\/+$/, "");
  }
  const start = new RegExp(`^(https?://)?(www\\.)?${escapeRegExp(prefix)}`, "i");
  return value.trim().replace(start, "").replace(/^@/, "").replace(/\/+$/, "");
}

function urlFromHandle(prefix: string, handle: string) {
  const clean = handleFromUrl(prefix, handle);
  if (!clean) return null;
  return prefix.startsWith("http") ? `${prefix}${clean}` : `https://${prefix}${clean}`;
}

function withoutScheme(value: string) {
  return value.replace(/^https?:\/\/(www\.)?/i, "");
}

// Edited in place, like a settings list on iOS (2026-12-15): the value is
// the field. A click (anywhere on the row) puts the caret in it; Enter or
// leaving the field saves, Escape puts the value back. No pencil, no
// Save/Cancel buttons. Each row still saves on its own (PATCH /auth/me only
// carries the field edited), with its own mutation, so one row's pending or
// error state never shows on another.
export function EditableField({
  fieldKey,
  label,
  value,
  placeholder,
  inputType = "text",
  required = false,
  prefix,
}: {
  fieldKey: keyof UpdateProfileRequest;
  label: string;
  value: string | null;
  placeholder?: string;
  inputType?: "text" | "email" | "tel" | "url";
  // A required field (the sign-in email) cannot be emptied: emptied, it
  // goes back to its value.
  required?: boolean;
  // The fixed start of a profile address ("github.com/"): shown before the
  // input, so only the handle is typed.
  prefix?: string;
}) {
  const updateProfile = useUpdateProfile();
  const t = useTranslations("Profile");
  const errorText = useApiErrorText();
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const saved = prefix ? handleFromUrl(prefix, value) : (value ?? "");
  const [draft, setDraft] = useState(saved);
  const [focused, setFocused] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  function save() {
    const next = prefix ? urlFromHandle(prefix, draft) : draft.trim() || null;
    if (required && !next) {
      setDraft(saved);
      return;
    }
    // Nothing changed: no request.
    if (next === value) return;
    setJustSaved(false);
    updateProfile.mutate({ [fieldKey]: next } as UpdateProfileRequest, {
      onSuccess: () => {
        setJustSaved(true);
        setTimeout(() => setJustSaved(false), 2000);
      },
    });
  }

  function revert() {
    updateProfile.reset();
    setDraft(saved);
  }

  // The prefix shows once there is a handle or the caret is in the field;
  // an empty field at rest just says "Ajouter".
  const showPrefix = Boolean(prefix) && (focused || draft !== "");
  const hint = placeholder ?? t("add");

  return (
    <div className="flex flex-col gap-1 border-b border-hairline py-3 last:border-b-0">
      <label
        htmlFor={id}
        className="flex cursor-text items-center justify-between gap-4"
      >
        <span className="shrink-0 text-base font-medium text-foreground">{label}</span>
        <span
          className={`flex min-w-0 items-center justify-end rounded-md px-2 py-1 text-[0.9375rem] transition-colors duration-fast ${
            focused ? "bg-surface-2" : "hover:bg-surface-2"
          }`}
        >
          {showPrefix ? <span className="shrink-0 text-fg-3 select-none">{prefix}</span> : null}
          <input
            ref={input}
            id={id}
            type={inputType}
            value={draft}
            // Handles, addresses and numbers are not words.
            spellCheck={inputType === "text" && !prefix}
            placeholder={focused && prefix ? "" : focused ? (placeholder ?? "") : hint}
            // Sized to its text (field-sizing), so the value sits flush right
            // like the others, prefix and all. `size` is the fallback where
            // field-sizing isn't supported, with room for wide digits.
            size={Math.max(draft.length, (focused ? (placeholder ?? "") : hint).length, 1) + 2}
            onFocus={() => setFocused(true)}
            onBlur={() => {
              setFocused(false);
              save();
            }}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") input.current?.blur();
              if (event.key === "Escape") {
                revert();
                // Blur after the revert has rendered, so it doesn't save
                // the old draft.
                setTimeout(() => input.current?.blur());
              }
            }}
            aria-invalid={updateProfile.isError || undefined}
            className={`max-w-64 min-w-[1ch] bg-transparent field-sizing-content text-foreground outline-none placeholder:text-fg-3 ${
              showPrefix ? "text-left" : "text-right"
            } ${updateProfile.isPending ? "opacity-60" : ""}`}
          />
          {/* Clear all at once, as on iOS: only while typing in a field
              that holds something. mousedown is cancelled so the field keeps
              the focus (and doesn't save on the way). */}
          {focused && draft !== "" ? (
            <button
              type="button"
              aria-label={t("clear")}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                setDraft("");
                input.current?.focus();
              }}
              className="ms-1.5 flex size-5 shrink-0 items-center justify-center rounded-full text-fg-3 hover:text-fg-2"
            >
              <CircleX className="size-4" aria-hidden="true" />
            </button>
          ) : null}
        </span>
      </label>
      <p aria-live="polite" className="text-right text-xs empty:hidden">
        {updateProfile.isError ? (
          <span className="text-destructive">
            {updateProfile.error instanceof ApiError && updateProfile.error.code === "EMAIL_TAKEN"
              ? t("emailTaken")
              : errorText(updateProfile.error)}
          </span>
        ) : justSaved ? (
          <span className="text-fg-3">{t("saved")}</span>
        ) : null}
      </p>
    </div>
  );
}
