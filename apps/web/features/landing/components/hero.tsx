import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/shared/components/ui/button";
import { HeroTranslation } from "./hero-translation";

export function Hero() {
  const tHero = useTranslations("Landing.hero");

  // The hero owns the first viewport: its height is the screen minus the
  // floating bar. On large screens it is a split, the promise on the left and
  // the product doing it on the right, both centred on one line so neither
  // side leaves an empty corner. Smaller screens stack them in reading order.
  return (
    <section className="relative isolate mx-auto grid min-h-[calc(100svh-6.5rem)] w-full max-w-6xl items-center gap-16 px-6 py-16 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500 sm:py-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-12">
      <div className="flex flex-col items-start">
        {/* voice-display (DESIGN.md § 4): Spectral 300, the landing only. */}
        <h1 className="max-w-2xl text-balance font-serif text-[clamp(2.4rem,4.5vw,3.625rem)] leading-[1.04] font-light tracking-[-0.01em]">
          {tHero("titleBefore")}
          <span>{tHero("titleHighlight")}</span>
          {tHero("titleAfter")}
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-pretty text-fg-2">
          {tHero("subhead")}
        </p>

        <Button asChild size="lg" typography="marketing" className="mt-8">
          <Link href="/signup">{tHero("primaryCta")}</Link>
        </Button>

        <p className="mt-5 max-w-md text-[0.9375rem] leading-relaxed text-fg-3">
          {tHero("reassurance")}
        </p>
      </div>

      <HeroTranslation />
    </section>
  );
}
