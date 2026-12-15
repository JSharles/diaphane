"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { Link } from "@/i18n/navigation";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { useApiErrorText } from "@/shared/hooks/use-api-error-text";
import { useRequestPasswordReset } from "../hooks";

// Asks for a link to choose a new password. The answer is the same whether
// the address has an account or not, so the page says "if".
export function ForgotPasswordForm() {
  const t = useTranslations("Auth.ForgotPassword");
  const locale = useLocale() === "en" ? "en" : "fr";
  const request = useRequestPasswordReset();
  const errorText = useApiErrorText();
  const [email, setEmail] = useState("");
  const [invalid, setInvalid] = useState(false);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = z.email().safeParse(email.trim());
    setInvalid(!parsed.success);
    if (parsed.success) request.mutate({ email: parsed.data, locale });
  }

  if (request.isSuccess) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-[0.9375rem] leading-relaxed text-fg-2">{t("sent", { email: email.trim() })}</p>
        <Link href="/login" className="w-fit text-sm font-medium underline-offset-4 hover:underline">
          {t("backToLogin")}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <p className="text-[0.9375rem] leading-relaxed text-fg-2">{t("intro")}</p>
      <div className="flex flex-col gap-2">
        <Label htmlFor="forgot-email">{t("email")}</Label>
        <Input
          id="forgot-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={invalid || undefined}
        />
        {invalid ? <p className="text-sm text-destructive">{t("emailInvalid")}</p> : null}
      </div>
      {request.isError ? <p className="text-sm text-destructive">{errorText(request.error)}</p> : null}
      <Button type="submit" disabled={request.isPending}>
        {request.isPending ? t("submitPending") : t("submit")}
      </Button>
      <Link href="/login" className="w-fit text-sm text-fg-2 underline-offset-4 hover:text-fg hover:underline">
        {t("backToLogin")}
      </Link>
    </form>
  );
}
