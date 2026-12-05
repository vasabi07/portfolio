"use client";

import Link from "next/link";
import { StackList } from "./tag";
import { StatusBadge } from "./status-badge";
import type { Project } from "@/lib/types";

export function ProjectRow({ project }: { project: Project }) {
  return (
    <Link
      href={`/work/${project.id}`}
      className="group grid grid-cols-[28px_minmax(0,1fr)_20px] md:grid-cols-[32px_minmax(0,1fr)_230px_90px_20px] gap-x-4 md:gap-x-5 gap-y-2 items-center py-[22px] border-b border-dashed border-border-1 no-underline cursor-pointer"
    >
      <div className="text-fg-3 group-hover:text-accent font-mono text-[13px] transition-colors duration-[120ms]">
        {project.num}
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <span className="text-fg-3 font-mono text-[13px]">{project.mark}</span>
          <h3
            className="m-0 font-mono text-[18px] md:text-[20px] font-medium text-fg-0"
            style={{ letterSpacing: "-0.01em" }}
          >
            {project.title}
          </h3>
          <span className="md:hidden">
            <StatusBadge status={project.status} />
          </span>
        </div>
        <p className="mt-1.5 text-fg-2 font-mono text-[13px] leading-[1.55]">
          {project.blurb}
        </p>
      </div>
      <div className="hidden md:block">
        <StackList items={project.tags} />
      </div>
      <div className="hidden md:block text-right">
        <StatusBadge status={project.status} />
      </div>
      <div className="text-fg-3 group-hover:text-accent font-mono text-[16px] text-right transition-all duration-[120ms] group-hover:translate-x-1">
        &rarr;
      </div>
    </Link>
  );
}
