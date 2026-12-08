"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import {
  Check,
  FileText,
  Image as ImageIcon,
  NotebookText,
  SquareKanban,
} from "lucide-react";

// The hero's one moment: how the data really travels (docs/PRODUCT.md, « La
// base documentaire », « Les rubriques », « La tâche en cours »).
//
// Documents: sources are stored as they are, nothing extracted; one AI pass
// writes the reference document from all of them; the developer's rubrique
// sets the level (length, technical familiarity, tone); a second pass writes
// it from the reference document only; the developer approves; a last pass
// adapts it to the client, who reads it on paper. The loop alternates the
// technical familiarity, so the client's text visibly follows the setting.
//
// Tickets take a shorter path, drawn as a thin second lane: board, one AI
// pass, the current task, with no review.
//
// Motion explains here, within DESIGN.md: one easing curve, opacity,
// transform and colour only. With reduced motion the diagram is complete
// and still.

const LEVELS = ["low", "high"] as const;
type Level = (typeof LEVELS)[number];

// Steps: 0 sources, 1 reference, 2 rubrique, 3 approve, 4 client.
const STEP_COUNT = 5;
const STEP_MS = 1200;
const HOLD_MS = 3400;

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
  const rootRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(true);
  const [levelIndex, setLevelIndex] = useState(0);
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

  // The loop: one stage at a time, a hold on the client's view, then the
  // other level of technical familiarity from the sources again.
  useEffect(() => {
    if (reduced || !visible) return;
    const last = step >= STEP_COUNT - 1;
    const timer = window.setTimeout(
      () => {
        if (last) {
          setLevelIndex((i) => (i + 1) % LEVELS.length);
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
  const level: Level = LEVELS[levelIndex];

  return (
    <figure
      ref={rootRef}
      aria-label={t("label")}
      data-step={shown}
      data-level={level}
      className="w-full"
    >
      <figcaption className="ui-eyebrow mb-5">{t("label")}</figcaption>

      <p className="mb-3 text-sm font-medium text-fg-2">{t("docsLane")}</p>
      <ol className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,0.9fr)_1.75rem_minmax(0,1.15fr)_1.75rem_minmax(0,1.1fr)_1.75rem_auto_1.75rem_minmax(0,1.35fr)] lg:gap-0">
        <Stage n={1} index={0} shown={shown} label={t("stages.sources")}>
          <ul className="flex flex-col gap-2">
            {(
              [
                ["docx", FileText],
                ["notion", NotebookText],
                ["image", ImageIcon],
              ] as const
            ).map(([key, Icon]) => (
              <li
                key={key}
                className="flex items-center gap-2 rounded-md border border-hairline px-2 py-1.5 font-mono text-xs text-machine"
              >
                <Icon className="size-3.5 shrink-0 text-fg-3" aria-hidden="true" />
                <span className="truncate">{t(`sourceFiles.${key}`)}</span>
              </li>
            ))}
          </ul>
          <p className="ui-meta mt-3 text-fg-3">{t("storedAsIs")}</p>
        </Stage>

        <Connector reached={shown >= 1} desktopOnly />

        <Stage
          n={2}
          index={1}
          shown={shown}
          label={t("stages.reference")}
          ai={t("ai")}
          desktopOnly
        >
          <p className="text-sm font-medium text-foreground">
            {t("reference.part")}
          </p>
          <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-fg-2">
            {t("reference.text")}
          </p>
          <p className="ui-meta mt-3 border-l border-[rgb(255_226_196)]/50 pl-2 text-fg-3">
            {t("reference.open")}
          </p>
        </Stage>

        <Connector reached={shown >= 2} desktopOnly />

        <Stage n={3} index={2} shown={shown} label={t("stages.rubrique")} desktopOnly>
          <p className="text-sm font-medium text-foreground">
            {t("rubrique.name")}
          </p>
          <dl className="mt-3 flex flex-col gap-3 text-[0.8125rem]">
            <Setting label={t("rubrique.length")} value={t("rubrique.lengthValue")} />
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <dt className="text-fg-3">{t("rubrique.familiarity")}</dt>
                <dd
                  key={level}
                  className="text-foreground motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300"
                >
                  {t(`rubrique.${level}`)}
                </dd>
              </div>
              {/* The setting as a slider: the knob's track is a full-width
                  layer moved with a transform, never with left. */}
              <div aria-hidden="true" className="relative mt-2 h-1 rounded-full bg-surface-3">
                <span
                  data-slot="familiarity-knob"
                  className={`absolute inset-y-0 left-0 w-full transition-transform duration-500 ease-out-quiet ${
                    level === "low"
                      ? "translate-x-[15%]"
                      : "translate-x-[calc(85%-0.75rem)]"
                  }`}
                >
                  <span className="absolute top-1/2 left-0 size-3 -translate-y-1/2 rounded-full bg-foreground" />
                </span>
              </div>
            </div>
            <Setting label={t("rubrique.tone")} value={t("rubrique.toneValue")} />
          </dl>
        </Stage>

        <Connector reached={shown >= 3} desktopOnly />

        <Gate reached={shown >= 3} label={t("stages.approve")} approved={t("approved")} />

        <Connector reached={shown >= 4} />

        <Stage n={5} index={4} shown={shown} label={t("stages.client")} ai={t("ai")} paper>
          <p className="ui-meta text-fg-3">{t("rubrique.name")}</p>
          <p className="mt-2 text-balance font-serif text-lg leading-snug">
            {t(`client.${level}.title`)}
          </p>
          <p className="mt-2 font-serif text-sm leading-relaxed text-fg-2">
            {t(`client.${level}.text`)}
          </p>
        </Stage>
      </ol>

      {/* Tickets: a shorter path, with no review. */}
      <div className="mt-8 hidden lg:block">
        <p className="mb-3 flex items-baseline gap-3 text-sm">
          <span className="font-medium text-fg-2">{t("ticketsLane")}</span>
          <span className="text-fg-3">{t("ticket.note")}</span>
        </p>
        <ol className="grid grid-cols-[minmax(0,2.15fr)_1.75rem_auto_1.75rem_minmax(0,1.35fr)] items-center">
          <li className="rounded-lg border border-hairline bg-surface-1 px-3 py-2.5">
            <p className="ui-meta flex items-center gap-1.5 text-fg-3">
              <SquareKanban className="size-3.5" aria-hidden="true" />
              {t("stages.board")}
            </p>
            <p className="mt-1 truncate font-mono text-xs text-machine">
              {t("ticket.source")}
            </p>
          </li>
          <InlineConnector reached={shown >= 1} />
          <li className="flex justify-center">
            <AiChip label={t("ai")} lit={shown >= 1} />
          </li>
          <InlineConnector reached={shown >= 2} />
          <li
            {...(shown >= 2 ? { "data-theme": "lait" } : {})}
            data-reached={shown >= 2}
            className={`rounded-lg border px-3 py-2.5 transition-[background-color,border-color] duration-enter ease-out-quiet ${
              shown >= 2
                ? "border-transparent bg-background text-foreground"
                : "border-dashed border-hairline-strong"
            }`}
          >
            <p className="ui-meta text-fg-3">{t("stages.task")}</p>
            <p
              className={`mt-1 truncate font-serif text-[0.9375rem] transition-opacity duration-enter ${
                shown >= 2 ? "opacity-100" : "opacity-0"
              }`}
            >
              {t("ticket.title")}
            </p>
          </li>
        </ol>
      </div>
    </figure>
  );
}

function Setting({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <dt className="whitespace-nowrap text-fg-3">{label}</dt>
      <dd className="whitespace-nowrap text-foreground">{value}</dd>
    </div>
  );
}

function AiChip({ label, lit }: { label: string; lit: boolean }) {
  return (
    <span
      data-lit={lit}
      className={`ui-badge rounded-sm border px-1.5 py-0.5 transition-colors duration-fast ease-out-quiet ${
        lit
          ? "border-[rgb(255_226_196)]/40 text-[rgb(255_226_196)]"
          : "border-hairline-strong text-fg-3"
      }`}
    >
      {label}
    </span>
  );
}

function Stage({
  n,
  index,
  shown,
  label,
  ai,
  paper,
  desktopOnly,
  children,
}: {
  n: number;
  index: number;
  shown: number;
  label: string;
  ai?: string;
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
        className={`ui-meta mb-2 flex h-5 items-center gap-2 transition-colors duration-fast ease-out-quiet ${
          active ? "text-machine" : "text-fg-3"
        }`}
      >
        <span>
          <span className="tabular-nums">{String(n).padStart(2, "0")}</span>{" "}
          {label}
        </span>
        {ai && <AiChip label={ai} lit={reached} />}
      </p>
      <div
        {...(paper && reached ? { "data-theme": "lait" } : {})}
        className={`relative overflow-hidden rounded-lg border p-3 transition-[opacity,background-color,border-color] duration-enter ease-out-quiet lg:h-[15rem] ${
          paper
            ? reached
              ? "border-transparent bg-background text-foreground"
              : "border-dashed border-hairline-strong bg-transparent"
            : `border-hairline bg-surface-1 ${reached ? "opacity-100" : "opacity-30"}`
        }`}
      >
        {reached ? (
          <div className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-500">
            {children}
          </div>
        ) : paper ? null : (
          <Placeholder />
        )}
      </div>
    </li>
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

// The dotted connector between two stages. On large screens the line sits at
// the middle of the cards: label row (1.25rem + 0.5rem) plus half of a 15rem
// card. On small screens the chain is vertical.
function Connector({
  reached,
  desktopOnly,
}: {
  reached: boolean;
  desktopOnly?: boolean;
}) {
  return (
    <li
      aria-hidden="true"
      className={`relative mx-auto h-6 w-px lg:mx-0 lg:h-auto lg:w-full ${
        desktopOnly ? "hidden lg:block" : "block"
      }`}
    >
      <span className="absolute inset-y-0 left-0 border-l border-dashed border-hairline-strong lg:inset-x-0 lg:top-[9.25rem] lg:bottom-auto lg:border-t lg:border-l-0" />
      {reached && (
        <Dot className="bottom-0 left-0 -translate-x-1/2 lg:top-[9.25rem] lg:right-0 lg:bottom-auto lg:left-auto lg:translate-x-1/2 lg:-translate-y-1/2" />
      )}
    </li>
  );
}

function InlineConnector({ reached }: { reached: boolean }) {
  return (
    <li aria-hidden="true" className="relative h-px">
      <span className="absolute inset-x-0 top-0 border-t border-dashed border-hairline-strong" />
      {reached && <Dot className="top-0 right-0 translate-x-1/2 -translate-y-1/2" />}
    </li>
  );
}

// The light that travels: it slides in along the connector it reached.
function Dot({ className }: { className: string }) {
  return (
    <span
      className={`absolute size-1.5 rounded-full bg-[rgb(255_226_196)] motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-4 motion-safe:duration-500 lg:motion-safe:slide-in-from-top-0 lg:motion-safe:slide-in-from-left-6 ${className}`}
    />
  );
}

function Gate({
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
      className="flex justify-center py-2 lg:h-[16.75rem] lg:min-w-[7rem] lg:items-center lg:self-start lg:pt-7 lg:pb-0"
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
            <span className="tabular-nums">04</span> {label}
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
