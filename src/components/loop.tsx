import { Eyebrow } from "./eyebrow";
import type { Loop, LoopLane } from "@/lib/types";

const LANES: { id: LoopLane; label: string; color: string }[] = [
  { id: "browser", label: "Browser (React)", color: "#60a5fa" },
  { id: "next", label: "Next.js server (Vercel)", color: "#e879f9" },
  { id: "api", label: "Python API and workers", color: "#7c5cff" },
  { id: "data", label: "Data and services", color: "#fbbf24" },
];

// A swimlane on wide screens (one column per layer, read top to bottom); on a
// phone the same steps stack, each tagged with its layer.
export function LoopView({ loop }: { loop: Loop }) {
  return (
    <figure className="m-0">
      <figcaption className="mb-3">
        <div className="font-mono text-[15px] font-medium text-fg-0">From click to screen</div>
        <div className="mt-1 font-mono text-[12.5px] leading-[1.6] text-fg-2">{loop.title}</div>
      </figcaption>
      <div className="rounded-[6px] border border-border-0 bg-bg-1 p-3 lg:p-4">
        <div className="hidden lg:grid grid-cols-4 gap-3 border-b border-border-1 pb-2">
          {LANES.map((l) => (
            <div key={l.id} className="font-mono text-[11px] font-medium" style={{ color: l.color }}>
              {l.label}
            </div>
          ))}
        </div>
        <ol className="m-0 p-0 list-none flex flex-col gap-2 lg:gap-0">
          {loop.steps.map((s, i) => {
            const col = LANES.findIndex((l) => l.id === s.at);
            const lane = LANES[col];
            return (
              <li key={i} className="lg:grid lg:grid-cols-4 lg:gap-3">
                {LANES.map((l, c) =>
                  c === col ? (
                    <div
                      key={l.id}
                      className="rounded-[6px] border bg-bg-0 p-2.5 lg:my-1.5"
                      style={{ borderColor: `${lane.color}66` }}
                    >
                      <div className="lg:hidden mb-1 font-mono text-[10px]" style={{ color: lane.color }}>
                        {lane.label}
                      </div>
                      <div className="flex items-start gap-2">
                        <span
                          className="shrink-0 inline-flex items-center justify-center w-[18px] h-[18px] rounded-full font-mono text-[10px] font-semibold text-bg-0"
                          style={{ background: lane.color }}
                        >
                          {i + 1}
                        </span>
                        <span className="font-mono text-[12.5px] font-medium leading-[1.4] text-fg-0">
                          {s.title}
                        </span>
                      </div>
                      <p className="mt-1.5 mb-0 font-mono text-[11.5px] leading-[1.55] text-fg-1">{s.detail}</p>
                      {s.file && (
                        <p className="mt-1.5 mb-0 font-mono text-[10px] leading-[1.5] text-fg-3 [overflow-wrap:anywhere]">
                          {s.file}
                        </p>
                      )}
                    </div>
                  ) : (
                    // The empty lanes keep a faint line, like a sequence diagram.
                    <div key={l.id} aria-hidden className="hidden lg:flex justify-center">
                      <span className="w-px h-full border-l border-dashed border-border-1" />
                    </div>
                  ),
                )}
              </li>
            );
          })}
        </ol>
      </div>
      {loop.front.length > 0 && (
        <div className="mt-6">
          <Eyebrow accent>WHAT I HANDLE IN THE FRONT END</Eyebrow>
          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
            {loop.front.map((p) => (
              <div key={p.title}>
                <Eyebrow>{p.eyebrow}</Eyebrow>
                <h4 className="mt-1.5 mb-0 font-mono text-[14px] font-medium text-fg-0">{p.title}</h4>
                <p className="mt-1.5 mb-0 font-mono text-[12.5px] leading-[1.65] text-fg-1">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </figure>
  );
}
