import { Eyebrow } from "./eyebrow";
import { ProjectRow } from "./project-row";
import { GROUPS, PROJECTS } from "@/lib/projects";

export function WorkList() {
  return (
    <section id="work" className="px-7 pt-6 pb-12 scroll-mt-16 max-w-[1100px] mx-auto">
      <div className="flex justify-between items-baseline mb-2 border-b border-border-1 pb-3">
        <Eyebrow>THE AGENTS · ONE PAGE EACH</Eyebrow>
        <span className="text-fg-3 font-mono text-[11px]">
          {String(PROJECTS.length).padStart(2, "0")} projects
        </span>
      </div>
      {GROUPS.map((g) => {
        const items = PROJECTS.filter((p) => p.group === g.id);
        if (items.length === 0) return null;
        return (
          <div key={g.id} className="mt-9 first:mt-6">
            <h2 className="m-0 font-mono text-[15px] font-medium text-fg-0">
              {g.label}
            </h2>
            <p className="mt-1 max-w-[640px] font-mono text-[12px] leading-[1.6] text-fg-3">
              {g.blurb}
            </p>
            <div className="mt-2 border-t border-dashed border-border-1">
              {items.map((p) => (
                <ProjectRow key={p.id} project={p} />
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
}
