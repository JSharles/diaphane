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

  // A Cobalt band from edge to edge and the full first screen, like the
  // brand banner, running up under the floating nav (Jean-Charles, 2026-12-14): the promise on the
  // left in Lait, the band motif and a large Brume d on the right, cut by
  // the edge. The motif never sits behind the text.
  return (
    <section
      data-theme="cobalt"
      className="relative isolate -mt-20 flex min-h-svh w-full flex-col justify-center overflow-hidden bg-background text-foreground"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 hidden w-[40%] lg:block">
        <svg
          viewBox="0 0 800 440"
          preserveAspectRatio="xMinYMid slice"
          className="absolute inset-0 size-full"
        >
          <path d={BANDS} fill="var(--brand-cobalt-2)" opacity={0.45} />
        </svg>
        <DiaphaneMark
          top="var(--brand-brume)"
          bottom="var(--brand-brume)"
          title=""
          className="absolute top-1/2 right-[8%] h-auto w-[78%] -translate-y-1/2"
        />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-6 pt-36 pb-20 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500 sm:px-10 sm:pt-40 sm:pb-24">
        <div className="flex flex-col items-start lg:max-w-[58%]">
          <p className="mb-4 flex items-center gap-2 font-sans text-[0.8125rem] leading-snug text-fg-2">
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
          <p className="mt-3 font-sans text-[0.8125rem] leading-snug text-fg-3">{tHero("reassurance")}</p>
        </div>
      </div>
    </section>
  );
}
