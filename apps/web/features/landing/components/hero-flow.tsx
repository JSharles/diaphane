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
import { DiaphaneLogo } from "@/shared/components/diaphane-mark";

// The hero's one moment: the product's mechanism, in three columns that
// change together with the round (Jean-Charles, 2026-12-12).
//
// Documents round: on the left the developer connects a tool (Notion, its
// pages appear) or drops files (Word, PDF, a picture). In the hub the
// sources fold into the reference document, a rubrique is written from it,
// set to the client's technical familiarity and approved. On the right the
// client's documentation gains that rubrique.
//
// Tasks round: on the left the developer connects the task manager (GitHub
// Projects today; Jira and Linear are marked as coming) and a ticket is
// picked. In the hub the ticket is read with the reference document and
// told plainly, then approved. On the right the client's current task
// changes. Tasks going through the approval is where the product is
// heading (Jean-Charles, 2026-12-08); docs/PRODUCT.md still publishes the
// current task without review.
//
// Motion explains here, within DESIGN.md: one easing curve, opacity,
// transform and colour only, and a data packet along each wire. With
// reduced motion the diagram is complete and still (end of the documents
// round).

const LEVELS = ["low", "high"] as const;
type Level = (typeof LEVELS)[number];
const KINDS = ["docs", "tasks"] as const;
type Kind = (typeof KINDS)[number];

// Steps of one round: 0 the left column as it was, 1 connected and the
// content arrives, 2 sent to the hub, 3 reference document, 4 familiarity,
// 5 approval, 6 out to the client's view.
const STEP_COUNT = 7;
const STEP_MS = 1200;
const HOLD_MS = 2800;
// The hub counts its own steps from the moment the content reaches it.
const HUB_OFFSET = 2;

type Source = { key: string; icon: LucideIcon };
const DOC_SOURCES: Source[] = [
  { key: "notion", icon: NotebookText },
  { key: "files", icon: Upload },
  { key: "images", icon: ImageIcon },
];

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

  // The loop: one step at a time, a hold on the client's view, then the
  // other kind of input, with the other familiarity level.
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
  const hubStep = shown - HUB_OFFSET;
  const knobLevel: Level = hubStep >= 2 ? level : previous;
  const moving = !reduced;

  const left = <LeftPanel key={`left-${kind}`} kind={kind} step={shown} />;
  const hub = <Hub step={hubStep} knobLevel={knobLevel} kind={kind} />;
  const right = <RightPanel key={`right-${kind}`} kind={kind} published={shown >= STEP_COUNT - 1} />;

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

      {/* Large screens: three columns joined by two wires. */}
      <div className="hidden items-center gap-14 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="relative">
          {left}
          <Wire lit={shown >= 2 && shown < 3} run={moving && shown === 2} tone="tech" />
        </div>
        <div className="relative">
          {hub}
          <Wire lit={shown >= STEP_COUNT - 1} run={moving && shown === STEP_COUNT - 1} tone="client" />
        </div>
        <div>{right}</div>
      </div>

      {/* Small screens: the same story, stacked. */}
      <div className="flex flex-col items-center gap-3 lg:hidden">
        <div className="w-full max-w-md">{left}</div>
        <ChevronDown className="size-4 text-fg-3" aria-hidden="true" />
        <div className="w-full max-w-md">{hub}</div>
        <ChevronDown className="size-4 text-fg-3" aria-hidden="true" />
        <div className="w-full max-w-md">{right}</div>
      </div>
    </figure>
  );
}

// A dashed wire across the gap to the next column, with one packet that
// crosses it when its step comes.
function Wire({ lit, run, tone }: { lit: boolean; run: boolean; tone: "tech" | "client" }) {
  return (
    <span aria-hidden="true" className="absolute top-1/2 left-full h-0 w-14">
      <span
        className={`absolute inset-x-0 top-0 border-t border-dashed transition-colors duration-500 ${
          lit ? (tone === "tech" ? "border-tech-line" : "border-client/30") : "border-hairline-strong"
        }`}
      />
      <span
        data-slot="packet"
        className={`absolute -top-[3.5px] size-[7px] rounded-[1.5px] ${tone === "tech" ? "bg-tech" : "bg-client"} ${
          run ? "left-[calc(100%-7px)] opacity-100 transition-[left] duration-700 ease-out-quiet" : "left-0 opacity-0"
        }`}
      />
    </span>
  );
}

// Left: where the content comes from. Connected at step 1; what it brings
// arrives one item after the other.
const LEFT_CARD = "rounded-xl border border-hairline-strong bg-block p-3";
const ARRIVE = "transition-[opacity,transform] duration-500 ease-out-quiet";

function Toggle({ on }: { on: boolean }) {
  return (
    <span
      className={`relative h-[1.0625rem] w-[1.875rem] shrink-0 rounded-full transition-colors duration-500 ${on ? "bg-tech-line" : "bg-surface-3"}`}
    >
      <span
        className={`absolute top-[0.125rem] left-[0.125rem] size-[0.8125rem] rounded-full transition-[transform,background-color] duration-500 ${
          on ? "translate-x-[0.8125rem] bg-tech" : "bg-fg-2"
        }`}
      />
    </span>
  );
}

function ToolRow({
  icon: Icon,
  name,
  status,
  on,
  soon = false,
}: {
  icon: LucideIcon;
  name: string;
  status: string;
  on: boolean;
  soon?: boolean;
}) {
  return (
    <div className={`flex items-center gap-2.5 py-1 text-[0.8125rem] ${soon ? "opacity-50" : ""}`}>
      <Icon className="size-3.5 shrink-0 text-fg-2" strokeWidth={2.25} />
      <span className="flex-1 truncate text-foreground">{name}</span>
      <span className={`ui-meta text-[0.6875rem] ${on ? "text-tech" : "text-fg-3"}`}>{status}</span>
      <Toggle on={on} />
    </div>
  );
}

function LeftPanel({ kind, step }: { kind: Kind; step: number }) {
  const t = useTranslations("Landing.hero.flow.left");
  const connected = step >= 1;
  const arrive = (on: boolean) => (on ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0");
  return (
    <div data-left={kind} className="flex flex-col gap-3 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500">
      <p className="ui-meta text-fg-3">{t(`group_${kind}`)}</p>
      {kind === "docs" ? (
        <>
          <div className={LEFT_CARD}>
            <p className="mb-1.5 text-xs text-fg-2">{t("connectTool")}</p>
            <ToolRow
              icon={NotebookText}
              name={t("notion")}
              status={connected ? t("connected") : t("notConnected")}
              on={connected}
            />
            <div className="ml-6 flex flex-col gap-1">
              {(["page1", "page2"] as const).map((page, i) => (
                <span
                  key={page}
                  className={`flex items-center gap-1.5 text-xs text-fg-2 ${ARRIVE} ${arrive(connected)}`}
                  style={{ transitionDelay: connected ? `${300 + i * 200}ms` : "0ms" }}
                >
                  <NotebookText className="size-3 shrink-0 text-tech" strokeWidth={2.25} />
                  {t(page)}
                </span>
              ))}
            </div>
          </div>
          <div className={LEFT_CARD}>
            <p className="mb-1.5 text-xs text-fg-2">{t("dropFiles")}</p>
            <div
              className={`flex flex-col gap-1.5 rounded-[5px] border border-dashed p-2 transition-colors duration-500 ${
                connected ? "border-tech-line" : "border-hairline-strong"
              }`}
            >
              <span className="flex items-center gap-1.5 text-xs text-fg-3">
                <Upload className="size-3 shrink-0" strokeWidth={2.25} />
                {t("dropHint")}
              </span>
              {(
                [
                  ["file1", NotebookText],
                  ["file2", NotebookText],
                  ["file3", ImageIcon],
                ] as const
              ).map(([file, Icon], i) => (
                <span
                  key={file}
                  className={`flex items-center gap-1.5 rounded-[3px] bg-surface-1 px-2 py-1 text-xs text-foreground ${ARRIVE} ${
                    connected ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0"
                  }`}
                  style={{ transitionDelay: connected ? `${600 + i * 200}ms` : "0ms" }}
                >
                  <Icon className="size-3 shrink-0 text-tech" strokeWidth={2.25} />
                  {t(file)}
                </span>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className={LEFT_CARD}>
          <p className="mb-1.5 text-xs text-fg-2">{t("connectTasks")}</p>
          <ToolRow
            icon={SquareKanban}
            name={t("github")}
            status={connected ? t("connected") : t("notConnected")}
            on={connected}
          />
          <ToolRow icon={SquareKanban} name={t("jira")} status={t("soon")} on={false} soon />
          <ToolRow icon={SquareKanban} name={t("linear")} status={t("soon")} on={false} soon />
          <div
            className={`mt-2 rounded-[5px] border bg-surface-1 px-2.5 py-2 ${ARRIVE} ${arrive(connected)} ${
              step >= 2 ? "border-tech-line" : "border-hairline"
            }`}
            style={{ transitionDelay: connected && step < 2 ? "400ms" : "0ms" }}
          >
            <span className="ui-meta flex justify-between text-[0.6875rem] text-fg-3">
              <span>{t("ticketId")}</span>
              <span>{t("ticketState")}</span>
            </span>
            <span className="mt-0.5 block font-mono text-xs leading-snug text-foreground">
              {t("ticketTitle")}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

// Right: what the client reads, on paper (Lait). It changes when the
// approved content arrives.
function RightPanel({ kind, published }: { kind: Kind; published: boolean }) {
  const t = useTranslations("Landing.hero.flow.right");
  return (
    <div className="flex flex-col gap-3 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500">
      <p className="ui-meta text-fg-3">{t("reader")}</p>
      <div
        data-theme="lait"
        data-output={kind}
        data-active={published}
        className={`rounded-xl bg-background p-4 text-foreground transition-[box-shadow] duration-500 ease-out-quiet ${
          published ? "shadow-[5px_5px_0_-1px_var(--brand-cobalt)]" : "shadow-[5px_5px_0_-1px_#0d0d0e]"
        }`}
      >
        {kind === "docs" ? (
          <>
            <p className="ui-meta text-fg-3">{t("docLabel")}</p>
            <p className="mt-0.5 font-serif text-base leading-snug">{t("projectTitle")}</p>
            <div className="mt-3 flex gap-4 border-b border-hairline text-xs text-fg-3">
              <span className={`border-b-2 pb-1.5 transition-colors duration-500 ${published ? "border-transparent" : "border-tech text-foreground"}`}>
                {t("tabProject")}
              </span>
              <span
                className={`overflow-hidden border-b-2 pb-1.5 whitespace-nowrap transition-[max-width,opacity] duration-700 ease-out-quiet ${
                  published ? "max-w-40 border-tech text-foreground opacity-100" : "max-w-0 border-transparent opacity-0"
                }`}
              >
                {t("tabAudit")}
              </span>
              <span className="border-b-2 border-transparent pb-1.5">{t("tabRoadmap")}</span>
            </div>
            {[92, 78, 86].map((w) => (
              <span key={w} className="mt-2 block h-1 rounded-full bg-fg-3/30" style={{ width: `${w}%` }} />
            ))}
          </>
        ) : (
          <>
            <p className="ui-meta text-fg-3">{t("taskLabel")}</p>
            <div key={String(published)} className="motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500">
              <p className="mt-0.5 font-serif text-base leading-snug">
                {published ? t("taskTitle") : t("previousTitle")}
              </p>
              <p className="ui-meta mt-1 flex items-center gap-1.5 text-[0.6875rem] text-tech">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-tech" />
                {published ? t("taskState") : t("previousState")}
              </p>
              <p className="mt-2 font-serif text-[0.8125rem] leading-snug text-fg-2">
                {published ? t("taskWhy") : t("previousWhy")}
              </p>
            </div>
          </>
        )}
      </div>
    </div>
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
          <DiaphaneLogo format="compact" title={t("hub.name")} className="h-[1.0625rem] w-auto" />
          <span
            key={kind}
            className="ui-meta whitespace-nowrap rounded-full border border-hairline px-2 py-px text-tech motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300"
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
              <span aria-hidden="true" className="flex gap-1.5 text-tech">
                {kind === "docs" ? (
                  DOC_SOURCES.map(({ key, icon: Icon }) => (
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
const CARD = "absolute rounded-[3px] border border-hairline-strong bg-surface-1 transition-[opacity,transform] duration-700 ease-out-quiet";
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
      className="relative mt-3 h-[8.75rem] overflow-hidden rounded-[5px] border border-hairline bg-black/25"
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
              <Icon className="size-3 text-tech" strokeWidth={2.25} />
              <span className={`${LINE} w-[90%]`} />
              <span className={`${LINE} w-[70%]`} />
              <span className={`${LINE} w-[80%]`} />
            </div>
          ))}
          <div className={`${CARD} top-[10%] left-[4%] flex h-[80%] w-[44%] flex-col gap-[7px] p-2 ${fade(step >= 1)}`}>
            <span className="ui-meta truncate text-[0.625rem] text-fg-2">{t("hub.reference")}</span>
            {[...DOC_SOURCES, DOC_SOURCES[0]].map(({ key, icon: Icon }, i) => (
              <span key={`${key}-${i}`} className="flex items-center gap-1.5">
                <Icon className="size-2.5 shrink-0 text-tech" strokeWidth={2.25} />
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
          <div className={`${CARD} top-[10%] left-[4%] flex h-[80%] w-[44%] flex-col p-2 ${fade(step >= 0)}`}>
            <span className="ui-meta flex items-center gap-1 text-[0.625rem] text-tech">
              <SquareKanban className="size-2.5" strokeWidth={2.25} />
              {t("stage.ticketMeta")}
            </span>
            <span className="mt-1 line-clamp-2 font-mono text-[0.6875rem] leading-snug text-foreground">
              {t("stage.ticketTitle")}
            </span>
            <span
              className={`mt-auto flex items-center gap-1 rounded-[2px] border border-dashed border-tech-line px-1.5 py-0.5 text-[0.625rem] text-fg-2 transition-opacity duration-700 ${fade(step >= 1)}`}
            >
              <NotebookText className="size-2.5 shrink-0 text-tech" strokeWidth={2.25} />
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

// What the client will read, on paper; the approval sets a Cobalt block behind it.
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
      className={`absolute top-[10%] right-[4%] h-[80%] w-[46%] rounded-[3px] bg-background p-2 text-foreground transition-[opacity,transform,box-shadow] duration-700 ease-out-quiet ${
        show ? "translate-x-0 opacity-100" : "translate-x-3 opacity-0"
      } ${approved ? "shadow-[3px_3px_0_0_var(--brand-cobalt)]" : "shadow-[3px_3px_0_0_#0d0d0e]"}`}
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
            ? "border-tech-line text-tech"
            : "border-hairline-strong text-fg-3"
        }`}
      >
        {n}
      </span>
      {children}
    </li>
  );
}

