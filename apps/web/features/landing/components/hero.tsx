import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/shared/components/ui/button";
import { HeroFlow } from "./hero-flow";

export function Hero() {
  const tHero = useTranslations("Landing.hero");

  // The promise centred on top, then the product's mechanism drawn as a
  // small system across the full width; the diagram may run past the first
  // viewport rather than squeeze the promise.
  return (
    <section className="relative isolate mx-auto flex w-full max-w-6xl flex-col items-center gap-14 px-6 pt-14 pb-6 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500 sm:pt-16 sm:pb-8">
      {/* The promise, centred and given room; the mechanism below it. */}
      <div className="flex max-w-4xl flex-col items-center text-center">
        {/* voice-display (DESIGN.md § 4): Spectral 300, the landing only. */}
        <h1 className="text-balance font-serif text-[clamp(2.4rem,5vw,4rem)] leading-[1.04] font-light tracking-[-0.01em]">
          {tHero("titleBefore")}
          <span>{tHero("titleHighlight")}</span>
          {tHero("titleAfter")}
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-fg-2">
          {tHero("subhead")}
        </p>
        <Button asChild size="lg" typography="marketing" className="mt-8">
          <Link href="/signup">{tHero("primaryCta")}</Link>
        </Button>
        <p className="mt-4 text-[0.9375rem] leading-relaxed text-fg-3">
          {tHero("reassurance")}
        </p>
      </div>

      <HeroFlow />
    </section>
  );
}
