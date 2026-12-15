import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { DiaphaneLogo, DiaphaneMark } from "@/shared/components/diaphane-mark";
import { bandsPath } from "@/shared/lib/bands";

// The Cobalt ground of the hero (brand kit § 8): Cobalt 2 bands, unit 10,
// column 100. Computed once.
const BANDS = bandsPath(800, 440, 10, 100);

// Login and signup share one frame (unslop pass, 2026-12-15): on wide
// screens a Cobalt panel with the band motif and the d, like the landing
// hero, so the page is plainly Diaphane; beside it the form on the theme's
// own ground, without a card around it. On small screens only the form,
// with the logo above it.
export function AuthShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main data-shell="" className="grid min-h-dvh flex-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <section
        data-theme="cobalt"
        aria-hidden="true"
        className="relative hidden overflow-hidden bg-background text-foreground lg:block"
      >
        <svg
          viewBox="0 0 800 440"
          preserveAspectRatio="xMinYMid slice"
          className="pointer-events-none absolute inset-0 size-full"
        >
          <path d={BANDS} fill="var(--brand-cobalt-2)" />
        </svg>
        <DiaphaneMark
          top="var(--brand-brume)"
          bottom="var(--brand-brume)"
          title=""
          className="absolute top-1/2 left-1/2 h-auto w-[52%] -translate-x-1/2 -translate-y-1/2"
        />
      </section>

      <div className="flex items-center justify-center paper-ground px-6 py-12">
        <div className="flex w-full max-w-sm flex-col gap-8">
          <Link href="/" className="flex w-fit items-center">
            <DiaphaneLogo className="h-7 w-auto" />
          </Link>
          <div className="flex flex-col gap-6">
            <h1 className="font-serif text-3xl leading-[1.15] font-normal">{title}</h1>
            {children}
          </div>
        </div>
      </div>
    </main>
  );
}
