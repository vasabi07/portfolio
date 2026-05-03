"use client";

import Link from "next/link";
import { StackList } from "./tag";
import type { Project } from "@/lib/projects";

export function ProjectRow({ project }: { project: Project }) {
  return (
    <Link
      href={`/work/${project.id}`}
      className="group grid grid-cols-[32px_minmax(0,1fr)_200px_90px_20px] gap-5 items-center py-[22px] border-b border-dashed border-border-1 no-underline cursor-pointer"
    >
      <div className="text-fg-3 group-hover:text-accent font-mono text-[13px] transition-colors duration-[120ms]">
        {project.num}
      </div>
      <div className="min-w-0">
        <div className="flex items-baseline gap-2.5 whitespace-nowrap">
          <span className="text-fg-3 font-mono text-[13px]">
            {project.mark}
          </span>
          <h3
            className="m-0 font-mono text-[20px] font-medium text-fg-0 whitespace-nowrap"
            style={{ letterSpacing: "-0.01em" }}
          >
            {project.title}
          </h3>
        </div>
        <p className="mt-1.5 text-fg-2 font-mono text-[13px] leading-[1.55]">
          {project.blurb}
        </p>
      </div>
      <StackList items={project.tags} />
      <div className="text-ok font-mono text-[12px] text-right">
        {project.latencyLabel}
      </div>
      <div className="text-fg-3 group-hover:text-accent font-mono text-[16px] text-right transition-all duration-[120ms] group-hover:translate-x-1">
        &rarr;
      </div>
    </Link>
  );
}
