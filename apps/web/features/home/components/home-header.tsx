"use client";

import { useTranslations } from "next-intl";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import { useCurrentUser } from "@/shared/hooks/use-current-user";
import { bandsPath } from "@/shared/lib/bands";

// The brand's Cobalt ground with its bands, as on the login panel and the
// landing hero: the home page is greeted by the brand, not by decoration.
const BANDS = bandsPath(1200, 260, 10, 100);

// The home page greets the person (2026-12-15): a large photo, their name in
// the voice, and what they are on this page for. No quote, no weather.
export function HomeHeader() {
  const { data: user } = useCurrentUser();
  const t = useTranslations("Home");
  if (!user) return null;

  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
  // The project count lives once, on the list's own heading below.
  const meta = [user.roleTitle].filter(Boolean);

  return (
    <section
      data-theme="cobalt"
      className="relative overflow-hidden rounded-2xl bg-background text-foreground"
    >
      <svg
        viewBox="0 0 1200 260"
        preserveAspectRatio="xMaxYMid slice"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
      >
        <path d={BANDS} fill="var(--brand-cobalt-2)" />
      </svg>
      <div className="relative flex flex-col gap-6 px-8 py-10 sm:flex-row sm:items-center sm:gap-8 sm:px-12 sm:py-12">
        <Avatar className="size-24 ring-4 ring-[#f0efeb] sm:size-28">
          <AvatarImage src={user.image ?? undefined} alt="" />
          <AvatarFallback className="bg-brume text-2xl font-medium text-cobalt">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <h1 className="font-serif text-4xl leading-[1.1] font-normal sm:text-5xl">
            {t("greeting", { firstName: user.firstName })}
          </h1>
          {meta.length > 0 ? (
            <p className="mt-2 text-[0.9375rem] text-lait/80">{meta.join(" · ")}</p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
