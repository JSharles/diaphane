import { useTranslations } from "next-intl";
import { BetaSignupForm } from "./beta-signup-form";

export function ClosingBand() {
  const t = useTranslations("Landing.closing");
  const tBeta = useTranslations("Landing.beta");

  // The page closes in a near-black block cut into the graphite, like the
  // proof block under the hero: the two frame the page.
  return (
    <section className="px-6 py-16 text-center sm:py-20">
      <div className="mx-auto flex max-w-6xl flex-col items-center rounded-[1.375rem] bg-block px-6 py-16 sm:py-20">
        {/* The same badge line as the hero: the page opens and closes on it. */}
        <p className="ui-meta mb-6 flex items-center gap-2 text-fg-2">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-pousse" />
          {tBeta("badge")}
        </p>
        <h2 className="max-w-2xl text-balance font-serif text-3xl leading-tight font-normal sm:text-[2.5rem]">
          {t("title")}
        </h2>
        <p className="mt-5 max-w-xl leading-relaxed text-fg-2">
          {t("subhead")}
        </p>
        <div className="mt-8 flex w-full justify-center">
          <BetaSignupForm />
        </div>
      </div>
    </section>
  );
}
