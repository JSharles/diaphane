"use client";

import { ProjectList } from "@/features/projects/components/project-list";

// The page title is ProjectList's own "Vos projets". No greeting above it
// (unslop pass, 2026-12-15): the title names the context, it does not greet.
export default function HomePage() {
  return <ProjectList />;
}
