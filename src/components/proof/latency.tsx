import { Label, Panel } from "./frame";

// docs/topics/deployment_notes.html, section 7 (measured 2 to 4 December 2026).
const HEADS = ["Home + Aura, 2 Dec", "Server + Aura Singapore, 3 Dec", "Server + Neo4j on the box, 4 Dec"];

const GROUPS: { label: string; rows: [string, string, string, string][]; best: boolean[] }[] = [
  {
    label: "Chat turns that search the documents (14 paired)",
    rows: [
      ["First word, median", "4.29 s", "5.31 s", "1.67 s"],
      ["First word, p90", "7.58 s", "8.59 s", "2.18 s"],
      ["Whole answer, median", "6.89 s", "9.51 s", "5.37 s"],
      ["Turns with no search (3), first word", "0.95 s", "0.46 s", "0.52 s"],
    ],
    best: [true, true, true, false],
  },
  {
    label: "Neo4j query alone (median of 8 rounds, no paid API)",
    rows: [
      ["Round trip (RETURN 1)", "83 ms", "216 ms", "5 ms"],
      ["Vector leg, whole blocks back (~300 KB)", "420 ms", "1,312 ms", "60 ms"],
      ["Keyword leg, whole blocks back", "214 ms", "440 ms", "24 ms"],
    ],
    best: [true, true, true],
  },
];

export function LatencyBeforeAfterTable() {
  return (
    <Panel>
      <table className="w-full table-fixed border-collapse font-mono text-[11px] sm:text-[12.5px] tabular-nums">
        <thead>
          <tr>
            <th className="w-[31%] sm:w-[34%] border-b border-border-1" />
            {HEADS.map((h) => (
              <th
                key={h}
                className="py-2 pl-2 text-right align-bottom text-[9.5px] sm:text-[11px] font-medium leading-[1.4] text-fg-2 border-b border-border-1"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        {GROUPS.map((g) => (
          <tbody key={g.label}>
            <tr>
              <td colSpan={4} className="pt-5 pb-1">
                <Label>{g.label}</Label>
              </td>
            </tr>
            {g.rows.map((r, i) => (
              <tr key={r[0]}>
                <td className="py-2.5 pr-1 leading-[1.4] text-fg-1 border-b border-border-0">{r[0]}</td>
                <td className="py-2.5 pl-2 text-right text-fg-2 border-b border-border-0">{r[1]}</td>
                <td className="py-2.5 pl-2 text-right text-fg-2 border-b border-border-0">{r[2]}</td>
                <td
                  className={`py-2.5 pl-2 pr-1 text-right border-b border-border-0 ${
                    g.best[i] ? "bg-accent/[0.12] text-fg-0 font-semibold" : "text-fg-2"
                  }`}
                >
                  {r[3]}
                </td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
      <p className="mt-4 mb-0 font-mono text-[11px] leading-[1.6] text-fg-3">
        I kept the same LLM in every column and changed only where Neo4j runs.
      </p>
    </Panel>
  );
}

const BARS: { name: string; median: number; p90: number; best?: boolean }[] = [
  { name: "Home + Aura (2 Dec)", median: 4.29, p90: 7.58 },
  { name: "Server + Aura Singapore (3 Dec)", median: 5.31, p90: 8.59 },
  { name: "Server + Neo4j on the box (4 Dec)", median: 1.67, p90: 2.18, best: true },
];
const MAX = 9;

export function LatencyBars() {
  return (
    <Panel>
      <Label>Time to the first word of a chat answer, 14 turns that search</Label>
      <div className="mt-4 flex flex-col gap-4">
        {BARS.map((b) => (
          <div key={b.name}>
            <div className="flex flex-wrap justify-between gap-x-3 font-mono text-[12px] leading-[1.5]">
              <span className={b.best ? "text-fg-0" : "text-fg-1"}>{b.name}</span>
              <span className="text-fg-2">
                <span className="text-fg-0 font-semibold">{b.median.toFixed(2)} s</span> median ·{" "}
                {b.p90.toFixed(2)} s p90
              </span>
            </div>
            <div className="relative mt-1.5 h-6">
              <div
                className="absolute inset-y-0 left-0 rounded-sm bg-white/[0.07]"
                style={{ width: `${(b.p90 / MAX) * 100}%` }}
              />
              <div
                className={`absolute inset-y-0 left-0 rounded-sm ${b.best ? "bg-accent" : "bg-fg-3"}`}
                style={{ width: `${(b.median / MAX) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between border-t border-border-1 pt-1 font-mono text-[10px] text-fg-3">
        <span>0 s</span>
        <span>3 s</span>
        <span>6 s</span>
        <span>9 s</span>
      </div>
      <p className="mt-3 mb-0 font-mono text-[11px] leading-[1.6] text-fg-3">
        Solid bar: median. Faint bar: p90. I kept the same LLM throughout and changed only where Neo4j runs.
      </p>
    </Panel>
  );
}
