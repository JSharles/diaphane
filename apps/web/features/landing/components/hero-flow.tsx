"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Check, FileText, SquareKanban } from "lucide-react";

// The hero's one moment: the plain-language loop as a small system diagram.
// A source (a board ticket, then a passage of a scoping brief) travels left to
// right through the stages Diaphane really runs (sort, structure, simplify),
// stops at the developer's review, and lands in the client's view. The packet
// itself changes at every stage: mono while it is the machine's, serif once it
// is the client's. Shadow to light reads left to right, the way the page does.
//
// Motion explains here, so it stays, within the rules of DESIGN.md: one easing
// curve, opacity and transform only, nothing that loops without meaning. With
// reduced motion the diagram is shown complete and still.

const ITEMS = ["ticket", "doc"] as const;
type Item = (typeof ITEMS)[number];

// Steps: 0 source, 1 sort, 2 structure, 3 simplify, 4 review, 5 client.
const STEP_COUNT = 6;
const STEP_MS = 1100;
const HOLD_MS = 3200;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

export function HeroFlow() {
  const t = useTranslations("Landing.hero.flow");
  const reduced = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [itemIndex, setItemIndex] = useState(0);
  const [step, setStep] = useState(STEP_COUNT - 1);

  // Only run while the diagram is on screen.
  useEffect(() => {
    const node = rootRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // The loop: start each item at its source, advance one stage at a time,
  // hold on the client's view, then move to the next source.
  useEffect(() => {
    if (reduced || !visible) return;
    const last = step >= STEP_COUNT - 1;
    const timer = window.setTimeout(
      () => {
        if (last) {
          setItemIndex((i) => (i + 1) % ITEMS.length);
          setStep(0);
        } else {
          setStep((s) => s + 1);
        }
      },
      last ? HOLD_MS : STEP_MS,
    );
    return () => window.clearTimeout(timer);
  }, [step, reduced, visible]);

  const shown = reduced ? STEP_COUNT - 1 : step;
  const item: Item = ITEMS[itemIndex];
  const k = (key: string) => t(`${item}.${key}`);

  return (
    <figure
      ref={rootRef}
      aria-label={t("label")}
      data-step={shown}
      data-item={item}
      className="w-full"
    >
      <figcaption className="ui-eyebrow mb-5">{t("label")}</figcaption>

      <ol className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.05fr)_1.75rem_minmax(0,1fr)_1.75rem_minmax(0,1fr)_1.75rem_minmax(0,1fr)_1.75rem_auto_1.75rem_minmax(0,1.45fr)] lg:items-stretch lg:gap-0">
        <Stage index={0} shown={shown} label={t("stages.source")}>
          <Packet key={`${item}-0`}>
            <p className="ui-meta flex items-center gap-1.5 text-fg-3">
              {item === "ticket" ? (
                <SquareKanban className="size-3.5" aria-hidden="true" />
              ) : (
                <FileText className="size-3.5" aria-hidden="true" />
              )}
              {k("kind")}
            </p>
            <p className="mt-2 font-mono text-xs leading-relaxed text-machine">
              {k("source")}
            </p>
          </Packet>
        </Stage>

        <Connector reached={shown >= 1} desktopOnly />

        <Stage index={1} shown={shown} desktopOnly label={t("stages.classify")}>
          <Packet key={`${item}-1`}>
            <p className="line-clamp-2 font-mono text-xs leading-relaxed text-machine/70">
              {k("source")}
            </p>
            <span className="ui-badge mt-3 inline-block rounded-sm bg-action px-2 py-1 text-on-action">
              {k("rubrique")}
            </span>
          </Packet>
        </Stage>

        <Connector reached={shown >= 2} desktopOnly />

        <Stage index={2} shown={shown} desktopOnly label={t("stages.structure")}>
          <Packet key={`${item}-2`}>
            <dl className="flex flex-col gap-2 font-mono text-xs leading-snug">
              {(["why", "impact", "state"] as const).map((field) => (
                <div key={field}>
                  <dt className="text-fg-3">{field}</dt>
                  <dd className="text-machine">{k(field)}</dd>
                </div>
              ))}
            </dl>
          </Packet>
        </Stage>

        <Connector reached={shown >= 3} desktopOnly />

        <Stage index={3} shown={shown} desktopOnly label={t("stages.simplify")}>
          <Packet key={`${item}-3`}>
            <p className="font-serif text-base leading-snug text-foreground">
              {k("title")}
            </p>
            <p className="mt-2 font-serif text-sm leading-relaxed text-fg-2">
              {k("lede")}
            </p>
          </Packet>
        </Stage>

        <Connector reached={shown >= 4} />

        <ReviewGate reached={shown >= 4} label={t("stages.review")} approved={t("approved")} />

        <Connector reached={shown >= 5} />

        <Stage index={5} shown={shown} label={t("stages.client")} paper>
          <Packet key={`${item}-5`}>
            <p className="ui-meta text-fg-3">{k("rubrique")}</p>
            <p className="mt-2 text-balance font-serif text-lg leading-snug">
              {k("title")}
            </p>
            <dl className="mt-3 flex flex-col gap-2">
              {(
                [
                  ["fieldWhy", "clientWhy"],
                  ["fieldState", "clientState"],
                ] as const
              ).map(([label, value]) => (
                <div key={label}>
                  <dt className="ui-meta text-fg-3">{t(label)}</dt>
                  <dd className="font-serif text-sm leading-relaxed text-fg-2">
                    {k(value)}
                  </dd>
                </div>
              ))}
            </dl>
          </Packet>
        </Stage>
      </ol>
    </figure>
  );
}

function Stage({
  index,
  shown,
  label,
  paper,
  desktopOnly,
  children,
}: {
  index: number;
  shown: number;
  label: string;
  paper?: boolean;
  desktopOnly?: boolean;
  children: ReactNode;
}) {
  const reached = shown >= index;
  const active = shown === index;
  return (
    <li
      data-reached={reached}
      className={`min-w-0 flex-col ${desktopOnly ? "hidden lg:flex" : "flex"}`}
    >
      <p
        className={`ui-meta mb-2 transition-colors duration-fast ease-out-quiet ${
          active ? "text-machine" : "text-fg-3"
        }`}
      >
        <span className="tabular-nums">{String(index + 1).padStart(2, "0")}</span>{" "}
        {label}
      </p>
      <div
        {...(paper && reached ? { "data-theme": "lait" } : {})}
        className={`relative overflow-hidden rounded-lg border p-3 transition-[opacity,background-color,border-color] duration-enter ease-out-quiet lg:h-[16rem] ${
          paper
            ? reached
              ? "border-transparent bg-background text-foreground"
              : "border-dashed border-hairline-strong bg-transparent"
            : `border-hairline bg-surface-1 ${reached ? "opacity-100" : "opacity-30"}`
        }`}
      >
        {reached ? children : paper ? null : <Placeholder />}
      </div>
    </li>
  );
}

// Content fades and rises into place each time the packet reaches a stage.
function Packet({ children }: { children: ReactNode }) {
  return (
    <div className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-500">
      {children}
    </div>
  );
}

function Placeholder() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-2">
      <span className="h-2 w-3/4 rounded-sm bg-surface-2" />
      <span className="h-2 w-1/2 rounded-sm bg-surface-2" />
    </div>
  );
}

// The dotted connector between two stages. When the packet passes, a dot runs
// along it; on small screens the chain is vertical and so is the connector.
function Connector({
  reached,
  desktopOnly,
}: {
  reached: boolean;
  desktopOnly?: boolean;
}) {
  // On large screens the line sits at the middle of the cards: label row
  // (1.5rem) plus half of a 16rem card.
  return (
    <li
      aria-hidden="true"
      className={`relative mx-auto h-6 w-px lg:mx-0 lg:h-auto lg:w-full ${
        desktopOnly ? "hidden lg:block" : "block"
      }`}
    >
      <span className="absolute inset-y-0 left-0 border-l border-dashed border-hairline-strong lg:inset-x-0 lg:top-[9.5rem] lg:bottom-auto lg:border-t lg:border-l-0" />
      {reached && (
        <span className="absolute bottom-0 left-0 size-1.5 -translate-x-1/2 rounded-full bg-[rgb(255_226_196)] motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-4 motion-safe:duration-500 lg:top-[9.5rem] lg:right-0 lg:bottom-auto lg:left-auto lg:translate-x-1/2 lg:-translate-y-1/2 lg:motion-safe:slide-in-from-top-0 lg:motion-safe:slide-in-from-left-6" />
      )}
    </li>
  );
}

function ReviewGate({
  reached,
  label,
  approved,
}: {
  reached: boolean;
  label: string;
  approved: string;
}) {
  // The circle sits on the line; its words hang under it, so the chain stays
  // straight.
  return (
    <li
      data-reached={reached}
      className="flex justify-center py-2 lg:h-[17.5rem] lg:min-w-[7rem] lg:items-center lg:self-start lg:pt-6 lg:pb-0"
    >
      <div className="relative flex flex-col items-center gap-2 lg:block">
        <span
          className={`flex size-10 items-center justify-center rounded-full border transition-colors duration-fast ease-out-quiet ${
            reached
              ? "border-success bg-success-bg text-success"
              : "border-hairline-strong text-fg-3"
          }`}
        >
          {reached && (
            <Check
              className="size-4 motion-safe:animate-in motion-safe:zoom-in-50 motion-safe:fade-in motion-safe:duration-300"
              aria-hidden="true"
            />
          )}
        </span>
        <div className="flex flex-col items-center gap-1 lg:absolute lg:top-full lg:left-1/2 lg:mt-2 lg:-translate-x-1/2">
          <span className="ui-meta whitespace-nowrap text-fg-3">
            <span className="tabular-nums">05</span> {label}
          </span>
          <span
            className={`ui-meta text-success transition-opacity duration-fast ${
              reached ? "opacity-100" : "opacity-0"
            }`}
          >
            {approved}
          </span>
        </div>
      </div>
    </li>
  );
}
