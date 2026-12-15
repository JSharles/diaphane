import { useTranslations } from "next-intl";
import { ChevronDown } from "lucide-react";

const GROUPS = [
  { labelKey: "groupHowItWorks", questionNumbers: [1, 8, 2, 3, 4] },
  { labelKey: "groupTrustPricing", questionNumbers: [5, 6, 7] },
] as const;

export function FaqSection() {
  const t = useTranslations("Landing.faq");

  return (
    <section id="faq" className="mx-auto max-w-6xl scroll-mt-24 px-6">
      <div className="grid gap-10 border-t border-hairline py-16 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16">
        <h2 className="text-balance lg:sticky lg:top-28 lg:self-start font-serif text-3xl leading-tight font-normal sm:text-[2.5rem]">
          {t("title")}
        </h2>
        <div className="flex flex-col gap-10">
          {GROUPS.map((group) => (
            <div key={group.labelKey} className="flex flex-col gap-2">
              <h3 className="text-[0.9375rem] font-medium text-tech">
                {t(group.labelKey)}
              </h3>
              <div className="flex flex-col divide-y divide-hairline">
                {group.questionNumbers.map((num) => {
                  const questionKey = `q${num}` as "q1";
                  const answerKey = `a${num}` as "a1";

                  return (
                    <details key={questionKey} className="group py-5">
                      <summary className="group/summary flex cursor-pointer list-none items-center justify-between gap-4 rounded-sm text-base font-medium transition-colors marker:content-none group-open:text-tech focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                        {t(questionKey)}
                        <ChevronDown className="size-5 shrink-0 text-fg-3 transition-[color,transform] duration-fast group-open:rotate-180 group-open:text-tech group-hover/summary:text-tech" />
                      </summary>
                      <p className="pt-3 text-[0.9375rem] leading-relaxed text-fg-2">
                        {t(answerKey)}
                      </p>
                    </details>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
