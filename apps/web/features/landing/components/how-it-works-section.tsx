import { useTranslations } from "next-intl";

// The sequence is the information, so each step carries its number and
// nothing else in front of it. The steps sit in a near-black block; the
// numbers take the tech side's colour, except the last step, sharing with the client, which
// takes the client side's colour.
const STEPS = ["connect", "context", "invite"] as const;

export function HowItWorksSection() {
  const t = useTranslations("Landing.howItWorks");

  return (
    <section
      id="how-it-works"
      className="mx-auto max-w-6xl scroll-mt-24 px-6 py-16 sm:py-20"
    >
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="text-balance font-serif text-3xl leading-tight font-normal sm:text-[2.5rem]">
            {t("title")}
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-fg-2">
            {t("subhead")}
          </p>
        </div>

        <ol className="rounded-[1.375rem] bg-block px-6 py-1 sm:px-8 sm:py-2">
          {STEPS.map((key, index) => (
            <li
              key={key}
              className="grid gap-2 border-b border-hairline py-7 last:border-b-0 sm:grid-cols-[6rem_1fr] sm:gap-6"
            >
              <p
                className={`ui-meta ${index === STEPS.length - 1 ? "text-client" : "text-tech"}`}
              >
                {t("stepLabel", { number: index + 1 })}
              </p>
              <div>
                <h3 className="text-base font-medium">{t(`${key}Title`)}</h3>
                <p className="mt-2 max-w-xl text-[0.9375rem] leading-relaxed text-fg-2">
                  {t(`${key}Description`)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
