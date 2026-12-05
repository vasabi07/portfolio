import { Eyebrow } from "./eyebrow";
import { ProjectCard } from "./project-card";
import { GROUPS, PROJECTS } from "@/lib/projects";

export function WorkList() {
  return (
    <section id="work" className="px-7 pt-6 pb-12 scroll-mt-16 max-w-[1100px] mx-auto">
      <div className="flex justify-between items-baseline mb-2 border-b border-border-1 pb-3">
        <Eyebrow>THE PARTS · ONE PAGE EACH</Eyebrow>
        <span className="text-fg-3 font-mono text-[11px]">
          {String(PROJECTS.length).padStart(2, "0")} projects
        </span>
      </div>
      {GROUPS.map((g) => {
        const items = PROJECTS.filter((p) => p.group === g.id);
        if (items.length === 0) return null;
        return (
          <div key={g.id} className="mt-7 first:mt-4">
            <h2 className="m-0 font-mono text-[15px] font-medium text-fg-0">
              {g.label}
            </h2>
            <p className="mt-1 max-w-[640px] font-mono text-[12px] leading-[1.6] text-fg-3">
              {g.blurb}
            </p>
            <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {items.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
}
