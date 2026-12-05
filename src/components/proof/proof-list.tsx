import fs from "node:fs";
import path from "node:path";
import { Eyebrow } from "../eyebrow";
import { LIVE } from "./registry";
import type { Shot } from "@/lib/types";

function shotExists(file: string): boolean {
  try {
    return fs.existsSync(path.join(process.cwd(), "public", file));
  } catch {
    return false;
  }
}

// A capture with numbered markers placed over it (percent positions) and the
// explanations as a numbered list below, so it reads at phone width.
function Capture({ shot }: { shot: Shot & { file: string } }) {
  return (
    <div style={{ maxWidth: shot.width ?? 920 }}>
      <a
        href={shot.file}
        target="_blank"
        rel="noopener"
        className="group relative block border-none no-underline"
        aria-label={`${shot.title}: open full size`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={shot.file}
          alt={shot.title}
          loading="lazy"
          className="block w-full rounded-[6px] border border-border-0 bg-bg-code"
        />
        {shot.notes?.map((n, i) => (
          <span
            key={i}
            aria-hidden
            className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-[18px] h-[18px] md:w-7 md:h-7 rounded-full bg-accent text-white font-mono text-[10px] md:text-[13px] font-semibold ring-1 md:ring-2 ring-white/80"
            style={{ left: `${n.x}%`, top: `${n.y}%` }}
          >
            {i + 1}
          </span>
        ))}
        <span className="hidden sm:inline absolute right-2 bottom-2 rounded-sm bg-bg-0/80 px-2 py-1 font-mono text-[10px] text-fg-1 opacity-90 group-hover:opacity-100">
          open full size &#8599;
        </span>
      </a>
      {shot.notes && shot.notes.length > 0 && (
        <ol className="mt-4 m-0 p-0 list-none flex flex-col gap-3">
          {shot.notes.map((n, i) => (
            <li key={i} className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-2.5">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-accent text-white font-mono text-[12px] font-semibold">
                {i + 1}
              </span>
              <div>
                <div className="font-mono text-[13px] font-medium text-fg-0 leading-[1.5]">{n.head}</div>
                <div className="mt-0.5 font-mono text-[12.5px] leading-[1.6] text-fg-1">{n.text}</div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function Placeholder({ shot }: { shot: Shot }) {
  return (
    <div className="rounded-[6px] border border-dashed border-warn/50 bg-warn/[0.03] p-4 flex flex-col gap-2">
      <Eyebrow>SCREENSHOT · TO ADD</Eyebrow>
      {shot.file && (
        <div className="font-mono text-[10px] text-fg-3 break-all">add file: public{shot.file}</div>
      )}
    </div>
  );
}

// Proof, full width, one item per row.
export function ProofList({ shots }: { shots: Shot[] }) {
  return (
    <div className="flex flex-col gap-12">
      {shots.map((s, i) => {
        const Live = s.live ? LIVE[s.live] : undefined;
        const present = !Live && s.file ? shotExists(s.file) : false;
        return (
          <figure key={i} className="m-0">
            <figcaption className="mb-3">
              <h3 className="m-0 font-mono text-[15px] md:text-[16px] font-medium text-fg-0 leading-[1.4]">
                {s.title}
              </h3>
              <p className="mt-1 max-w-[760px] font-mono text-[12.5px] leading-[1.6] text-fg-2">
                {s.caption}
              </p>
            </figcaption>
            {Live ? (
              <Live />
            ) : present && s.file ? (
              <Capture shot={{ ...s, file: s.file }} />
            ) : (
              <Placeholder shot={s} />
            )}
            {s.source && (
              <p className="mt-3 font-mono text-[10.5px] leading-[1.55] text-fg-3 [overflow-wrap:anywhere]">source: {s.source}</p>
            )}
          </figure>
        );
      })}
    </div>
  );
}
