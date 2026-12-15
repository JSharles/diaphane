"use client";

import { useTranslations } from "next-intl";
import { ConnectionsCard } from "@/features/connections/components/connections-card";
import { AppearanceSettings } from "@/features/settings/components/appearance-settings";
import { PageHeader } from "@/shared/components/page-header";
import { useCurrentUser } from "@/shared/hooks/use-current-user";

// The app's settings (2026-12-15): the developer's tool connections live
// here, once for all their projects (a project only picks what it takes from
// them), then the theme. The profile is what clients see of the person.
export default function SettingsPage() {
  const t = useTranslations("Settings");
  const { data: user } = useCurrentUser();
  return (
    <div className="flex w-full flex-col gap-10">
      <PageHeader backHref="/home" backLabel={t("back")} title={t("title")} />
      {user?.accountKind === "developer" ? (
        <div className="max-w-2xl">
          <ConnectionsCard />
        </div>
      ) : null}
      <AppearanceSettings />
    </div>
  );
}
