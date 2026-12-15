"use client";

import { Video } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { useProject } from "../hooks";

// The client-facing counterpart to MeetingLinkCard (which is the
// developer's edit surface). Read-only: a client just needs a fast way to
// join, not to set/change the link. Renders nothing until a link is set.
export function MeetingCard({ projectId }: { projectId: string }) {
  const { data: project, isPending } = useProject(projectId);
  const t = useTranslations("Projects.MeetingCard");

  if (isPending) {
    return <Skeleton className="h-24 w-full rounded-xl" />;
  }

  // No link yet: nothing to show. A placeholder card announcing a feature
  // the client can't use took more room than the developer beside it.
  if (!project?.meetingUrl) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 className="text-sm font-medium text-fg-2">
            {t("title")}
          </h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Button asChild className="w-full">
          <a href={project.meetingUrl} target="_blank" rel="noreferrer">
            <Video className="size-4" />
            {t("join")}
          </a>
        </Button>
      </CardContent>
    </Card>
  );
}
