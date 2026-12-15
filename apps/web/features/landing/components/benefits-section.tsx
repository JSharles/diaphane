import { useTranslations } from "next-intl";
import { ClientViewPreview } from "./client-view-preview";

// Two audiences, two forms. The developer reads a list of what changes for
// them; the client's track shows the thing itself, the roadmap their client
// reads, with the three benefits as captions under it. Each track carries
// its side's light in small touches: tech for developers, client for clients.
const LIGHT = { developers: "bg-tech", clients: "bg-client" } as const;
function TrackHeading({ namespace }: { namespace: "clients" | "developers" }) {
  const t = useTranslations(`Landing.${namespace}`);
  return (
    <div>
      <p className="flex items-center gap-2.5 text-[0.9375rem] font-medium text-fg-3">
        <span
          aria-hidden="true"
          className={`size-1.5 shrink-0 rounded-full ${LIGHT[namespace]}`}
        />
        {t("eyebrow")}
      </p>
      <h2 className="mt-4 max-w-xl text-balance font-serif text-3xl leading-tight font-normal sm:text-[2.5rem]">
        {t("title")}
      </h2>
      <p className="mt-5 max-w-md leading-relaxed text-fg-2">
        {t("subhead")}
      </p>
    </div>
  );
}

function BenefitList({
  namespace,
  compact,
}: {
  namespace: "clients" | "developers";
  compact?: boolean;
}) {
  const t = useTranslations(`Landing.${namespace}`);
  return (
    <div className={compact ? "grid gap-6 sm:grid-cols-3" : "divide-y divide-hairline"}>
      {([1, 2, 3] as const).map((n) => (
        <div key={n} className={compact ? undefined : "py-6 first:pt-0 last:pb-0"}>
          <span
            aria-hidden="true"
            className={`mb-3 block h-0.5 w-4 rounded-full ${LIGHT[namespace]}`}
          />
          <h3 className="text-base font-medium">
            {t(`card${n}Title`)}
          </h3>
          <p className="mt-2 max-w-xl text-[0.9375rem] leading-relaxed text-fg-2">
            {t(`card${n}Description`)}
          </p>
        </div>
      ))}
    </div>
  );
}

export function BenefitsSection() {
  return (
    <section
      id="benefits"
      className="mx-auto flex max-w-6xl scroll-mt-24 flex-col px-6"
    >
      <div
        id="developers"
        className="grid scroll-mt-24 gap-10 border-t border-hairline py-16 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16"
      >
        <TrackHeading namespace="developers" />
        <BenefitList namespace="developers" />
      </div>

      <div
        id="clients"
        className="flex scroll-mt-24 flex-col gap-12 border-t border-hairline py-16 sm:py-20"
      >
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16">
          <TrackHeading namespace="clients" />
          <ClientViewPreview />
        </div>
        <BenefitList namespace="clients" compact />
      </div>
    </section>
  );
}
