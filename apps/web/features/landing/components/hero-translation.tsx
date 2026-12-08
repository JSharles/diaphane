import { useTranslations } from "next-intl";
import { Badge } from "@/shared/components/ui/badge";

const LABEL = "ui-meta text-fg-3";

// The hero's one moment: the product's own act, a board ticket in the
// machine's register (mono, on ink) and the same work as the client reads it
// (serif, on paper). The paper sheet overlaps the ticket a little, like a
// tracing laid over it: the passage from mono to serif is the signature.
export function HeroTranslation() {
  const t = useTranslations("Landing.hero.preview");

  return (
    <figure className="relative mx-auto w-full max-w-xl">
      <figcaption className="ui-eyebrow mb-4">{t("label")}</figcaption>

      <div className="w-[86%] rounded-xl border border-hairline bg-surface-1 p-5">
        <div className="mb-3 flex items-center justify-between gap-4">
          <span className={LABEL}>{t("sourceLabel")}</span>
          <Badge>{t("sourceStatus")}</Badge>
        </div>
        <p className="font-mono text-[0.8125rem] leading-relaxed text-machine">
          {t("sourceTitle")}
        </p>
      </div>

      <div
        data-theme="lait"
        className="relative -mt-4 ml-auto w-[88%] rounded-xl bg-background p-6 text-foreground shadow-[0_24px_48px_rgba(0,0,0,0.28)]"
      >
        <div className="mb-4 flex items-center justify-between gap-4">
          <span className={LABEL}>{t("clientLabel")}</span>
          <Badge tone="success">{t("clientStatus")}</Badge>
        </div>
        <p className="text-balance font-serif text-[1.625rem] leading-tight font-normal">
          {t("clientTitle")}
        </p>
        <p className="mt-3 font-serif text-[1.0625rem] leading-relaxed text-fg-2">
          {t("clientText")}
        </p>
      </div>
    </figure>
  );
}
