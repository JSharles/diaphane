import type { ReactNode } from "react";

// A state in the product previews: a 6px dot and the word, no tinted pill.
// The dot carries the side: tech for the developer's board, client for what
// the client reads, the warning colour for what waits on the developer.
const DOT = {
  board: "bg-tech",
  client: "bg-client",
  review: "bg-warning",
} as const;

export function StateLabel({
  tone,
  children,
}: {
  tone: keyof typeof DOT;
  children: ReactNode;
}) {
  return (
    <span
      data-tone={tone}
      className="inline-flex items-center gap-2 text-[0.8125rem] font-medium whitespace-nowrap text-fg-2"
    >
      <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${DOT[tone]}`} />
      {children}
    </span>
  );
}
