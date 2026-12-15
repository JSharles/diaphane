"use client";

import { useTranslations } from "next-intl";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/shared/components/ui/avatar";
import { Button } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { cn } from "@/shared/lib/utils";
import { Link } from "@/i18n/navigation";
import { useProjectMembers } from "../hooks";

const MAX_VISIBLE_AVATARS = 6;

function initials(firstName: string, lastName: string) {
  return `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase();
}

// The client view's team line (2026-12-15): who is on the project, in one
// row under the developer's card. The developer is no longer repeated here,
// their card above already says who they are and how to reach them.
export function TeamPanel({
  projectId,
  isAdmin,
  className,
}: {
  projectId: string;
  isAdmin: boolean;
  className?: string;
}) {
  const { data: members, isPending } = useProjectMembers(projectId);
  const t = useTranslations("Projects.TeamPanel");

  const visibleMembers = members?.slice(0, MAX_VISIBLE_AVATARS) ?? [];
  const overflowCount = members ? Math.max(members.length - MAX_VISIBLE_AVATARS, 0) : 0;

  return (
    <section
      className={cn(
        "flex flex-wrap items-center justify-between gap-4 rounded-xl border border-hairline bg-card px-5 py-4",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-4">
        <h2 className="text-sm font-medium text-fg-2">{t("team")}</h2>
        {isPending ? (
          <Skeleton className="h-8 w-24" />
        ) : members && members.length > 0 ? (
          <AvatarGroup>
            {visibleMembers.map((member) => (
              <Avatar key={member.userId} title={`${member.firstName} ${member.lastName}`}>
                {member.image && <AvatarImage src={member.image} alt="" />}
                <AvatarFallback>{initials(member.firstName, member.lastName)}</AvatarFallback>
              </Avatar>
            ))}
            {overflowCount > 0 && (
              <AvatarGroupCount title={t("moreMembers", { count: overflowCount })}>
                +{overflowCount}
              </AvatarGroupCount>
            )}
          </AvatarGroup>
        ) : (
          <p className="text-sm text-muted-foreground">{t("teamEmpty")}</p>
        )}
      </div>
      <Button asChild type="button" variant="outline" size="sm" className="w-fit">
        {/* Only an admin can invite or remove on the team page; anyone else
            gets a read-only roster there. */}
        <Link href={`/projects/${projectId}/team`}>{isAdmin ? t("manage") : t("view")}</Link>
      </Button>
    </section>
  );
}
