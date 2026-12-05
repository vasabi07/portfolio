import { Eyebrow } from "./eyebrow";
import { LatencyTable } from "./latency-table";
import type { Measured } from "@/lib/types";

export function NumbersSlot({ measured, note }: { measured?: Measured; note?: string }) {
  if (measured) {
    return (
      <LatencyTable
        rows={measured.rows}
        caption={measured.caption}
        headers={measured.headers}
      />
    );
  }
  return (
    <div className="rounded-[6px] border border-dashed border-border-2 bg-bg-1 p-5">
      <Eyebrow>MEASURED NUMBERS · NOT YET</Eyebrow>
      <p className="mt-2 font-mono text-[13px] leading-[1.65] text-fg-2">
        {note ??
          "I have not measured this on the current stack yet. I add numbers once I have a written eval to point to; nothing on this page is a guess."}
      </p>
    </div>
  );
}
