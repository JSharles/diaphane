"use client";

import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/shared/components/ui/button";
import { Label } from "@/shared/components/ui/label";
import { PasswordInput } from "@/shared/components/ui/password-input";
import { useApiErrorText } from "@/shared/hooks/use-api-error-text";
import { ApiError } from "@/shared/lib/api-client";
import { useConfirmPasswordReset } from "../hooks";

const MIN_LENGTH = 8;

// Chooses the new password from the emailed link. An unknown, used or
// expired link says so and offers a new one, rather than a raw error.
export function ResetPasswordForm() {
  const t = useTranslations("Auth.ResetPassword");
  const token = useSearchParams().get("token") ?? "";
  const confirm = useConfirmPasswordReset();
  const errorText = useApiErrorText();
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [problem, setProblem] = useState<"tooShort" | "mismatch" | null>(null);

  const linkDead =
    !token ||
    (confirm.error instanceof ApiError && confirm.error.code === "INVALID_RESET_TOKEN");

  if (linkDead) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-[0.9375rem] leading-relaxed text-fg-2">{t("invalidLink")}</p>
        <Link href="/forgot-password" className="w-fit text-sm font-medium underline-offset-4 hover:underline">
          {t("askAgain")}
        </Link>
      </div>
    );
  }

  if (confirm.isSuccess) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-[0.9375rem] leading-relaxed text-fg-2">{t("done")}</p>
        <Button asChild className="w-fit">
          <Link href="/login">{t("toLogin")}</Link>
        </Button>
      </div>
    );
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (password.length < MIN_LENGTH) return setProblem("tooShort");
    if (password !== repeat) return setProblem("mismatch");
    setProblem(null);
    confirm.mutate({ token, password });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="new-password">{t("password")}</Label>
        <PasswordInput
          id="new-password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <p className="text-xs text-fg-3">{t("rule", { min: MIN_LENGTH })}</p>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="repeat-password">{t("repeat")}</Label>
        <PasswordInput
          id="repeat-password"
          autoComplete="new-password"
          value={repeat}
          onChange={(event) => setRepeat(event.target.value)}
        />
      </div>
      {problem ? <p className="text-sm text-destructive">{t(problem, { min: MIN_LENGTH })}</p> : null}
      {confirm.isError ? <p className="text-sm text-destructive">{errorText(confirm.error)}</p> : null}
      <Button type="submit" disabled={confirm.isPending}>
        {confirm.isPending ? t("submitPending") : t("submit")}
      </Button>
    </form>
  );
}
