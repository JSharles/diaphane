import { useTranslations } from "next-intl";

// The proof block under the hero (after the MindFlow reference Jean-Charles
// chose, 2026-12-12): one near-black slab cut into the graphite page, the
// sources Diaphane reads in a quiet row, then paper cards with product
// facts. No client logos and no usage figures while the product is in beta:
// only what is true today. Colour is a touch: the dot in a card's corner.
const SOURCES = ["notion", "files", "images", "github", "jira", "linear"] as const;

type Fact = { key: string; dot: string };
const FACTS: Fact[] = [
  { key: "sources", dot: "bg-eau" },
  { key: "approval", dot: "bg-foreground" },
  { key: "readings", dot: "bg-pousse" },
];

function FactText({ fact }: { fact: string }) {
  const t = useTranslations("Landing.proof");
  return (
    <div>
      <p className="text-[1.875rem] leading-none font-medium tracking-[-0.02em]">
        {t(`${fact}.value`)}
      </p>
      <p className="mt-3 max-w-[22ch] text-[0.9375rem] leading-snug text-fg-2">
        {t(`${fact}.text`)}
      </p>
    </div>
  );
}

export function ProofSlab() {
  const t = useTranslations("Landing.proof");
  const tInputs = useTranslations("Landing.hero.flow");

  return (
    <section className="mx-auto w-full max-w-6xl px-6 pt-10 pb-6">
      <div className="flex flex-col gap-8 rounded-[1.375rem] bg-block p-5 sm:gap-10 sm:p-9">
        <ul
          aria-label={t("sourcesLabel")}
          className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-lg font-medium tracking-[-0.01em] text-fg-3"
        >
          {SOURCES.map((key) => (
            <li key={key}>{tInputs(`inputs.${key}`)}</li>
          ))}
        </ul>
        {/* The cards are paper: the Lait material, ink on a light sheet. */}
        <div
          data-theme="lait"
          className="grid gap-3 text-foreground sm:grid-cols-2 lg:grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,1.6fr)]"
        >
          {FACTS.map(({ key, dot }) => (
            <div
              key={key}
              className="relative flex min-h-40 flex-col justify-end rounded-lg bg-background p-5"
            >
              <span
                aria-hidden="true"
                className={`absolute top-4 right-4 size-2 rounded-full ${dot}`}
              />
              <FactText fact={key} />
            </div>
          ))}
          <div className="relative flex min-h-40 items-end rounded-lg bg-background p-5 sm:col-span-2 lg:col-span-1">
            <span
              aria-hidden="true"
              className="absolute top-4 right-4 size-2 rounded-full bg-foreground"
            />
            <div className="flex-1 pr-4">
              <FactText fact="languages" />
            </div>
            <div className="flex-1 self-stretch border-l border-hairline-strong pl-5">
              <div className="flex h-full items-end">
                <FactText fact="jargon" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
