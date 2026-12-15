"use client";

import { useTranslations } from "next-intl";
import { ProfileFields } from "@/features/auth/components/profile-fields";
import { ProfilePhoto } from "@/features/auth/components/profile-photo";
import { useRouter } from "@/i18n/navigation";
import { BackLink } from "@/shared/components/page-header";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { useCurrentUser } from "@/shared/hooks/use-current-user";

export default function ProfilePage() {
  const { data: user, isPending } = useCurrentUser();
  const router = useRouter();
  const t = useTranslations("Profile");

  if (isPending) {
    return <Skeleton className="h-24 w-full max-w-lg" />;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="flex w-full max-w-lg flex-col gap-6">
      {/* /profile is reached from the global top-nav dropdown on any page,
          not just a project page — router.back() returns to wherever the
          user actually came from, rather than a hardcoded destination that
          would be wrong most of the time. */}
      <BackLink onClick={() => router.back()}>{t("back")}</BackLink>

      <ProfilePhoto user={user} />

      <ProfileFields user={user} />

    </div>
  );
}
