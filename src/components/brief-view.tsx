import type { ReactNode } from "react";
import { ReplayVideo } from "./replay-video";
import { StatGrid } from "./project-sections";
import { SvgDiagramView } from "./svg-diagram";
import { ProofList } from "./proof/proof-list";
import type { Brief, Project } from "@/lib/types";

// What a reader gets without opening anything: the replays, three numbers, one
// diagram and three things worth talking about.
export function BriefView({ project, brief }: { project: Project; brief: Brief }) {
  const replays = project.replays ?? [];
  const diagram = project.diagrams?.[brief.diagram];
  const shot = brief.shot === undefined ? undefined : project.shots?.[brief.shot];
  return (
    <>
      {replays.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-1.5 font-mono text-[22px] font-medium text-fg-0">See it running</h2>
          <p className="mb-5 max-w-[760px] font-mono text-[12px] leading-[1.6] text-fg-3">
            {replays[0].caption}
          </p>
          <div
            className={`grid grid-cols-1 gap-x-4 gap-y-8 ${replays.length > 1 ? "lg:grid-cols-2" : ""}`}
          >
            {replays.map((r) => (
              <ReplayVideo key={r.src} replay={{ ...r, caption: "" }} />
            ))}
          </div>
        </section>
      )}

      {replays.length === 0 && shot && (
        <section className="mt-10">
          <h2 className="mb-5 font-mono text-[22px] font-medium text-fg-0">See it running</h2>
          <ProofList shots={[shot]} />
        </section>
      )}

      {brief.stats.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 font-mono text-[22px] font-medium text-fg-0">The numbers</h2>
          <StatGrid stats={brief.stats} />
        </section>
      )}

      <section className="mt-12">
        <h2 className="mb-5 font-mono text-[22px] font-medium text-fg-0">Three things worth knowing</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {brief.points.map((p) => (
            <div key={p.title} className="border border-border-0 bg-bg-1 rounded-[6px] p-4">
              <h3 className="m-0 font-mono text-[14px] font-medium leading-[1.45] text-fg-0">{p.title}</h3>
              <p className="mt-2 mb-0 font-mono text-[12.5px] leading-[1.65] text-fg-1">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      {diagram && (
        <section className="mt-12">
          <SvgDiagramView diagram={diagram} id={`${project.id}-${brief.diagram}`} />
        </section>
      )}
    </>
  );
}

// A closed section the reader opens if they want the depth.
export function Fold({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <details className="group border-b border-border-1">
      <summary className="flex cursor-pointer list-none items-baseline gap-3 py-4 [&::-webkit-details-marker]:hidden">
        <span className="font-mono text-[14px] text-accent group-open:rotate-90 transition-transform">&rsaquo;</span>
        <span className="font-mono text-[16px] font-medium text-fg-0">{title}</span>
        <span className="font-mono text-[11.5px] text-fg-3">{note}</span>
      </summary>
      <div className="pb-8 pt-2">{children}</div>
    </details>
  );
}
