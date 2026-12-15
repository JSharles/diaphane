"use client";

import { TriangleAlert, Video } from "lucide-react";
import { useTranslations } from "next-intl";
import { use } from "react";
import { BoardConnectionCard } from "@/features/board-connections/components/board-connection-card";
import { DocumentationSummaryCard } from "@/features/documentation/components/documentation-summary-card";
import { NotionRootsCard } from "@/features/documentation/components/notion-roots-card";
import { MeetingLinkCard } from "@/features/projects/components/meeting-link-card";
import { ProjectContacts } from "@/features/projects/components/project-contacts";
import { ProjectPreferences } from "@/features/projects/components/project-preferences";
import { TeamPanel } from "@/features/projects/components/team-panel";
import { TeamSummaryCard } from "@/features/projects/components/team-summary-card";
import { useProject } from "@/features/projects/hooks";
import { SettingsSectionHeading } from "@/shared/components/settings-section-heading";
import { Button } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { useCurrentUser } from "@/shared/hooks/use-current-user";
import { ClientMainTabs } from "./client-main-tabs";
import { PageHeader } from "@/shared/components/page-header";

export default function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: project, isPending, isError, refetch } = useProject(id);
  const { data: currentUser, isPending: userPending } = useCurrentUser();
  const t = useTranslations("Projects.ProjectPage");

  if (isPending || userPending) {
    return <Skeleton className="h-8 w-64" />;
  }

  // A failed refetch keeps the previous `data` around by default (React
  // Query) — checking isError here (rather than only `!project`) stops a
  // stale project from a prior session in this tab (e.g. after logout/login
  // as someone else) from rendering, including admin-only cartouches, even
  // once the fresh fetch is rejected. An explicit retry beats a silent blank
  // page (critique P2) — this IS the transparency the product sells.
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

  // What this page shows comes from the account, not the membership: a
  // developer tends the project, a client reads it.
  const isContributor = currentUser?.accountKind === "developer";

  return (
    // Both branches are natural-height now, not forced to fill the
    // viewport — see the client branch's own comment below for why the
    // last remnant of that (ClientMainTabs' lg:h-full) was dropped too.
    //
    // Capped at the same max-w-5xl as the documentation and the setup screen.
    // This page was the only one left uncapped, so on a wide display a card
    // holding two lines of text stretched past 1800px and its own arrow ended
    // up a screen away from its icon — read as an empty shelf rather than as
    // calm. Three screens a developer moves between, one measure, no jump.
    <div className="flex w-full flex-col gap-8">
      {/* One header for both sides (2026-12-15): the way back, the title in
          the voice, and the meeting link as the page's one action. Brume,
          not Cobalt: a video link is not the main action, but it is the one
          way to reach the other side live. */}
      <PageHeader
        backHref="/home"
        backLabel={t("backToProjects")}
        title={project.title}
        action={
          project.meetingUrl ? (
            <Button
              asChild
              size="sm"
              variant="secondary"
              className="border-transparent bg-brume text-cobalt hover:border-transparent hover:bg-brume/80 active:bg-brume/70"
            >
              <a href={project.meetingUrl} target="_blank" rel="noreferrer">
                <Video className="size-4" />
                {t("joinMeeting")}
              </a>
            </Button>
          ) : undefined
        }
      />

      {isContributor ? (
        // The order is the hierarchy (revised 2026-08-29 when
        // the documents left for the documentation's own step and made a
        // separate setup route more address than content): the work first,
        // then access, then the wiring at the foot. The connection blocks say
        // what they feed and whether it is live — that line, not their
        // position, is what keeps them from reading as things to do. No gap-*
        // on the column: each block and row supplies its own vertical rhythm
        // via padding + border-b.
        // Who the project is for comes first, under the title, across the
        // page; then the team; then the work and the wiring (2026-12-15).
        <div className="flex flex-col gap-8">
          <ProjectContacts projectId={id} viewerIsDeveloper />
          <div className="flex flex-col">
            <TeamSummaryCard projectId={id} isAdmin={project.isAdmin} />
            <DocumentationSummaryCard projectId={id} />

            <SettingsSectionHeading>{t("connections")}</SettingsSectionHeading>
            <NotionRootsCard projectId={id} />
            <BoardConnectionCard projectId={id} />

            <MeetingLinkCard projectId={id} />

            <SettingsSectionHeading>{t("preferences")}</SettingsSectionHeading>
            <ProjectPreferences projectId={id} />
          </div>
        </div>
      ) : (
        // The client's page (2026-12-15), top to bottom: their developer on a
        // card of its own, the team in one line, then the rubriques the
        // developer chose for this project, as tabs across the page.
        <div className="flex flex-col gap-8">
          <ProjectContacts projectId={id} viewerIsDeveloper={false} />
          <TeamPanel projectId={id} isAdmin={project.isAdmin} />
          <ClientMainTabs projectId={id} />
          <p className="border-t border-hairline pt-4 text-xs text-fg-3">{t("publishedWith")}</p>
        </div>
      )}
    </div>
  );
}
