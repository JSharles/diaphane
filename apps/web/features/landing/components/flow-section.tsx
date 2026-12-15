import { HeroFlow } from "./hero-flow";

// The product's mechanism, just under the Cobalt hero: seen after the first
// scroll (Jean-Charles, 2026-12-14). It shows the developer's workspace, so
// it keeps the Graphite theme inside the Lait page.
export function FlowSection() {
  return (
    <section className="w-full px-4 pt-6 sm:px-6">
      <div data-theme="graphite" className="paper-ground mx-auto max-w-6xl rounded-[1.375rem] px-6 py-10 text-foreground sm:px-10 sm:py-14">
        <HeroFlow />
      </div>
    </section>
  );
}
