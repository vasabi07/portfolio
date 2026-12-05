import type { ReactNode } from "react";

// A graph drawn as an indented tree, so it reads the same on a phone.
const TONE = {
  plain: "border-border-2 bg-bg-0",
  doc: "border-info/60 bg-info/[0.07]",
  block: "border-warn/50 bg-warn/[0.05]",
  concept: "border-ok/40 bg-ok/[0.05]",
  q: "border-magenta/40 bg-magenta/[0.05]",
};

export function GraphNode({
  kind,
  title,
  tone = "plain",
  compact,
}: {
  kind: string;
  title: ReactNode;
  tone?: keyof typeof TONE;
  compact?: boolean;
}) {
  return (
    <div className={`rounded-sm border px-2.5 font-mono ${compact ? "py-1" : "py-2"} ${TONE[tone]} max-w-[620px]`}>
      <span className="mr-2 text-[9.5px] uppercase text-fg-3" style={{ letterSpacing: "0.1em" }}>
        {kind}
      </span>
      <span className={`leading-[1.5] text-fg-0 ${compact ? "text-[11.5px] text-fg-2" : "text-[12.5px]"}`}>{title}</span>
    </div>
  );
}

export function Branch({ rel, children }: { rel: string; children: ReactNode }) {
  return (
    <div className="ml-2 md:ml-4 border-l border-border-2 pl-2.5 md:pl-4 pt-1.5">
      <div className="mb-1.5 font-mono text-[10px] text-fg-3">{rel} ↓</div>
      <div className="flex flex-col gap-1.5">{children}</div>
    </div>
  );
}
