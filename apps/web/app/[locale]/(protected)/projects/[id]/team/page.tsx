"use client";

import { TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { use } from "react";
import { InviteButton } from "@/features/invitations/components/invite-button";
import { InvitationsList } from "@/features/invitations/components/invitations-list";
import { ProjectMembersList } from "@/features/projects/components/project-members-list";
import { useProject } from "@/features/projects/hooks";
import { PageHeader } from "@/shared/components/page-header";
import { Button } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";

// Unlike Settings (contributor-only), the team roster is visible to both
// roles — a client could already see it inline on the project page before
// this moved to its own route. Only the management actions below stay
// gated on `isAdmin`, exactly as they were on the old inline card.
export default function ProjectTeamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: project, isPending, isError, refetch } = useProject(id);
  const t = useTranslations("Projects.TeamPage");

  if (isPending) {
    return <Skeleton className="h-8 w-64" />;
  }

  if (isError || !project) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <TriangleAlert className="size-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">{t("loadErrorTitle")}</p>
        <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
          {t("loadErrorRetry")}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col gap-6">
      {/* The same header as every other workspace page: arrow back, title
          in the voice, the page's one action on its line. */}
      <PageHeader
        backHref={`/projects/${id}`}
        backLabel={t("backToProject")}
        title={t("title")}
        action={project.isAdmin ? <InviteButton projectId={id} /> : undefined}
      />

      <div className="flex flex-col gap-2">
        <h2 className="text-sm font-medium text-fg-2">
          {t("active")}
        </h2>
        <ProjectMembersList projectId={id} canManageMembers={project.isAdmin} />
      </div>

      {project.isAdmin && (
        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-medium text-fg-2">
            {t("pending")}
          </h2>
          <InvitationsList projectId={id} />
        </div>
      )}
    </div>
  );
}
