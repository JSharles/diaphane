"use client";

import { Briefcase, Globe, Mail, MessageCircle, Phone } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import type { ProjectMember } from "schemas";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/shared/components/ui/tooltip";
import { bandsPath } from "@/shared/lib/bands";

export function memberInitials(member: Pick<ProjectMember, "firstName" | "lastName">) {
  return `${member.firstName.charAt(0)}${member.lastName.charAt(0)}`.toUpperCase();
}

// The validated "decorative ground on Anthracite" use of the band motif.
const BANDS = bandsPath(1200, 320, 10, 100);

function GithubMark() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57l-.02-2.04c-3.34.73-4.04-1.6-4.04-1.6-.55-1.4-1.34-1.77-1.34-1.77-1.08-.74.09-.73.09-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22l-.01 3.29c0 .31.2.69.82.57A12 12 0 0 0 12 .3" />
    </svg>
  );
}

function LinkedinMark() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.1c0-1.22-.02-2.79-1.7-2.79-1.7 0-1.96 1.33-1.96 2.7V21h-4z" />
    </svg>
  );
}

function withScheme(url: string) {
  return /^https?:\/\//.test(url) ? url : `https://${url}`;
}

type Channel = { key: string; label: string; href: string; icon: ReactNode };

// Every way to reach the person, from what they filled in their profile.
// WhatsApp needs the number in international form (+33…), so it only shows
// when the phone was written that way.
function channels(member: ProjectMember, t: (key: string) => string): Channel[] {
  const phoneDigits = member.phone?.replace(/[^\d+]/g, "") ?? "";
  return [
    { key: "email", label: t("email"), href: `mailto:${member.email}`, icon: <Mail /> },
    member.phone && { key: "phone", label: t("phone"), href: `tel:${phoneDigits}`, icon: <Phone /> },
    phoneDigits.startsWith("+") && {
      key: "whatsapp",
      label: "WhatsApp",
      href: `https://wa.me/${phoneDigits.slice(1)}`,
      icon: <MessageCircle />,
    },
    member.linkedin && {
      key: "linkedin",
      label: "LinkedIn",
      href: withScheme(member.linkedin),
      icon: <LinkedinMark />,
    },
    member.github && { key: "github", label: "GitHub", href: withScheme(member.github), icon: <GithubMark /> },
    member.malt && { key: "malt", label: "Malt", href: withScheme(member.malt), icon: <Briefcase /> },
    member.website && { key: "website", label: t("website"), href: withScheme(member.website), icon: <Globe /> },
  ].filter(Boolean) as Channel[];
}

// The person on the other side of a project, presented rather than listed
// (2026-12-15): a client meets their developer on it, a developer their
// client. The one card on the page that steps out of the common UI. Anthracite ground
// with the band motif, the portrait ringed in Cobalt, the name in the voice,
// and every way to reach them as a row of round marks.
export function PersonCard({ member, eyebrow }: { member: ProjectMember; eyebrow: string }) {
  const t = useTranslations("Home.contact");
  const links = channels(member, t);

  return (
    // A light hairline: invisible on Lait, it keeps the card apart from the
    // Graphite page in the dark theme.
    <section
      data-theme="graphite"
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-anthracite text-lait"
    >
      <svg
        viewBox="0 0 1200 320"
        preserveAspectRatio="xMaxYMid slice"
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 h-full w-full [mask-image:linear-gradient(to_right,transparent_35%,black_80%)]"
      >
        <path d={BANDS} fill="var(--brand-surface)" />
      </svg>
      <div className="relative flex flex-col gap-6 p-7 sm:flex-row sm:items-center sm:gap-8 sm:p-9">
        <Avatar className="size-20 shrink-0 ring-2 ring-[var(--brand-cobalt)] ring-offset-4 ring-offset-[var(--brand-anthracite)] sm:size-24">
          <AvatarImage src={member.image ?? undefined} alt="" />
          <AvatarFallback className="bg-brume text-xl font-medium text-cobalt">
            {memberInitials(member)}
          </AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-col gap-4">
          <div className="min-w-0">
            <p className="text-[0.8125rem] text-[#a3a29d]">{eyebrow}</p>
            <h2 className="mt-1 truncate font-serif text-3xl leading-[1.15] font-normal">
              {member.firstName} {member.lastName}
            </h2>
            {member.roleTitle || member.company ? (
              <p className="mt-1 truncate text-[0.9375rem] text-[#c9c8c3]">
                {[member.roleTitle, member.company].filter(Boolean).join(" · ")}
              </p>
            ) : null}
          </div>
          <TooltipProvider delayDuration={150}>
            <ul className="flex flex-wrap gap-2">
              {links.map((link) => (
                <li key={link.key}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <a
                        href={link.href}
                        target={link.href.startsWith("http") ? "_blank" : undefined}
                        rel="noreferrer"
                        aria-label={link.label}
                        className="flex size-10 items-center justify-center rounded-full border border-white/15 text-[var(--brand-lait)] transition-colors duration-fast hover:border-[var(--brand-cobalt)] hover:bg-[var(--brand-cobalt)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-cobalt)] [&_svg]:size-[1.125rem]"
                      >
                        {link.icon}
                      </a>
                    </TooltipTrigger>
                    <TooltipContent>{link.label}</TooltipContent>
                  </Tooltip>
                </li>
              ))}
            </ul>
          </TooltipProvider>
        </div>
      </div>
    </section>
  );
}
