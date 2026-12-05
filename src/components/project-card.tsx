import Link from "next/link";
import { StatusBadge } from "./status-badge";
import type { Project } from "@/lib/types";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      href={`/work/${project.id}`}
      className="group flex flex-col border border-border-0 bg-bg-1 hover:border-border-2 rounded-[6px] px-4 py-3 no-underline transition-colors duration-[120ms]"
    >
      <div className="flex items-baseline gap-2">
        <span className="font-mono text-[12px] text-fg-3">{project.mark}</span>
        <h3 className="m-0 font-mono text-[14.5px] font-medium text-fg-0">{project.title}</h3>
        <StatusBadge status={project.status} />
        <span className="ml-auto font-mono text-[14px] text-fg-3 group-hover:text-accent">&rarr;</span>
      </div>
      <p className="mt-1.5 mb-0 font-mono text-[12px] leading-[1.55] text-fg-2 line-clamp-2">
        {project.blurb}
      </p>
    </Link>
  );
}
