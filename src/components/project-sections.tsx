import fs from "node:fs";
import path from "node:path";
import { Eyebrow } from "./eyebrow";
import type { Decision, MetricTable, Shot, Stat } from "@/lib/types";

// Headline numbers. Each tile names its source so a reader can check it.
export function StatGrid({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {stats.map((s, i) => (
        <div
          key={i}
          className="border border-border-0 bg-bg-1 rounded-[6px] p-4 flex flex-col"
        >
          <div
            className="font-mono text-[24px] md:text-[26px] font-medium text-fg-0 leading-[1.15]"
            style={{ letterSpacing: "-0.02em" }}
          >
            {s.value}
          </div>
          <div className="mt-2 font-mono text-[12px] leading-[1.55] text-fg-1">
            {s.label}
          </div>
          <div className="mt-auto pt-3 font-mono text-[10px] leading-[1.5] text-fg-3">
            source: {s.source}
          </div>
        </div>
      ))}
    </div>
  );
}

// Before/after tables. The highlighted row is the setting that shipped.
export function MetricTables({ tables }: { tables: MetricTable[] }) {
  return (
    <div className="flex flex-col gap-10">
      {tables.map((t, ti) => (
        <div key={ti}>
          <h3 className="font-mono text-[15px] font-medium text-fg-0">{t.heading}</h3>
          {t.caption && (
            <p className="mt-1.5 max-w-[760px] font-mono text-[12px] leading-[1.6] text-fg-2">
              {t.caption}
            </p>
          )}
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse font-mono text-[12px]">
              <thead>
                <tr>
                  {t.headers.map((h, i) => (
                    <th
                      key={i}
                      className={`py-2 px-2.5 text-fg-3 text-[10px] font-medium uppercase border-b border-border-1 align-bottom ${
                        i === 0 ? "text-left" : "text-right"
                      }`}
                      style={{ letterSpacing: "0.1em" }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {t.rows.map((r, ri) => (
                  <tr key={ri} className={r.best ? "bg-ok/[0.05]" : undefined}>
                    {r.cells.map((c, ci) => (
                      <td
                        key={ci}
                        className={`py-2.5 px-2.5 border-b border-dashed border-border-0 align-top ${
                          ci === 0
                            ? "text-left text-fg-0 min-w-[200px]"
                            : `text-right whitespace-nowrap ${
                                r.best ? "text-ok font-medium" : "text-fg-1"
                              }`
                        }`}
                      >
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {t.caveat && (
            <p className="mt-2.5 max-w-[760px] font-mono text-[11px] leading-[1.6] text-warn/90">
              caveat: {t.caveat}
            </p>
          )}
          <p className="mt-1.5 font-mono text-[10px] leading-[1.5] text-fg-3">
            source: {t.source}
          </p>
        </div>
      ))}
    </div>
  );
}

// Design decisions, one row per decision record.
export function DecisionList({ decisions }: { decisions: Decision[] }) {
  return (
    <div className="border-t border-dashed border-border-1">
      {decisions.map((d, i) => (
        <div
          key={i}
          className="grid grid-cols-1 md:grid-cols-[120px_minmax(0,1fr)] gap-x-6 gap-y-1.5 py-5 border-b border-dashed border-border-1"
        >
          <div>
            <span className="inline-block font-mono text-[11px] px-2 py-[2px] rounded-sm border border-accent/40 text-accent bg-accent/[0.06] whitespace-nowrap">
              {d.ref}
            </span>
            {d.status && (
              <div className="mt-1.5 font-mono text-[10px] text-fg-3">{d.status}</div>
            )}
          </div>
          <div>
            <h3 className="m-0 font-mono text-[14px] font-medium text-fg-0 leading-[1.45]">
              {d.title}
            </h3>
            <p className="mt-1.5 font-mono text-[13px] leading-[1.65] text-fg-1">{d.why}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function shotExists(file: string): boolean {
  try {
    return fs.existsSync(path.join(process.cwd(), "public", file));
  } catch {
    return false;
  }
}

// Proof screenshots. A file present under public/ is shown; a missing one is a
// clearly marked placeholder that says exactly which file to add.
export function ShotGrid({ shots }: { shots: Shot[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {shots.map((s, i) => {
        const present = shotExists(s.file);
        return (
          <figure key={i} className="m-0">
            {present ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={s.file}
                alt={s.title}
                loading="lazy"
                className="w-full rounded-[6px] border border-border-0 bg-bg-code"
              />
            ) : (
              <div className="aspect-video rounded-[6px] border border-dashed border-warn/50 bg-warn/[0.03] p-4 flex flex-col justify-between">
                <Eyebrow>SCREENSHOT · TO ADD</Eyebrow>
                <div className="font-mono text-[13px] leading-[1.5] text-fg-1">{s.title}</div>
                <div className="font-mono text-[10px] text-fg-3 break-all">
                  add file: public{s.file}
                </div>
              </div>
            )}
            <figcaption className="mt-2 font-mono text-[12px] leading-[1.55] text-fg-2">
              {present && <span className="text-fg-0">{s.title}. </span>}
              {s.caption}
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}

export function LimitsList({ items }: { items: string[] }) {
  return (
    <ul className="m-0 pl-5 list-disc flex flex-col gap-2 font-mono text-[13px] leading-[1.65] text-fg-1 marker:text-fg-3">
      {items.map((t, i) => (
        <li key={i}>{t}</li>
      ))}
    </ul>
  );
}
