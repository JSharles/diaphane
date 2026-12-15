import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { GitHubAuthCard } from "@/features/auth/components/github-auth-card";
import { AuthShell } from "@/features/auth/components/auth-shell";

// Deliberately no Developer/Client toggle (AuthGateway) here, unlike /login.
// There is no self-serve signup for clients — the
// only way to create a Diaphane account is via GitHub, and a client's real
// entry point is their developer's invitation, never this page. Offering a
// "Client" choice that led to a login form (with a "no account? ask your
// developer" message) on a page called "Sign up" was actively misleading —
// caught live, 2026-08-07. GitHub covers both signup and login for
// developers already (FR-001), so there's exactly one choice on this page.
export default async function SignupPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Auth.SignupPage");

  return (
    <AuthShell title={t("title")}>
      {/* Suspense: GitHubAuthCard reads useSearchParams (the `error`
          param from a failed callback redirect), which Next.js
          requires to be boundary-wrapped on an otherwise statically
          rendered route. */}
      <Suspense fallback={null}>
        <GitHubAuthCard />
      </Suspense>
    </AuthShell>
  );
}
