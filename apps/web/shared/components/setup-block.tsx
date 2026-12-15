import { CheckCircle2, HelpCircle } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

export type SetupTone = "waiting" | "live" | "unknown";

export interface SetupFeeds {
  /** What this input feeds — the client-facing thing that stays blocked without it. */
  label: ReactNode;
  /** The state, in the caller's own words: "En attente", "En service". */
  state: ReactNode;
  tone: SetupTone;
}

// Waiting carries no icon: a dashed circle read as a spinner, as if
// something were loading, when nothing is.
const TONE_ICON = {
  waiting: null,
  live: CheckCircle2,
  unknown: HelpCircle,
} as const;

// An empty input says what stays blocked, not that it is empty.
// A void is a state and carries no priority; the same row naming what it feeds
// does — which is what makes one block obviously first without an accent
// colour, a badge or a step number anywhere on the screen.
//
// Deliberately dumb about words: the caller supplies `label` and `state` as
// text it owns, and this only decides layout and tone. A shared component that
// reached for its own translation namespace would put half of one screen's
// vocabulary somewhere nobody looking at that screen would think to look.
//
// Lives in shared/ because the documentation, board-connections and
// notion-connection features all need it and none may import another
// (Constitution III) — same reason as SettingsRow, beside which it sits.
export function SetupBlock({
  title,
  description,
  feeds,
  children,
}: {
  title: string;
  description?: ReactNode;
  /** Omitted for a control that blocks nothing — it then renders no line at all. */
  feeds?: SetupFeeds;
  children: ReactNode;
}) {
  const Icon = feeds ? TONE_ICON[feeds.tone] : null;

  return (
    <section className="flex flex-col gap-3 border-b border-hairline py-6 last:border-b-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <div className="flex min-w-0 flex-col gap-0.5 text-sm">
        <span className="text-base font-medium text-foreground">{title}</span>
        {description && <div className="text-[0.9375rem] text-fg-2">{description}</div>}
        {feeds && (
          // One quiet line under the description, not a second bordered row:
          // what the input feeds, then its state. Wraps at 390px.
          // The icon sits in the text's first line (inline, not a flex item),
          // so a long label never leaves it alone on a line above.
          <p
            className={cn(
              "mt-1.5 text-[0.8125rem] leading-5",
              feeds.tone === "live" ? "text-fg" : "text-fg-3",
            )}
          >
            {Icon && (
              <Icon
                className={cn(
                  "me-1.5 inline-block size-3.5 align-[-0.125rem]",
                  feeds.tone === "live" && "text-success",
                )}
                aria-hidden
              />
            )}
            <span>{feeds.label}</span>
            {/* Waiting is already said by the description above ("not
                connected"), so its state is only read aloud. */}
            {feeds.tone === "waiting" ? (
              <span className="sr-only">{feeds.state}</span>
            ) : (
              <>
                <span aria-hidden className="mx-1.5">·</span>
                <span className={feeds.tone === "live" ? "text-success" : undefined}>
                  {feeds.state}
                </span>
              </>
            )}
          </p>
        )}
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2">{children}</div>
    </section>
  );
}
