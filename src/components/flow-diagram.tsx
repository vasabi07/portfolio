import type { Flow } from "@/lib/types";

// Responsive flow diagram: lanes of boxes joined by arrows. Wraps on small
// screens instead of shrinking text like a fixed-size SVG would.
export function FlowDiagram({ flow }: { flow: Flow }) {
  return (
    <div className="bg-bg-1 border border-border-0 rounded-[6px] p-4 md:p-6">
      <div className="flex flex-col gap-6">
        {flow.lanes.map((lane, li) => (
          <div key={li}>
            {lane.label && (
              <div
                className="mb-2.5 text-fg-3 font-mono text-[10px] uppercase"
                style={{ letterSpacing: "0.12em" }}
              >
                {lane.label}
              </div>
            )}
            <ol className="m-0 p-0 list-none flex flex-wrap items-stretch gap-y-2.5">
              {lane.nodes.map((n, i) => (
                <li key={i} className="flex items-center">
                  <div
                    className={`rounded-[4px] border px-3 py-2 max-w-[210px] ${
                      n.accent
                        ? "border-accent bg-accent/[0.06]"
                        : "border-border-1 bg-bg-0"
                    }`}
                  >
                    <div className="font-mono text-[12px] leading-[1.35] text-fg-0">
                      {n.label}
                    </div>
                    {n.sub && (
                      <div
                        className={`mt-0.5 font-mono text-[10px] leading-[1.4] ${
                          n.accent ? "text-accent" : "text-fg-3"
                        }`}
                      >
                        {n.sub}
                      </div>
                    )}
                  </div>
                  {i < lane.nodes.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="px-2 text-fg-3 font-mono text-[12px]"
                    >
                      &rarr;
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
      {flow.caption && (
        <div className="mt-5 text-center text-fg-3 font-mono text-[10px]">
          {flow.caption}
        </div>
      )}
    </div>
  );
}
