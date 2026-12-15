import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { AuthGateway } from "@/features/auth/components/auth-gateway";
import { AuthShell } from "@/features/auth/components/auth-shell";

export default async function LoginPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Auth.LoginPage");

  return (
    <AuthShell title={t("title")}>
      {/* Suspense: AuthGateway's developer path (GitHubAuthCard) reads
          useSearchParams (the `error` param from a failed callback
          redirect), which Next.js requires to be boundary-wrapped on
          an otherwise statically rendered route. */}
      <Suspense fallback={null}>
        <AuthGateway />
      </Suspense>
    </AuthShell>
  );
}
