"use client";

import { useId, useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { joinBeta } from "../api";

type Status = "idle" | "submitting" | "done" | "invalid" | "error";

// The launch call to action: one e-mail field and one button, inline. Used
// in the hero and in the closing band; the nav links to the hero's one.
export function BetaSignupForm({ id, align = "center" }: { id?: string; align?: "center" | "start" }) {
  const t = useTranslations("Landing.beta");
  const locale = useLocale();
  const fieldId = useId();
  const messageId = useId();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();
    // The browser's own check, without its bubble: our sentence instead.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setStatus("invalid");
      return;
    }
    setStatus("submitting");
    try {
      await joinBeta(value, locale);
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <p
        id={id}
        role="status"
        className={`flex items-center gap-2 text-[0.9375rem] text-success ${
          align === "center" ? "justify-center" : ""
        }`}
      >
        <Check className="size-4" aria-hidden="true" />
        {t("success")}
      </p>
    );
  }

  const failed = status === "invalid" || status === "error";
  return (
    <form
      id={id}
      noValidate
      onSubmit={onSubmit}
      className={`flex w-full max-w-md scroll-mt-28 flex-col gap-2 ${
        align === "center" ? "items-center" : "items-start"
      }`}
    >
      <div className="flex w-full flex-col gap-2 sm:flex-row">
        <label htmlFor={fieldId} className="sr-only">
          {t("label")}
        </label>
        <Input
          id={fieldId}
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          placeholder={t("placeholder")}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (failed) setStatus("idle");
          }}
          aria-invalid={failed || undefined}
          aria-describedby={failed ? messageId : undefined}
          className="h-11 flex-1"
        />
        <Button
          type="submit"
          variant="brand"
          size="lg"
          typography="marketing"
          disabled={status === "submitting"}
          className="shrink-0"
        >
          {status === "submitting" ? t("submitting") : t("cta")}
        </Button>
      </div>
      {failed ? (
        <p id={messageId} role="alert" className="text-sm text-danger">
          {t(status)}
        </p>
      ) : null}
    </form>
  );
}
