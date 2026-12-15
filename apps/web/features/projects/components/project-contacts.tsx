"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { PersonCard } from "./person-card";
import { useProjectMembers } from "../hooks";

// The other side of the project, at the top of its page (2026-12-15): its
// clients for a developer, its developer(s) for a client.
export function ProjectContacts({
  projectId,
  viewerIsDeveloper,
}: {
  projectId: string;
  viewerIsDeveloper: boolean;
}) {
  const t = useTranslations("Home.contact");
  const { data: members } = useProjectMembers(projectId);
  if (!members) return null;

  const others = members.filter((member) =>
    viewerIsDeveloper ? member.accountKind === "client" : member.accountKind === "developer",
  );

  if (others.length === 0) {
    // A developer with no client yet gets the one thing to do about it.
    return viewerIsDeveloper ? (
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-fg-2">{t("yourClient")}</h2>
        <div className="rounded-xl border border-dashed border-hairline-strong p-5 text-sm text-fg-2">
          <p>{t("noClientYet")}</p>
          <Link
            href={`/projects/${projectId}/team`}
            className="mt-2 inline-block font-medium text-fg underline-offset-4 hover:underline"
          >
            {t("invite")}
          </Link>
        </div>
      </section>
    ) : null;
  }

  // Each side meets the other on the same card (2026-12-15): a client their
  // developer, a developer their client(s), with everything their profile
  // holds.
  return (
    <div className="flex flex-col gap-4">
      {others.map((member) => (
        <PersonCard
          key={member.userId}
          member={member}
          eyebrow={viewerIsDeveloper ? t("yourClient") : t("yourDeveloper")}
        />
      ))}
    </div>
  );
}
