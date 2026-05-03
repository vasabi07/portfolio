import type { LatencyRow } from "@/lib/projects";

export function LatencyTable({
  rows,
  caption,
  headers,
}: {
  rows: LatencyRow[];
  caption?: string;
  headers?: string[];
}) {
  const h = headers || ["provider", "stt", "llm", "tts", "total", ""];
  const max = Math.max(...rows.map((r) => r.total));

  return (
    <div>
      {caption && (
        <div className="text-fg-3 font-mono text-[11px] mb-2.5">{caption}</div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-[12px]">
          <thead>
            <tr>
              {h.map((label, i) => (
                <th
                  key={i}
                  className={`py-2 px-2.5 text-fg-3 text-[10px] font-medium uppercase border-b border-border-1 ${
                    i >= 1 && i < h.length - 1 ? "text-right" : "text-left"
                  }`}
                  style={{ letterSpacing: "0.12em" }}
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr
                key={i}
                className={r.best ? "bg-ok/[0.04]" : "bg-transparent"}
              >
                <td className="py-2.5 px-2.5 border-b border-dashed border-border-0 text-fg-0">
                  {r.name}
                </td>
                {r.cols.map((val, ci) => (
                  <td
                    key={ci}
                    className="py-2.5 px-2.5 border-b border-dashed border-border-0 text-fg-1 text-right"
                  >
                    {val || "\u2014"}
                  </td>
                ))}
                <td
                  className={`py-2.5 px-2.5 border-b border-dashed border-border-0 text-right font-medium ${
                    r.best ? "text-ok" : "text-fg-0"
                  }`}
                >
                  {r.total}
                  {r.totalUnit || "ms"}
                </td>
                <td className="py-2.5 px-2.5 border-b border-dashed border-border-0 w-[140px]">
                  <div className="h-1.5 bg-bg-2 rounded-sm overflow-hidden">
                    <div
                      className={`h-full ${r.best ? "bg-ok" : "bg-accent"}`}
                      style={{ width: `${(r.total / max) * 100}%` }}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
