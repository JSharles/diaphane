import { useTranslations } from "next-intl";
import { BetaSignupForm } from "./beta-signup-form";

export function ClosingBand() {
  const t = useTranslations("Landing.closing");
  const tBeta = useTranslations("Landing.beta");

  // The page closes on a Cobalt band from edge to edge, answering the hero.
  return (
    <section data-theme="cobalt" className="w-full bg-background px-6 py-20 text-center text-foreground sm:py-28">
      <div className="mx-auto flex max-w-6xl flex-col items-center">
        {/* The same badge line as the hero: the page opens and closes on it. */}
        <p className="mb-6 flex items-center gap-2 font-sans text-[0.8125rem] leading-snug text-fg-2">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-client" />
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
