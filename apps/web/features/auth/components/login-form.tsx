"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { Link } from "@/i18n/navigation";
import { Button } from "@/shared/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/components/ui/form";
import { PasswordInput } from "@/shared/components/ui/password-input";
import { Input } from "@/shared/components/ui/input";
import { useApiErrorText } from "@/shared/hooks/use-api-error-text";
import { useLogin } from "../hooks";
import { createLoginFormSchema, type LoginFormValues } from "../schemas";

export function LoginForm() {
  const login = useLogin();
  const t = useTranslations("Auth.LoginForm");
  const errorText = useApiErrorText();
  const loginFormSchema = useMemo(
    () =>
      createLoginFormSchema({
        emailInvalid: t("emailInvalid"),
        passwordRequired: t("passwordRequired"),
      }),
    [t],
  );
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: "", password: "" },
  });

  function onSubmit(values: LoginFormValues) {
    login.mutate(values);
  }

  return (
    <Form {...form}>
      {/* noValidate: without it, the browser's native email-format check
          fires first and blocks the submit event before react-hook-form/Zod
          ever runs — showing the browser's own (unlocalized) message
          instead of ours. */}
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-4"
      >
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("email")}</FormLabel>
              <FormControl>
                <Input type="email" autoComplete="email" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-baseline justify-between gap-3">
                <FormLabel>{t("password")}</FormLabel>
                <Link
                  href="/forgot-password"
                  className="text-xs text-fg-2 underline-offset-4 hover:text-fg hover:underline"
                >
                  {t("forgot")}
                </Link>
              </div>
              <FormControl>
                <PasswordInput autoComplete="current-password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {login.isError && (
          <p className="text-sm text-destructive">{errorText(login.error)}</p>
        )}
        <Button type="submit" disabled={login.isPending}>
          {login.isPending ? t("submitPending") : t("submit")}
        </Button>
        {/* No self-serve signup exists here — a client's account only ever
            comes from a developer's invitation, so plain text, not a
            "Sign up" link, which would have nowhere correct to point. */}
        <p className="text-sm text-muted-foreground">{t("noAccount")}</p>
      </form>
    </Form>
  );
}
