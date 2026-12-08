"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useTranslations } from "next-intl";
import {
  Check,
  ChevronDown,
  ChevronRight,
  FileText,
  Image as ImageIcon,
  MousePointer2,
  NotebookText,
  SquareKanban,
  Upload,
} from "lucide-react";

// The hero's one moment, drawn like a small architecture diagram: two
// inputs, one loop, two outputs.
//
// Inputs: the documentary sources (Notion, uploaded files, pictures,
// stored as they are) and the task manager (GitHub, Jira, Linear…).
// Inside Diaphane, an AI pass reads each one in context (the reference
// document, the ticket), then the developer's rubrique sets the level (a
// cursor drags the technical familiarity) and the developer approves.
// Outputs, on paper: the client's documentation by rubrique, and the
// current task. The loop alternates the familiarity, so both outputs
// visibly follow the setting.
//
// Tasks going through the same approval is where the product is heading
// (Jean-Charles, 2026-12-08); docs/PRODUCT.md still publishes the current
// task without review.
//
// Motion explains here, within DESIGN.md: one easing curve, opacity,
// transform and colour only. With reduced motion the diagram is complete
// and still, without the cursor.

const LEVELS = ["low", "high"] as const;

// Where each part of the reference document came from: the dots take the
// colours of the source tiles.
type SourceKind = "notion" | "files" | "image";
const SOURCE_DOT: Record<SourceKind, string> = {
  notion: "bg-[#f1f1ef]",
  files: "bg-[#f5b25b]",
  image: "bg-[#b18cf2]",
};
const REFERENCE_PARTS: { key: string; from: SourceKind[] }[] = [
  { key: "context", from: ["notion", "files"] },
  { key: "features", from: ["notion", "files"] },
  { key: "screens", from: ["image", "notion"] },
  { key: "architecture", from: ["files"] },
  { key: "planning", from: ["notion"] },
];
type Level = (typeof LEVELS)[number];

// Steps: 0 sources, 1 reference, 2 cursor on the setting, 3 drag,
// 4 approve, 5 outputs.
const STEP_COUNT = 6;
const STEP_MS = 1100;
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
  const previous: Level = LEVELS[(levelIndex + 1) % LEVELS.length];
  // The knob shows the old level until the cursor drags it.
  const knobLevel: Level = shown >= 3 ? level : previous;
  const approved = shown >= 4;

  return (
    <figure
      ref={rootRef}
      aria-label={t("label")}
      data-step={shown}
      data-level={level}
      className="w-full"
    >
      <figcaption className="sr-only">{t("label")}</figcaption>

      {/* Two inputs, one loop, two outputs. On large screens the rows line
          up through a subgrid: documents on top, tasks below. */}
      <div className="grid grid-cols-1 gap-2 lg:grid-cols-[minmax(0,0.95fr)_2.25rem_minmax(0,1.05fr)_2.25rem_minmax(0,1fr)_2.25rem_minmax(0,1.15fr)] lg:grid-rows-[auto_auto] lg:gap-x-0 lg:gap-y-4">
        {/* Inputs. */}
        <Node
          label={t("stages.sources")}
          marker="bg-fg-3"
          reached
          className="lg:col-start-1 lg:row-start-1"
        >
          <Sources replay={levelIndex} />
        </Node>
        <Node
          label={t("stages.board")}
          marker="bg-[#8bd4a5]"
          reached
          className="lg:col-start-1 lg:row-start-2"
        >
          <Board replay={levelIndex} />
        </Node>

        <Arrow reached={shown >= 1} className="hidden lg:col-start-2 lg:row-start-1 lg:flex" />
        <Arrow reached={shown >= 1} className="hidden lg:col-start-2 lg:row-start-2 lg:flex" />

        {/* Diaphane: the same loop for documents and tasks. */}
        <div className="relative mt-4 rounded-xl border border-dashed border-machine/45 bg-machine-dim/15 px-4 pt-8 pb-5 lg:col-span-3 lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:grid lg:grid-cols-subgrid lg:grid-rows-subgrid lg:gap-y-4 lg:px-0 lg:pt-0 lg:pb-0">
          <p className="absolute -top-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full border border-machine/45 bg-background px-3 py-0.5 font-mono text-[0.6875rem] tracking-[0.08em] whitespace-nowrap text-machine uppercase">
            <span aria-hidden="true" className="size-2 bg-machine" />
            {t("group")}
          </p>

          {/* AI, documents: the reference document. */}
          <Node
            label={t("stages.reference")}
            marker="bg-machine"
            reached={shown >= 1}
            className="hidden lg:col-start-1 lg:row-start-1 lg:block lg:pt-7 lg:pl-4"
          >
            <Sheet>
              <WindowBar title={t("windows.reference")} />
              {/* The mechanism, not an example: every source merged into one
                  document, in named parts, each part showing where it came
                  from, and the open points set aside. */}
              <ul className="flex flex-col gap-1.5 px-3 py-2.5">
                {REFERENCE_PARTS.map(({ key, from }, i) => (
                  <li key={key}>
                    <Written shown={shown >= 1} delay={i * 110}>
                      <div className="flex items-center gap-2">
                        <span className="flex-1 truncate text-[0.8125rem] text-foreground">
                          {t(`reference.parts.${key}`)}
                        </span>
                        <span aria-hidden="true" className="flex gap-1">
                          {from.map((source) => (
                            <span key={source} className={`size-2 rounded-full ${SOURCE_DOT[source]}`} />
                          ))}
                        </span>
                      </div>
                      <Bar className={i % 2 ? "w-3/4" : "w-11/12"} />
                    </Written>
                  </li>
                ))}
                <li>
                  <Written shown={shown >= 1} delay={REFERENCE_PARTS.length * 110}>
                    <p className="ui-meta border-l border-[rgb(255_226_196)]/60 pl-2 text-fg-2">
                      {t("reference.open")}
                    </p>
                  </Written>
                </li>
              </ul>
            </Sheet>
          </Node>

          {/* AI, tasks: the ticket read with the project's context. */}
          <Node
            label={t("stages.ticket")}
            marker="bg-machine"
            reached={shown >= 1}
            className="hidden lg:col-start-1 lg:row-start-2 lg:block lg:pb-5 lg:pl-4"
          >
            <Sheet>
              <WindowBar title={t("windows.ticket")} />
              <div className="p-3">
                {/* The ticket, read against the reference document. */}
                <Written shown={shown >= 1} delay={300}>
                  <p className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="text-fg-3">{t("ticketRead.linked")}</span>
                    {(["architecture", "planning"] as const).map((part) => (
                      <span
                        key={part}
                        className="rounded-full border border-machine/40 px-2 py-px text-machine"
                      >
                        {t(`reference.parts.${part}`)}
                      </span>
                    ))}
                  </p>
                </Written>
                <Written shown={shown >= 1} delay={450}>
                  <dl className="mt-2 grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1 text-[0.8125rem]">
                    {(["why", "impact", "estimate"] as const).map((field, i) => (
                      <div key={field} className="contents">
                        <dt className="text-fg-3">{t(`ticketRead.${field}`)}</dt>
                        <dd>
                          <Bar className={["w-5/6", "w-2/3", "w-1/3"][i]} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </Written>
              </div>
            </Sheet>
          </Node>

          <Arrow reached={shown >= 2} className="hidden lg:col-start-2 lg:row-start-1 lg:mt-7 lg:flex" />
          <Arrow reached={shown >= 2} className="hidden lg:col-start-2 lg:row-start-2 lg:flex" />

          {/* The developer: one rubrique's settings, one approval, for both. */}
          <Node
            label={t("stages.rubrique")}
            marker="bg-[rgb(255_226_196)]"
            reached={shown >= 2}
            className="lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:flex lg:flex-col lg:pt-7 lg:pr-4 lg:pb-5"
          >
            <Rubrique
              knobLevel={knobLevel}
              step={shown}
              cursor={!reduced}
              approved={approved}
            />
          </Node>
        </div>

        <Arrow reached={shown >= 5} className="lg:col-start-6 lg:row-start-1" />
        <Arrow reached={shown >= 5} className="hidden lg:col-start-6 lg:row-start-2 lg:flex" />

        {/* Outputs, on paper: the client's documentation by rubrique, and
            the current task. */}
        <Node
          label={t("stages.client")}
          marker="bg-success"
          reached={shown >= 5}
          className="lg:col-start-7 lg:row-start-1"
        >
          <Paper reached={shown >= 5} placeholder="h-40">
            <p className="ui-meta text-fg-3">
              {t("rubrique.familiarity")} · {t(`rubrique.${level}`)}
            </p>
            <ul className="mt-2 flex flex-col gap-1.5">
              {(["changes", "progress", "next"] as const).map((rubrique, i) => (
                <li key={rubrique}>
                  <p className="font-serif text-[0.9375rem] leading-snug">
                    {t(`outputs.rubriques.${rubrique}`)}
                  </p>
                  {/* The text itself is the client's: drawn as lines, longer
                      when the reader is less familiar with the tech. */}
                  <Bar
                    paper
                    className={`transition-[width] duration-500 ease-out-quiet ${
                      level === "low" ? ["w-full", "w-11/12", "w-full"][i] : ["w-2/3", "w-1/2", "w-3/5"][i]
                    }`}
                  />
                  {level === "low" ? <Bar paper className="w-3/4" /> : null}
                </li>
              ))}
            </ul>
          </Paper>
        </Node>
        <Node
          label={t("stages.task")}
          marker="bg-success"
          reached={shown >= 5}
          className="lg:col-start-7 lg:row-start-2"
        >
          <Paper reached={shown >= 5} placeholder="h-20">
            <p className="ui-meta flex items-center gap-1.5 text-fg-3">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-[#f5b25b]" />
              {t("taskState")}
            </p>
            <p className="mt-1 text-balance font-serif text-[0.9375rem] leading-snug">
              {t(`task.${level}`)}
            </p>
          </Paper>
        </Node>
      </div>
    </figure>
  );
}

// Three kinds of source, each drawn as what it is: a Notion page tree,
// uploaded files, a picture. A bracket on the right gathers them into the
// one arrow towards Diaphane.
function Sources({ replay }: { replay: number }) {
  const t = useTranslations("Landing.hero.flow");
  // Each kind keeps its own colour, the one place the diagram leaves the
  // monochrome: these come from outside, from the developer's own tools.
  const tiles = [
    {
      key: "notion",
      icon: NotebookText,
      chip: "bg-[#f1f1ef] text-[#191919]",
      body: (
        <div className="mt-2 flex flex-col gap-1 text-xs">
          <p className="flex items-center gap-1.5 truncate font-medium text-foreground">
            <FileText aria-hidden="true" className="size-3.5 shrink-0 text-[#7fb3ff]" />
            {t("sources.notion.page")}
          </p>
          {(["sub1"] as const).map((sub) => (
            <p key={sub} className="flex items-center gap-1.5 truncate pl-3 text-fg-2">
              <span aria-hidden="true" className="text-fg-3">↳</span>
              {t(`sources.notion.${sub}`)}
            </p>
          ))}
        </div>
      ),
    },
    {
      key: "files",
      icon: Upload,
      chip: "bg-[#f5b25b] text-[#2a1a05]",
      body: (
        <ul className="mt-2 flex flex-col gap-1.5 font-mono text-xs">
          {(
            [
              ["pdf", "bg-[#e5484d]/18 text-[#ff9592]"],
              ["docx", "bg-[#3e63dd]/22 text-[#9eb1ff]"],
            ] as const
          ).map(([kind, badge]) => (
            <li key={kind} className="flex items-center gap-1.5">
              <span
                className={`w-9 shrink-0 rounded-[3px] py-px text-center text-[0.625rem] font-medium uppercase ${badge}`}
              >
                {kind}
              </span>
              <span className="truncate text-machine">{t(`sources.files.${kind}`)}</span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      key: "image",
      icon: ImageIcon,
      chip: "bg-[#b18cf2] text-[#1d0f36]",
      body: (
        <div className="mt-2 flex items-center gap-2.5">
          {/* A tiny mock-up in flat colours: the picture is a picture. */}
          <span
            aria-hidden="true"
            className="relative flex h-9 w-14 shrink-0 flex-col gap-0.5 overflow-hidden rounded-[4px] bg-[#f4efe6] p-1"
          >
            <span className="flex items-center gap-0.5">
              <span className="size-1.5 rounded-full bg-[#e5484d]" />
              <span className="h-1 w-5 rounded-[1px] bg-[#2b2f3a]/70" />
            </span>
            <span className="flex flex-1 gap-0.5">
              <span className="flex-[1.4] rounded-[2px] bg-[#7fb3ff]" />
              <span className="flex flex-1 flex-col gap-0.5">
                <span className="flex-1 rounded-[2px] bg-[#f5b25b]" />
                <span className="flex-1 rounded-[2px] bg-[#8bd4a5]" />
              </span>
            </span>
          </span>
          <span className="truncate font-mono text-xs text-machine">
            {t("sources.image.file")}
          </span>
        </div>
      ),
    },
  ] as const;

  return (
    <ul key={replay} className="flex flex-col gap-2 lg:pr-4">
      {tiles.map(({ key, icon: Icon, chip, body }, i) => (
        <li
          key={key}
          className="relative motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-left-2 motion-safe:fill-mode-both motion-safe:duration-500"
          style={{ animationDelay: `${i * 140}ms` }}
        >
          <div className="rounded-lg border border-hairline-strong bg-surface-1 px-2.5 py-2 shadow-[4px_4px_0_-1px_var(--surface-2)]">
            <p className="flex items-center gap-2 text-[0.8125rem] font-medium text-foreground">
              <span
                aria-hidden="true"
                className={`flex size-5 items-center justify-center rounded-[5px] ${chip}`}
              >
                <Icon className="size-3" strokeWidth={2.25} />
              </span>
              {t(`sources.${key}.label`)}
            </p>
            {body}
          </div>
          {/* The bracket: a stub from each tile, and the vertical that
              joins them, cut so it starts and ends on the outer tiles. */}
          <span
            aria-hidden="true"
            className="absolute top-1/2 -right-4 hidden w-4 border-t border-dashed border-hairline-strong lg:block"
          />
          <span
            aria-hidden="true"
            className={`absolute -right-4 hidden border-r border-dashed border-hairline-strong lg:block ${
              i === 0
                ? "top-1/2 -bottom-2"
                : i === tiles.length - 1
                  ? "top-0 bottom-1/2"
                  : "top-0 -bottom-2"
            }`}
          />
        </li>
      ))}
    </ul>
  );
}

// The task manager: whichever board the developer uses, read the same way.
function Board({ replay }: { replay: number }) {
  const t = useTranslations("Landing.hero.flow");
  return (
    <div
      key={replay}
      className="rounded-lg border border-hairline-strong bg-surface-1 px-2.5 py-2 shadow-[4px_4px_0_-1px_var(--surface-2)] motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-left-2 motion-safe:fill-mode-both motion-safe:duration-500"
      style={{ animationDelay: "420ms" }}
    >
      <p className="flex items-center gap-1.5">
        {(
          [
            ["github", "bg-[#f0f3f6] text-[#1f2328]"],
            ["jira", "bg-[#2684ff] text-white"],
            ["linear", "bg-[#7c7ff2] text-white"],
          ] as const
        ).map(([tool, chip]) => (
          <span
            key={tool}
            className={`rounded-[4px] px-1.5 py-px text-[0.6875rem] font-semibold ${chip}`}
          >
            {t(`tools.${tool}`)}
          </span>
        ))}
      </p>
      <div className="mt-2 flex items-center gap-1.5">
        <SquareKanban className="size-3.5 shrink-0 text-fg-3" aria-hidden="true" />
        <span className="ui-meta text-fg-3">{t("ticket.column")}</span>
      </div>
      <p className="mt-1 line-clamp-2 font-mono text-xs leading-snug text-machine">
        {t("ticket.source")}
      </p>
    </div>
  );
}

// A line of text, drawn: the diagram shows the mechanism, not a sample.
function Bar({ className = "", paper = false }: { className?: string; paper?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`mt-1 block h-1 rounded-full ${paper ? "bg-fg-3/30" : "bg-fg-3/25"} ${className}`}
    />
  );
}

// An output: dashed until the approval, then paper (Lait).
function Paper({
  reached,
  placeholder,
  children,
}: {
  reached: boolean;
  placeholder: string;
  children: ReactNode;
}) {
  return (
    <div
      {...(reached ? { "data-theme": "lait" } : {})}
      data-reached={reached}
      className={`rounded-lg border transition-[background-color,border-color] duration-enter ease-out-quiet ${
        reached
          ? "border-transparent bg-background text-foreground shadow-[5px_5px_0_-1px_var(--surface-3)]"
          : "border-dashed border-hairline-strong"
      }`}
    >
      {reached ? (
        <div className="p-3 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-left-2 motion-safe:duration-500">
          {children}
        </div>
      ) : (
        <div className={placeholder} />
      )}
    </div>
  );
}

function Rubrique({
  knobLevel,
  step,
  cursor,
  approved,
}: {
  knobLevel: Level;
  step: number;
  cursor: boolean;
  approved: boolean;
}) {
  const t = useTranslations("Landing.hero.flow");
  const frameRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLSpanElement>(null);
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null);

  // The cursor goes to the knob (steps 2 and 3, following the drag), then
  // to the approve button (step 4). The knob's place is computed from its
  // track, so the cursor and the knob travel together; then it is applied
  // with a transform.
  const active = cursor && step >= 2 && step <= 4;
  const measure = useCallback(() => {
    const frame = frameRef.current?.getBoundingClientRect();
    if (!frame || !active) {
      setPoint(null);
      return;
    }
    if (step >= 4) {
      const button = buttonRef.current?.getBoundingClientRect();
      if (!button) return;
      setPoint({
        x: button.left - frame.left + button.width * 0.62,
        y: button.top - frame.top + button.height * 0.55,
      });
      return;
    }
    const track = trackRef.current?.getBoundingClientRect();
    if (!track) return;
    const knob = 12;
    const x =
      knobLevel === "low" ? track.width * 0.15 : track.width * 0.85 - knob;
    setPoint({
      x: track.left - frame.left + x + knob / 2,
      y: track.top - frame.top + track.height / 2,
    });
  }, [active, step, knobLevel]);

  useLayoutEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  const showCursor = active && point !== null;
  const pressing = step === 4;

  return (
    <Sheet className="lg:flex-1">
      <div ref={frameRef} className="relative flex h-full flex-col">
        <WindowBar title={t("windows.rubrique")} />
        <div className="flex flex-1 flex-col p-3">
          <p className="text-sm font-medium text-foreground">{t("rubrique.name")}</p>
          <dl className="mt-2.5 flex flex-col gap-2.5 text-[0.8125rem]">
            <Setting label={t("rubrique.length")} value={t("rubrique.lengthValue")} />
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <dt className="whitespace-nowrap text-fg-3">{t("rubrique.familiarity")}</dt>
                <dd
                  key={knobLevel}
                  className="whitespace-nowrap text-foreground motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300"
                >
                  {t(`rubrique.${knobLevel}`)}
                </dd>
              </div>
              {/* The setting as a slider: the knob's track is a full-width
                  layer moved with a transform, never with left. */}
              <div
                ref={trackRef}
                aria-hidden="true"
                className="relative mt-2 h-1 rounded-full bg-surface-3"
              >
                <span
                  data-slot="familiarity-knob"
                  className={`absolute inset-y-0 left-0 w-full transition-transform duration-500 ease-out-quiet ${
                    knobLevel === "low"
                      ? "translate-x-[15%]"
                      : "translate-x-[calc(85%-0.75rem)]"
                  }`}
                >
                  <span className="absolute top-1/2 left-0 size-3 -translate-y-1/2 rounded-full bg-foreground" />
                </span>
              </div>
            </div>
            <Setting label={t("rubrique.pedagogy")} value={t("rubrique.pedagogyValue")} />
            <Setting label={t("rubrique.tone")} value={t("rubrique.toneValue")} />
          </dl>
          {/* One loop: the same settings and approval for both inputs. */}
          <p className="mt-4 flex flex-wrap items-center gap-1.5 lg:mt-auto">
            {(["docs", "tasks"] as const).map((kind) => (
              <span
                key={kind}
                className="flex items-center gap-1 rounded-full border border-hairline-strong px-2 py-px text-xs text-fg-2"
              >
                <Check className="size-3 text-fg-3" aria-hidden="true" />
                {t(`rubrique.${kind}`)}
              </span>
            ))}
          </p>
          <span
            ref={buttonRef}
            data-approved={approved}
            className={`mt-3 flex items-center justify-center gap-1.5 rounded-md border px-3 py-1.5 text-[0.8125rem] font-medium transition-[background-color,border-color,color,transform] duration-fast ease-out-quiet ${
              approved
                ? "border-transparent bg-success-bg text-success"
                : "border-transparent bg-foreground text-background"
            } ${pressing ? "scale-[0.97]" : ""}`}
          >
            {approved ? (
              <>
                <Check className="size-3.5" aria-hidden="true" />
                {t("approved")}
              </>
            ) : (
              t("approve")
            )}
          </span>
        </div>

        {showCursor ? (
          <span
            aria-hidden="true"
            data-slot="cursor"
            className="pointer-events-none absolute top-0 left-0 transition-transform duration-500 ease-out-quiet"
            style={{ transform: `translate(${point.x - 4}px, ${point.y - 3}px)` }}
          >
            <MousePointer2
              className="size-5 fill-foreground text-background drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]"
              strokeWidth={1.5}
            />
          </span>
        ) : null}
      </div>
    </Sheet>
  );
}

function Node({
  label,
  marker,
  reached,
  className = "",
  children,
}: {
  label: string;
  marker: string;
  reached: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      data-reached={reached}
      className={`transition-opacity duration-enter ease-out-quiet ${
        reached ? "opacity-100" : "opacity-40"
      } ${className}`}
    >
      <p className="mb-2 flex items-center gap-2 font-mono text-[0.6875rem] tracking-[0.08em] text-fg-2 uppercase">
        <span aria-hidden="true" className={`size-2 ${marker}`} />
        {label}
      </p>
      {children}
    </div>
  );
}

// A card with a second sheet behind it: the diagram's one ornament.
function Sheet({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <div className={`relative ${className}`}>
      <span
        aria-hidden="true"
        className="absolute inset-0 translate-x-[5px] translate-y-[5px] rounded-lg border border-hairline-strong bg-surface-1"
      />
      <div className="relative h-full overflow-hidden rounded-lg border border-hairline-strong bg-surface-1">
        {children}
      </div>
    </div>
  );
}

function WindowBar({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-2 border-b border-hairline px-3 py-1.5">
      <span aria-hidden="true" className="flex gap-1">
        <span className="size-1.5 rounded-full bg-fg-3" />
        <span className="size-1.5 rounded-full border border-fg-3" />
        <span className="size-1.5 rounded-full border border-fg-3" />
      </span>
      <span className="truncate font-mono text-[0.6875rem] text-fg-3">{title}</span>
    </div>
  );
}

function Written({
  shown,
  delay,
  children,
}: {
  shown: boolean;
  delay: number;
  children: ReactNode;
}) {
  return (
    <div
      className={`transition-[opacity,transform] duration-enter ease-out-quiet ${
        shown ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"
      }`}
      style={{ transitionDelay: shown ? `${delay}ms` : "0ms" }}
    >
      {children}
    </div>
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

// A dashed arrow; a small packet travels along it when the data passes.
function Arrow({ reached, className = "" }: { reached: boolean; className?: string }) {
  return (
    <div aria-hidden="true" className={`flex justify-center lg:self-center ${className}`}>
      <ChevronDown className="size-4 text-fg-3 lg:hidden" />
      <div className="relative mx-1.5 hidden h-4 flex-1 items-center lg:mt-6 lg:flex">
        <span className="h-0 flex-1 border-t border-dashed border-hairline-strong" />
        <ChevronRight className="-ml-1.5 size-3.5 text-fg-3" />
        <span
          className={`absolute inset-x-0 top-1/2 transition-transform duration-700 ease-out-quiet ${
            reached ? "translate-x-full" : "translate-x-0"
          }`}
        >
          <span
            className={`absolute top-1/2 left-0 size-1.5 -translate-x-full -translate-y-1/2 bg-[rgb(255_226_196)] transition-opacity duration-fast ${
              reached ? "opacity-100" : "opacity-0"
            }`}
          />
        </span>
      </div>
    </div>
  );
}
