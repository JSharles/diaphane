import { useTranslations } from "next-intl";
import { DiaphaneMark } from "@/shared/components/diaphane-mark";
import { bandsPath } from "@/shared/lib/bands";
import { BetaSignupForm } from "./beta-signup-form";

// The decorative ground on Cobalt (brand kit § 8): Cobalt 2 bands, unit 10,
// column 100. Computed once, it never changes.
const BANDS = bandsPath(800, 440, 10, 100);

export function Hero() {
  const tHero = useTranslations("Landing.hero");
  const tBeta = useTranslations("Landing.beta");

  // A Cobalt block, like the brand banner (Jean-Charles, 2026-12-14): the
  // promise on the left in Lait, the band motif and a large Brume d on the
  // right, cut by the edge. The motif never sits behind the text.
  return (
    <section className="relative isolate w-full px-4 pt-4 sm:px-6 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500">
      <div
        data-theme="cobalt"
        className="relative mx-auto max-w-6xl overflow-hidden rounded-[1.375rem] bg-background px-6 py-14 text-foreground sm:px-12 sm:py-20"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 hidden w-[40%] lg:block">
          <svg
            viewBox="0 0 800 440"
            preserveAspectRatio="xMinYMid slice"
            className="absolute inset-0 size-full"
          >
            <path d={BANDS} fill="var(--brand-cobalt-2)" />
          </svg>
          <DiaphaneMark
            top="var(--brand-brume)"
            bottom="var(--brand-brume)"
            title=""
            className="absolute top-1/2 -right-[18%] h-[108%] w-auto -translate-y-1/2"
          />
        </div>

        <div className="relative flex flex-col items-start lg:max-w-[60%]">
          <p className="ui-meta mb-4 flex items-center gap-2 text-fg-2">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-client" />
            {tBeta("badge")}
          </p>
          {/* voice-display (DESIGN.md § 4): Spectral 300, the landing only. */}
          <h1 className="text-balance font-serif text-[clamp(2.5rem,4.6vw,4.25rem)] leading-[1.04] font-light tracking-[-0.01em]">
            {tHero("titleBefore")}
            <span>{tHero("titleHighlight")}</span>
            {tHero("titleAfter")}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-pretty text-fg-2">
            {tHero("subhead")}
          </p>
          {/* Launch: an inline beta signup instead of opening an account. */}
          <div className="mt-8 flex w-full">
            <BetaSignupForm id="beta" align="start" />
          </div>
          <p className="ui-meta mt-3 text-fg-3">{tHero("reassurance")}</p>
        </div>
      </div>
    </section>
  );
}
