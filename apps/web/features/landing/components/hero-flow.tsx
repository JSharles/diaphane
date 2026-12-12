"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import {
  Check,
  ChevronDown,
  Image as ImageIcon,
  NotebookText,
  SquareKanban,
  Upload,
  type LucideIcon,
} from "lucide-react";
import { Emblem } from "@/shared/components/emblem";

// The hero's one moment: the product's mechanism, drawn as a hub with a lot
// of air around it (after infinite.net), not as an example.
//
// Inputs on the left: the documents (Notion, uploaded files, pictures) and
// the task manager (GitHub, Jira, Linear). They all go into the same
// Diaphane loop: the AI writes the reference document, the developer sets
// the technical familiarity and approves. Outputs on the right, on paper:
// the client's documentation and the current task.
//
// The loop alternates: documents go round once, then tasks, each time with
// the other familiarity level. Tasks going through the approval is where
// the product is heading (Jean-Charles, 2026-12-08); docs/PRODUCT.md still
// publishes the current task without review.
//
// Motion explains here, within DESIGN.md: one easing curve, opacity,
// transform and colour only, and data packets moving along the lines. With
// reduced motion the diagram is complete and still.

const LEVELS = ["low", "high"] as const;
type Level = (typeof LEVELS)[number];
const KINDS = ["docs", "tasks"] as const;
type Kind = (typeof KINDS)[number];

// Steps of one round: 0 inputs to the hub, 1 reference document,
// 2 familiarity, 3 approval, 4 out to the output.
const STEP_COUNT = 5;
const STEP_MS = 1300;
const HOLD_MS = 2600;

// The drawing's own coordinates (viewBox 1000 × 400); the HTML nodes are
// placed on the same grid in percentages.
const HUB = { left: 345, right: 700, y: 200 };
const OUT_X = 770;

type Input = {
  key: string;
  kind: Kind;
  icon: LucideIcon;
  chip: string;
  x: number;
  y: number;
};
// The inputs sit on the orbit's left half (rx 400, ry 180, every 24°).
// Near monochrome (papier de nuit, 2026-12-12): the tools are named, not
// painted in their brand colours; eau lights the ones feeding the hub.
const CHIP = "bg-surface-2 text-fg-2";
const INPUTS: Input[] = [
  { key: "notion", kind: "docs", icon: NotebookText, chip: CHIP, x: 300, y: 44 },
  { key: "files", kind: "docs", icon: Upload, chip: CHIP, x: 176, y: 94 },
  { key: "images", kind: "docs", icon: ImageIcon, chip: CHIP, x: 109, y: 163 },
  { key: "github", kind: "tasks", icon: SquareKanban, chip: CHIP, x: 109, y: 237 },
  { key: "jira", kind: "tasks", icon: SquareKanban, chip: CHIP, x: 176, y: 306 },
  { key: "linear", kind: "tasks", icon: SquareKanban, chip: CHIP, x: 300, y: 356 },
];
const OUTPUT_Y: Record<Kind, number> = { docs: 125, tasks: 275 };

const inPath = ({ x, y }: { x: number; y: number }) => {
  const mid = (x + 16 + HUB.left) / 2;
  return `M ${x + 16} ${y} C ${mid} ${y}, ${mid} ${HUB.y}, ${HUB.left} ${HUB.y}`;
};
const outPath = (y: number) => {
  const mid = (HUB.right + OUT_X) / 2;
  return `M ${HUB.right} ${HUB.y} C ${mid} ${HUB.y}, ${mid} ${y}, ${OUT_X} ${y}`;
};

const pct = (value: number, of: number) => `${(value / of) * 100}%`;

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
  const [round, setRound] = useState(0);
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

  // The loop: one step at a time, a hold on the output, then the other
  // kind of input, with the other familiarity level.
  useEffect(() => {
    if (reduced || !visible) return;
    const last = step >= STEP_COUNT - 1;
    const timer = window.setTimeout(
      () => {
        if (last) {
          setRound((r) => r + 1);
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
  const kind: Kind = KINDS[round % 2];
  const level: Level = LEVELS[round % 2];
  const previous: Level = LEVELS[(round + 1) % 2];
  const knobLevel: Level = shown >= 2 ? level : previous;
  const moving = !reduced;
  const feeding = (inputKind: Kind) => inputKind === kind && shown <= 1;

  const hub = <Hub step={shown} knobLevel={knobLevel} kind={kind} />;
  const outputs = KINDS.map((k) => (
    <Output key={k} kind={k} level={level} active={k === kind && shown >= 4} />
  ));

  return (
    <figure
      ref={rootRef}
      aria-label={t("label")}
      data-step={shown}
      data-kind={kind}
      data-level={level}
      className="w-full"
    >
      <figcaption className="sr-only">{t("label")}</figcaption>

      {/* Large screens: the hub drawing. */}
      <div className="relative hidden aspect-[1000/400] w-full lg:block">
        <svg
          viewBox="0 0 1000 400"
          aria-hidden="true"
          className="absolute inset-0 size-full overflow-visible"
        >
          {/* One orbit; the inputs sit on it. */}
          {[[400, 180]].map(([rx, ry]) => (
            <ellipse
              key={rx}
              cx={500}
              cy={HUB.y}
              rx={rx}
              ry={ry}
              fill="none"
              stroke="var(--hairline-strong)"
              strokeDasharray="1 5"
              strokeLinecap="round"
            />
          ))}
          {INPUTS.map((input) => (
            <path
              key={input.key}
              d={inPath(input)}
              fill="none"
              stroke={feeding(input.kind) ? "var(--eau-line)" : "var(--hairline-strong)"}
              strokeDasharray="3 4"
              className="transition-[stroke] duration-500"
            />
          ))}
          {KINDS.map((k) => (
            <path
              key={k}
              d={outPath(OUTPUT_Y[k])}
              fill="none"
              stroke={k === kind && shown >= 4 ? "var(--pousse-line)" : "var(--hairline-strong)"}
              strokeDasharray="3 4"
              className="transition-[stroke] duration-500"
            />
          ))}
          {moving
            ? INPUTS.filter((input) => input.kind === kind).map((input, i) => (
                <Packet
                  key={`${round}-${input.key}`}
                  d={inPath(input)}
                  run={shown === 0}
                  delay={i * 140}
                />
              ))
            : null}
          {moving ? (
            <Packet key={`${round}-out`} d={outPath(OUTPUT_Y[kind])} run={shown === 4} delay={0} fill="var(--pousse)" />
          ) : null}
        </svg>

        {/* Inputs: a small box, its colour, its name. */}
        {INPUTS.map(({ key, kind: inputKind, icon: Icon, chip, x, y }) => (
          <div
            key={key}
            data-input={key}
            className="absolute flex -translate-x-full -translate-y-1/2 items-center gap-3"
            style={{ left: pct(x + 16, 1000), top: pct(y, 400) }}
          >
            <span className="ui-meta whitespace-nowrap text-fg-2">
              {t(`inputs.${key}`)}
            </span>
            <span
              className={`flex size-8 items-center justify-center rounded-md border bg-background transition-colors duration-500 ${
                feeding(inputKind) ? "border-eau-line" : "border-hairline-strong"
              }`}
            >
              <span
                aria-hidden="true"
                className={`flex size-5 items-center justify-center rounded-[5px] ${chip}`}
              >
                <Icon className="size-3" strokeWidth={2.25} />
              </span>
            </span>
          </div>
        ))}
        {KINDS.map((k) => (
          <p
            key={k}
            className="absolute left-0 -translate-y-1/2 ui-meta text-fg-3"
            style={{ top: pct(k === "docs" ? 12 : 392, 400) }}
          >
            {t(`groups.${k}`)}
          </p>
        ))}

        {/* The hub. */}
        <div
          className="absolute -translate-y-1/2"
          style={{
            left: pct(HUB.left, 1000),
            width: pct(HUB.right - HUB.left, 1000),
            top: pct(HUB.y, 400),
          }}
        >
          {hub}
        </div>

        {/* Outputs, on paper. */}
        {KINDS.map((k, i) => (
          <div
            key={k}
            className="absolute right-0 -translate-y-1/2"
            style={{ left: pct(OUT_X, 1000), top: pct(OUTPUT_Y[k], 400) }}
          >
            {outputs[i]}
          </div>
        ))}
      </div>

      {/* Small screens: the same story, stacked. */}
      <div className="flex flex-col items-center gap-3 lg:hidden">
        <ul className="flex flex-wrap justify-center gap-2">
          {INPUTS.map(({ key, icon: Icon, chip }) => (
            <li
              key={key}
              className="flex items-center gap-1.5 ui-meta rounded-md border border-hairline-strong px-2 py-1 text-fg-2"
            >
              <span
                aria-hidden="true"
                className={`flex size-4 items-center justify-center rounded-[4px] ${chip}`}
              >
                <Icon className="size-2.5" strokeWidth={2.25} />
              </span>
              {t(`inputs.${key}`)}
            </li>
          ))}
        </ul>
        <ChevronDown className="size-4 text-fg-3" aria-hidden="true" />
        <div className="w-full max-w-md">{hub}</div>
        <ChevronDown className="size-4 text-fg-3" aria-hidden="true" />
        <div className="flex w-full max-w-xs flex-col gap-3">{outputs}</div>
      </div>
    </figure>
  );
}

// A data packet travelling once along a line (SVG animateMotion, started
// when its step comes).
function Packet({
  d,
  run,
  delay,
  fill = "var(--eau)",
}: {
  d: string;
  run: boolean;
  delay: number;
  fill?: string;
}) {
  const motionRef = useRef<SVGAnimateMotionElement>(null);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (!run) return;
    const timer = window.setTimeout(() => {
      setStarted(true);
      motionRef.current?.beginElement?.();
    }, delay);
    return () => window.clearTimeout(timer);
  }, [run, delay]);
  return (
    <rect
      width={7}
      height={7}
      x={-3.5}
      y={-3.5}
      rx={1.5}
      fill={fill}
      opacity={started && run ? 1 : 0}
    >
      <animateMotion
        ref={motionRef}
        dur="0.9s"
        begin="indefinite"
        fill="freeze"
        path={d}
        keyPoints="0;1"
        keyTimes="0;1"
        calcMode="spline"
        keySplines="0.25 0.1 0.25 1"
      />
    </rect>
  );
}

// Diaphane: the reference document, the developer's setting, the approval.
function Hub({ step, knobLevel, kind }: { step: number; knobLevel: Level; kind: Kind }) {
  const t = useTranslations("Landing.hero.flow");
  const approved = step >= 3;
  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className="absolute inset-0 translate-x-[5px] translate-y-[5px] rounded-xl border border-hairline bg-block"
      />
      <div className="relative rounded-xl border border-hairline-strong bg-block p-3.5">
        <p className="flex items-center gap-2">
          <Emblem className="size-5" />
          <span className="text-sm font-medium text-foreground">{t("hub.name")}</span>
          <span
            key={kind}
            className="ui-meta whitespace-nowrap rounded-full border border-hairline px-2 py-px text-eau motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300"
          >
            {t(`stage.phase_${kind}`)}
          </span>
          <span className="ui-meta ml-auto whitespace-nowrap text-fg-3">
            {t("hub.tagline")}
          </span>
        </p>
        <Stage kind={kind} step={step} knobLevel={knobLevel} />
        <ol className="mt-3 flex flex-col gap-2.5 text-[0.8125rem]">
          <HubStep n={1} lit={step >= 1}>
            {/* Step 1 follows the round: documents build the reference
                document; a task is explained with that document as context. */}
            <span
              key={kind}
              className="flex flex-1 items-center gap-2 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300"
            >
              <span className="flex-1 text-fg-2">
                {t(kind === "docs" ? "hub.reference" : "hub.taskWithReference")}
              </span>
              <span aria-hidden="true" className="flex gap-1.5 text-eau">
                {kind === "docs" ? (
                  INPUTS.filter((input) => input.kind === "docs").map(({ key, icon: Icon }) => (
                    <Icon key={key} className="size-3" strokeWidth={2.25} />
                  ))
                ) : (
                  <SquareKanban className="size-3" strokeWidth={2.25} />
                )}
              </span>
            </span>
          </HubStep>
          <HubStep n={2} lit={step >= 2}>
            <span className="flex-1 text-fg-2">{t("hub.familiarity")}</span>
            <span
              key={knobLevel}
              className="text-foreground motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300"
            >
              {t(`hub.${knobLevel}`)}
            </span>
          </HubStep>
          {/* The setting as a slider: the knob's track is a full-width
              layer moved with a transform, never with left. */}
          <li aria-hidden="true" className="relative ml-7 h-1 list-none rounded-full bg-surface-3">
            <span
              data-slot="familiarity-knob"
              className={`absolute inset-y-0 left-0 w-full transition-transform duration-500 ease-out-quiet ${
                knobLevel === "low" ? "translate-x-[10%]" : "translate-x-[calc(90%-0.75rem)]"
              }`}
            >
              <span className="absolute top-1/2 left-0 size-3 -translate-y-1/2 rounded-full bg-foreground" />
            </span>
          </li>
          <HubStep n={3} lit={approved}>
            <span
              data-approved={approved}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1 font-medium transition-[background-color,color] duration-fast ease-out-quiet ${
                approved ? "bg-success-bg text-success" : "bg-foreground text-background"
              }`}
            >
              {approved ? (
                <>
                  <Check className="size-3.5" aria-hidden="true" />
                  {t("hub.approved")}
                </>
              ) : (
                t("hub.approve")
              )}
            </span>
          </HubStep>
        </ol>
      </div>
    </div>
  );
}

// The hub's stage: what happens in the loop, drawn. Documents: the sources
// fold into the reference document, then a rubrique is written from it, on
// paper. Tasks: the ticket, in its own jargon, with the reference document
// as context, then the same task told plainly. Same steps as the list below.
const DOC_SOURCES = INPUTS.filter((input) => input.kind === "docs");
const CARD = "absolute rounded-md border border-hairline-strong bg-surface-1 transition-[opacity,transform] duration-700 ease-out-quiet";
const LINE = "block h-[3px] rounded-full bg-surface-3";

function Stage({ kind, step, knobLevel }: { kind: Kind; step: number; knobLevel: Level }) {
  const t = useTranslations("Landing.hero.flow");
  const written = step >= 2;
  const approved = step >= 3;
  const fade = (on: boolean) => (on ? "opacity-100" : "pointer-events-none opacity-0");
  return (
    <div
      aria-hidden="true"
      data-slot="hub-stage"
      className="relative mt-3 h-[8.75rem] overflow-hidden rounded-lg border border-hairline bg-black/25"
    >
      {kind === "docs" ? (
        <>
          {/* The sources, then folded into the reference document. */}
          {DOC_SOURCES.map(({ key, icon: Icon }, i) => (
            <div
              key={key}
              className={`${CARD} top-[14%] flex h-[72%] w-[22%] flex-col gap-1.5 p-2 ${
                step === 0 ? "opacity-100" : "scale-75 opacity-0"
              }`}
              style={{ left: `${4 + i * 25}%`, transform: step === 0 ? undefined : `translateX(${-i * 110}%) scale(0.75)` }}
            >
              <Icon className="size-3 text-eau" strokeWidth={2.25} />
              <span className={`${LINE} w-[90%]`} />
              <span className={`${LINE} w-[70%]`} />
              <span className={`${LINE} w-[80%]`} />
            </div>
          ))}
          <div className={`${CARD} top-[10%] left-[4%] flex h-[80%] w-[44%] flex-col gap-[7px] p-2 ${fade(step >= 1)}`}>
            <span className="ui-meta truncate text-[0.625rem] text-fg-2">{t("hub.reference")}</span>
            {[...DOC_SOURCES, DOC_SOURCES[0]].map(({ key, icon: Icon }, i) => (
              <span key={`${key}-${i}`} className="flex items-center gap-1.5">
                <Icon className="size-2.5 shrink-0 text-eau" strokeWidth={2.25} />
                <span className={LINE} style={{ width: `${[80, 64, 90, 52][i]}%` }} />
              </span>
            ))}
          </div>
          <Sheet show={written} approved={approved} label={t("stage.rubrique")} title={t("outputs.docs.title")}>
            {(knobLevel === "low" ? [96, 88, 92, 70] : [100, 98, 95, 99]).map((w, i) => (
              <span
                key={i}
                className="mt-1.5 block h-[3px] rounded-full bg-fg-3/30 transition-[width] duration-500 ease-out-quiet"
                style={{ width: `${w}%` }}
              />
            ))}
          </Sheet>
        </>
      ) : (
        <>
          {/* The ticket as the board has it, with the reference document as context. */}
          <div className={`${CARD} top-[10%] left-[4%] flex h-[80%] w-[44%] flex-col p-2 ${fade(true)}`}>
            <span className="ui-meta flex items-center gap-1 text-[0.625rem] text-eau">
              <SquareKanban className="size-2.5" strokeWidth={2.25} />
              {t("stage.ticketMeta")}
            </span>
            <span className="mt-1 line-clamp-2 font-mono text-[0.6875rem] leading-snug text-foreground">
              {t("stage.ticketTitle")}
            </span>
            <span
              className={`mt-auto flex items-center gap-1 rounded-sm border border-dashed border-eau-line px-1.5 py-0.5 text-[0.625rem] text-fg-2 transition-opacity duration-700 ${fade(step >= 1)}`}
            >
              <NotebookText className="size-2.5 shrink-0 text-eau" strokeWidth={2.25} />
              <span className="truncate">{t("hub.reference")}</span>
            </span>
          </div>
          <Sheet show={written} approved={approved} label={t("outputs.tasks.label")} title={t("outputs.tasks.title")}>
            <span className="mt-1 line-clamp-3 font-serif text-[0.6875rem] leading-snug text-fg-2">
              {t("stage.why")}
            </span>
          </Sheet>
        </>
      )}
    </div>
  );
}

// What the client will read, on paper; the approval rings it in pousse.
function Sheet({
  show,
  approved,
  label,
  title,
  children,
}: {
  show: boolean;
  approved: boolean;
  label: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div
      data-theme="lait"
      className={`absolute top-[10%] right-[4%] h-[80%] w-[46%] rounded-md bg-background p-2 text-foreground transition-[opacity,transform,box-shadow] duration-700 ease-out-quiet ${
        show ? "translate-x-0 opacity-100" : "translate-x-3 opacity-0"
      } ${approved ? "shadow-[3px_3px_0_0_#ccf8da]" : "shadow-[3px_3px_0_0_#0d0d0e]"}`}
    >
      <span className="ui-meta block truncate text-[0.625rem] text-fg-3">{label}</span>
      <span className="line-clamp-2 block font-serif text-[0.8125rem] leading-tight">{title}</span>
      {children}
    </div>
  );
}

function HubStep({ n, lit, children }: { n: number; lit: boolean; children: ReactNode }) {
  return (
    <li className="flex items-center gap-2.5">
      <span
        className={`flex size-[1.125rem] shrink-0 items-center justify-center rounded-full border font-mono text-[0.625rem] transition-colors duration-500 ${
          lit
            ? "border-eau-line text-eau"
            : "border-hairline-strong text-fg-3"
        }`}
      >
        {n}
      </span>
      {children}
    </li>
  );
}

// An output, on paper (Lait): what the client reads.
function Output({ kind, level, active }: { kind: Kind; level: Level; active: boolean }) {
  const t = useTranslations("Landing.hero.flow");
  return (
    <div
      data-theme="lait"
      data-output={kind}
      data-active={active}
      className={`rounded-lg bg-background p-3 text-foreground transition-[transform,box-shadow] duration-500 ease-out-quiet ${
        active
          ? "-translate-y-0.5 shadow-[5px_5px_0_-1px_#ccf8da]"
          : "shadow-[5px_5px_0_-1px_#0d0d0e]"
      }`}
    >
      <p className="ui-meta flex items-center justify-between gap-2 text-fg-3">
        <span>{t(`outputs.${kind}.label`)}</span>
        {kind === "tasks" ? (
          <span className="flex items-center gap-1">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-eau" />
            {t("outputs.tasks.state")}
          </span>
        ) : null}
      </p>
      <p className="mt-1 font-serif text-[0.9375rem] leading-snug">{t(`outputs.${kind}.title`)}</p>
      {/* The text itself is the client's: drawn as a line, longer when the
          reader is less familiar with the tech. */}
      <span
        aria-hidden="true"
        className={`mt-1.5 block h-1 rounded-full bg-fg-3/30 transition-[width] duration-500 ease-out-quiet ${
          level === "low" ? "w-full" : "w-3/5"
        }`}
      />
    </div>
  );
}
