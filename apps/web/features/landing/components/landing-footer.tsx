import { useTranslations } from "next-intl";
import { DiaphaneLogo } from "@/shared/components/diaphane-mark";
import { Link } from "@/i18n/navigation";

export function LandingFooter() {
  const t = useTranslations("Landing.footer");

  return (
    <footer className="border-t border-hairline px-6 py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
        <div className="flex items-center gap-3">
          <DiaphaneLogo format="compact" className="h-5 w-auto" />
        </div>
        <div className="flex max-w-lg flex-col gap-2 text-[0.9375rem] text-fg-2">
          <p>{t("statement")}</p>
          <p>
            {t("invitedHint")}{" "}
            <Link href="/login" className="font-medium text-foreground underline decoration-tech-line underline-offset-4 transition-colors hover:text-tech hover:decoration-2">
              {t("invitedLogin")}
            </Link>
            .
          </p>
        </div>
        <p className="flex items-center gap-2 text-xs text-fg-3">
          <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-client" />
          {t("status")}
        </p>
      </div>
    </footer>
  );
}
