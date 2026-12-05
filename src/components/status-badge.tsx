import type { Status } from "@/lib/types";

const STYLES: Record<Status, string> = {
  live: "",
  "in progress": "text-warn border-warn/40",
  prototype: "text-info border-info/40",
  paused: "text-warn border-warn/40",
  experiment: "text-magenta border-magenta/40",
  internal: "text-fg-2 border-border-2",
};

export function StatusBadge({ status }: { status: Status }) {
  if (status === "live") return null;
  return (
    <span
      className={`inline-block font-mono text-[11px] px-2 py-[2px] rounded-sm border whitespace-nowrap ${STYLES[status]}`}
    >
      {status}
    </span>
  );
}
