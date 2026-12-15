"use client";

import { Search, Video } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import type { Project, ProjectMember } from "schemas";
import { Link } from "@/i18n/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Progress } from "@/shared/components/ui/progress";
import { Skeleton } from "@/shared/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import { useCurrentUser } from "@/shared/hooks/use-current-user";
import { memberInitials } from "./person-card";
import { CreateProjectDialog } from "./create-project-dialog";
import { useProjectMembers, useProjects } from "../hooks";

// Rows, not cards (2026-12-15): a list a developer scans at 1 or 20
// projects, the one they touched last on top. Search shows up once there is
// enough to search; past PAGE rows, "show more".
const SEARCH_FROM = 6;
const PAGE = 20;

function relative(date: Date, format: ReturnType<typeof useFormatter>) {
  return format.relativeTime(date, new Date());
}

function MemberStack({ members }: { members: ProjectMember[] }) {
  const shown = members.slice(0, 4);
  const rest = members.length - shown.length;
  return (
    <div className="flex items-center -space-x-2">
      {shown.map((member) => (
        <Tooltip key={member.userId}>
          <TooltipTrigger asChild>
            <Avatar className="size-7 ring-2 ring-card">
              <AvatarImage src={member.image ?? undefined} alt="" />
              <AvatarFallback className="bg-brume text-[0.625rem] font-medium text-cobalt">
                {memberInitials(member)}
              </AvatarFallback>
            </Avatar>
          </TooltipTrigger>
          <TooltipContent>
            {member.firstName} {member.lastName}
          </TooltipContent>
        </Tooltip>
      ))}
      {rest > 0 ? (
        <span className="flex size-7 items-center justify-center rounded-full bg-surface-3 text-[0.625rem] font-medium text-fg-2 ring-2 ring-card">
          +{rest}
        </span>
      ) : null}
    </div>
  );
}

function ProjectRow({ project, viewerIsDeveloper }: { project: Project; viewerIsDeveloper: boolean }) {
  const t = useTranslations("Home");
  const format = useFormatter();
  const locale = useLocale();
  const { data: members = [] } = useProjectMembers(project.id);
  // The other side of the project: its clients for a developer, its
  // developer for a client.
  const counterpart = members.filter((member) =>
    viewerIsDeveloper ? member.accountKind === "client" : member.accountKind === "developer",
  );
  const first = counterpart[0];
  const createdAt = new Date(project.createdAt);
  const updatedAt = new Date(project.updatedAt);

  return (
    <li className="group relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-3 px-5 py-4 transition-colors duration-fast hover:bg-surface-2 md:grid-cols-[minmax(0,1fr)_7rem_minmax(8rem,12rem)_11rem_2.25rem] md:px-6">
      <div className="min-w-0">
        {/* The title is the row's link, stretched over the whole row; the
            meeting sits above it (z-10) as its own control, never inside the
            link. The contact card lives on the project page. */}
        <Link
          href={`/projects/${project.id}`}
          className="block truncate font-medium after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-[inherit] focus-visible:after:outline-2 focus-visible:after:outline-cobalt"
        >
          {project.title}
        </Link>
        <div className="mt-0.5 text-sm text-fg-3">
          {first
            ? counterpart.length > 1
              ? t("andOthers", { name: `${first.firstName} ${first.lastName}`, count: counterpart.length - 1 })
              : `${first.firstName} ${first.lastName}`
            : viewerIsDeveloper
              ? t("noClient")
              : null}
        </div>
      </div>

      <div className="hidden md:block">
        <MemberStack members={members} />
      </div>

      <div className="hidden items-center gap-3 md:flex">
        {project.progressPercentage != null ? (
          <>
            <Progress value={project.progressPercentage} className="h-1 flex-1" />
            <span className="w-9 shrink-0 text-right ui-meta text-fg-3">
              {project.progressPercentage}%
            </span>
          </>
        ) : (
          <span className="text-sm text-fg-3">{t("noBoard")}</span>
        )}
      </div>

      <div className="hidden text-sm md:block">
        <p className="text-fg-2">{t("updated", { when: relative(updatedAt, format) })}</p>
        <p className="text-fg-3">
          {t("createdAt", {
            date: new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(createdAt),
          })}
        </p>
      </div>

      <div className="flex justify-end">
        {project.meetingUrl ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <a
                href={project.meetingUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={t("joinMeeting")}
                className="relative z-10 flex size-9 items-center justify-center rounded-md bg-brume text-cobalt transition-colors duration-fast hover:bg-brume/80"
              >
                <Video className="size-4" />
              </a>
            </TooltipTrigger>
            <TooltipContent>{t("joinMeeting")}</TooltipContent>
          </Tooltip>
        ) : null}
      </div>
    </li>
  );
}

export function ProjectList() {
  const { data: projects, isPending } = useProjects();
  const { data: currentUser } = useCurrentUser();
  const [createOpen, setCreateOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const t = useTranslations("Home");
  const isDeveloper = currentUser?.accountKind === "developer";

  const sorted = useMemo(
    () =>
      [...(projects ?? [])].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      ),
    [projects],
  );
  const needle = query.trim().toLocaleLowerCase();
  const filtered = needle
    ? sorted.filter((project) => project.title.toLocaleLowerCase().includes(needle))
    : sorted;
  const visible = filtered.slice(0, limit);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-lg font-medium">
          {t("projects")}
          {projects && projects.length > 0 ? (
            <span className="ms-2 font-normal text-fg-3">{projects.length}</span>
          ) : null}
        </h2>
        <div className="flex items-center gap-3">
          {sorted.length >= SEARCH_FROM ? (
            <label className="relative">
              <span className="sr-only">{t("search")}</span>
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-3" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("search")}
                className="w-56 ps-9"
              />
            </label>
          ) : null}
          {isDeveloper ? (
            <Button onClick={() => setCreateOpen(true)}>{t("newProject")}</Button>
          ) : null}
        </div>
      </div>

      {isPending ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : sorted.length === 0 ? (
        // Title, sentence, one action (DESIGN.md § 6 État vide).
        <div className="flex flex-col items-center gap-3 rounded-xl border border-hairline py-16 text-center">
          <p className="text-base font-medium">{t("emptyTitle")}</p>
          <p className="max-w-sm text-[0.9375rem] text-fg-2">{t("emptyDescription")}</p>
        </div>
      ) : filtered.length === 0 ? (
        <p className="rounded-xl border border-hairline px-6 py-10 text-center text-sm text-fg-2">
          {t("noMatch", { query })}
        </p>
      ) : (
        <TooltipProvider delayDuration={200}>
          <ul className="divide-y divide-hairline overflow-hidden rounded-xl border border-hairline bg-card">
            {visible.map((project) => (
              <ProjectRow key={project.id} project={project} viewerIsDeveloper={isDeveloper} />
            ))}
          </ul>
        </TooltipProvider>
      )}

      {filtered.length > visible.length ? (
        <Button variant="ghost" className="self-center" onClick={() => setLimit(limit + PAGE)}>
          {t("showMore")}
        </Button>
      ) : null}

      {isDeveloper ? <CreateProjectDialog open={createOpen} onOpenChange={setCreateOpen} /> : null}
    </section>
  );
}
