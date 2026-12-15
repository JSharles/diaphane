"use client";

import { useTranslations } from "next-intl";
import type { User } from "schemas";
import { EditableField } from "./editable-field";

// The fixed start of each profile address (2026-12-15): only the handle is
// typed, the stored value is the full https URL the contact cards link to.
const PREFIXES = {
  github: "github.com/",
  linkedin: "linkedin.com/in/",
  malt: "malt.fr/profile/",
  website: "https://",
} as const;

// What each side fills in (2026-12-15). A client: role, company, phone,
// sign-in email, LinkedIn, website. A developer: role, phone, GitHub,
// LinkedIn, Malt, website; their email comes from GitHub, so it is not
// editable here.
export function ProfileFields({ user }: { user: User }) {
  const t = useTranslations("Profile");
  const isDeveloper = user.accountKind === "developer";

  return (
    <div className="flex flex-col">
      {/* The name first (2026-12-15): a developer's comes from GitHub and
          can be a bare login, so both sides may write their own. */}
      <EditableField fieldKey="firstName" label={t("firstName")} value={user.firstName} required />
      <EditableField fieldKey="lastName" label={t("lastName")} value={user.lastName || null} />
      <EditableField fieldKey="roleTitle" label={t("roleTitle")} value={user.roleTitle} />
      {!isDeveloper && (
        <EditableField fieldKey="company" label={t("company")} value={user.company} />
      )}
      <EditableField fieldKey="phone" label={t("phone")} value={user.phone} inputType="tel" />
      {!isDeveloper && (
        <EditableField
          fieldKey="email"
          label={t("email")}
          value={user.email}
          inputType="email"
          required
        />
      )}
      {isDeveloper && (
        <EditableField
          fieldKey="github"
          label={t("github")}
          value={user.github}
          prefix={PREFIXES.github}
        />
      )}
      <EditableField
        fieldKey="linkedin"
        label={t("linkedin")}
        value={user.linkedin}
        prefix={PREFIXES.linkedin}
      />
      {isDeveloper && (
        <EditableField
          fieldKey="malt"
          label={t("malt")}
          value={user.malt}
          prefix={PREFIXES.malt}
        />
      )}
      <EditableField
        fieldKey="website"
        label={t("website")}
        value={user.website}
        prefix={PREFIXES.website}
      />
    </div>
  );
}
