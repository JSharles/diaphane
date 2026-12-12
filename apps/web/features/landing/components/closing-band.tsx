import { useTranslations } from "next-intl";
import { BetaSignupForm } from "./beta-signup-form";

export function ClosingBand() {
  const t = useTranslations("Landing.closing");

  // The page closes in a near-black block cut into the graphite, like the
  // proof block under the hero: the two frame the page.
  return (
    <section className="px-6 py-16 text-center sm:py-20">
      <div className="mx-auto flex max-w-6xl flex-col items-center rounded-[1.375rem] bg-block px-6 py-16 sm:py-20">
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
