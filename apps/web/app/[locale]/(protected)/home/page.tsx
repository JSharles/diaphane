"use client";

import { HomeHeader } from "@/features/home/components/home-header";
import { ProjectList } from "@/features/projects/components/project-list";

// A real home page (2026-12-15): the person is greeted by name and photo on
// the brand's Cobalt ground, then their projects, the one section that
// matters. Notifications will get their own section once they exist; until
// then nothing stands in for them.
export default function HomePage() {
  return (
    <div className="flex flex-col gap-10">
      <HomeHeader />
      <ProjectList />
    </div>
  );
}
