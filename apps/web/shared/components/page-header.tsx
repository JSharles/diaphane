import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";

// The workspace page header (DESIGN.md § 8): a breadcrumb in ui-meta on the
// third text level, the title in the voice (Spectral, voice-page), and the
// one primary action of the page on the title's line, to the right.
const backClass =
  "inline-flex w-fit items-center gap-1.5 text-[0.8125rem] text-fg-3 transition-colors duration-fast hover:text-fg";

// The way back, one look and one place on every page: either a link, or a
// button for the pages reached from anywhere (history back).
export function BackLink({
  href,
  onClick,
  children,
}: {
  href?: string;
  onClick?: () => void;
  children: ReactNode;
}) {
  const content = (
    <>
      <ArrowLeft className="size-3.5" aria-hidden="true" />
      {children}
    </>
  );
  return href ? (
    <Link href={href} className={backClass}>
      {content}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={backClass}>
      {content}
    </button>
  );
}

export function PageHeader({
  backHref,
  backLabel,
  title,
  action,
}: {
  backHref?: string;
  backLabel?: ReactNode;
  title: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3">
      {backHref && <BackLink href={backHref}>{backLabel}</BackLink>}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="min-w-0 truncate font-serif text-3xl leading-[1.15] font-normal">{title}</h1>
        {action}
      </div>
    </div>
  );
}
