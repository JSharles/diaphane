import { useTranslations } from "next-intl";
import { BetaSignupForm } from "./beta-signup-form";
import { HeroFlow } from "./hero-flow";

export function Hero() {
  const tHero = useTranslations("Landing.hero");
  const tBeta = useTranslations("Landing.beta");

  // The promise centred on top, kept compact so the product's mechanism
  // below it shows in the first viewport on a laptop (Jean-Charles,
  // 2026-12-12).
  return (
    <section className="relative isolate mx-auto flex w-full max-w-6xl flex-col items-center gap-8 px-6 pt-6 pb-6 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500 sm:pt-8 sm:pb-8">
      {/* The promise, centred and given room; the mechanism below it. */}
      <div className="flex max-w-5xl flex-col items-center text-center">
        <p className="ui-meta mb-3 flex items-center gap-2 text-fg-2">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-pousse" />
          {tBeta("badge")}
        </p>
        {/* voice-display (DESIGN.md § 4): Spectral 300, the landing only. */}
        <h1 className="text-balance font-serif text-[clamp(2.75rem,5.6vw,4.75rem)] leading-[1.04] font-light tracking-[-0.01em]">
          {tHero("titleBefore")}
          <span>{tHero("titleHighlight")}</span>
          {tHero("titleAfter")}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-pretty text-fg-2">
          {tHero("subhead")}
        </p>
        {/* Launch: an inline beta signup instead of opening an account. */}
        <div className="mt-6 flex w-full justify-center">
          <BetaSignupForm id="beta" />
        </div>
        <p className="mt-3 text-sm leading-relaxed text-fg-3">
          {tHero("reassurance")}
        </p>
      </div>

      <HeroFlow />
    </section>
  );
}
