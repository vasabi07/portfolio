import { Eyebrow } from "./eyebrow";
import { ProjectRow } from "./project-row";
import { PROJECTS } from "@/lib/projects";

export function WorkList() {
  return (
    <section id="work" className="px-7 pt-10 pb-20 max-w-[1100px] mx-auto">
      <div className="flex justify-between items-baseline mb-2 border-b border-border-1 pb-3">
        <Eyebrow>SELECTED WORK &middot; 2024&ndash;26</Eyebrow>
        <span className="text-fg-3 font-mono text-[11px]">
          05 projects
        </span>
      </div>
      <div>
        {PROJECTS.map((p) => (
          <ProjectRow key={p.id} project={p} />
        ))}
      </div>
    </section>
  );
}
