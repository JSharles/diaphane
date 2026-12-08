import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/shared/components/ui/button";
import { HeroFlow } from "./hero-flow";

export function Hero() {
  const tHero = useTranslations("Landing.hero");

  // The hero owns the first viewport: the promise on top, then the product
  // doing it, the plain-language loop drawn as a small system across the
  // full width, so every stage has room to be read.
  return (
    <section className="relative isolate mx-auto flex min-h-[calc(100svh-6.5rem)] w-full max-w-6xl flex-col justify-center gap-10 px-6 py-12 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500 sm:py-14">
      <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-16">
        {/* voice-display (DESIGN.md § 4): Spectral 300, the landing only. */}
        <h1 className="max-w-3xl text-balance font-serif text-[clamp(2.4rem,4.5vw,3.625rem)] leading-[1.04] font-light tracking-[-0.01em]">
          {tHero("titleBefore")}
          <span>{tHero("titleHighlight")}</span>
          {tHero("titleAfter")}
        </h1>
        <div className="flex flex-col items-start">
          <p className="text-lg leading-relaxed text-pretty text-fg-2">
            {tHero("subhead")}
          </p>
          <Button asChild size="lg" typography="marketing" className="mt-6">
            <Link href="/signup">{tHero("primaryCta")}</Link>
          </Button>
          <p className="mt-4 text-[0.9375rem] leading-relaxed text-fg-3">
            {tHero("reassurance")}
          </p>
        </div>
      </div>

      <HeroFlow />
    </section>
  );
}
