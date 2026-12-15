import type { Metadata } from "next";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { redirect } from "@/i18n/navigation";
import { getMe } from "@/shared/api/auth";
import { ApiError } from "@/shared/lib/api-client";
import { TopNav } from "@/shared/components/top-nav";

// Private, per-user pages — never indexed. See also app/robots.ts.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function ProtectedLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const cookieStore = await cookies();

  let user;
  try {
    user = await getMe({ cookie: cookieStore.toString() });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect({ href: "/login", locale });
    }
    throw error;
  }

  return (
    // h-dvh + flex-1 here, not min-h-full: body's `min-h-full` alone does
    // not reliably resolve as a definite height for this div's own
    // percentage-based sizing in every browser (measured directly — a plain
    // min-h-full child came out shorter than its flex-column parent despite
    // the parent filling the viewport). flex-grow is a robust mechanism
    // that doesn't depend on that percentage-resolution edge case. No
    // overflow-hidden here — this layout wraps every protected page, and
    // pages with more content than fits (e.g. Home with many projects)
    // must still be able to scroll normally.
    // One theme for developers and clients (2026-12-15): the shell follows
    // the theme set on <html> (Lait, or Graphite in dark mode). A client
    // still never sees the machine register (data-reader). Content sits in
    // one 92.5rem measure with the workspace padding (24px, 48px from lg).
    // One measure for every page (2026-12-15): the way back and the title sit
    // at the same place wherever you are; a page caps its own content inside
    // it, aligned left, never centred on its own.
    <div
      data-shell=""
      data-reader={user.accountKind === "client" ? "client" : undefined}
      className="flex h-dvh flex-col paper-ground text-foreground"
    >
      <TopNav user={user} />
      <div className="flex flex-1 flex-col overflow-y-auto">
        <div className="mx-auto flex w-full max-w-[92.5rem] flex-1 flex-col px-6 py-6 lg:px-12 lg:py-8">
          {children}
        </div>
      </div>
    </div>
  );
}
