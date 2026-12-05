import Link from "next/link";
import type { Metadata } from "next";
import { Eyebrow } from "@/components/eyebrow";
import { FlowDiagram } from "@/components/flow-diagram";
import { ARCH_FLOW, PRINCIPLES, STORES, TRADEOFFS } from "@/lib/architecture";
import { GROUPS, PROJECTS } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Architecture · Vasanthan A.",
  description:
    "How the VOXAM platform fits together: services, four data stores, the agents, and the design rules behind them.",
};

export default function ArchitecturePage() {
  const platform = PROJECTS.filter((p) => p.group === "platform" || p.group === "production");
  return (
    <div className="px-7 pt-10 pb-20 max-w-[1100px] mx-auto">
      <Link
        href="/"
        className="text-fg-2 font-mono text-[12px] mb-8 inline-block whitespace-nowrap no-underline hover:text-fg-0 border-none transition-colors duration-[120ms]"
      >
        &larr; home
      </Link>

      <Eyebrow accent>SYSTEM · VOXAM</Eyebrow>
      <h1
        className="mt-3 font-mono font-medium text-fg-0 leading-[1.05] text-[32px] md:text-[54px]"
        style={{ letterSpacing: "-0.03em" }}
      >
        Architecture
      </h1>
      <p className="mt-5 max-w-[680px] font-mono text-[15px] leading-[1.65] text-fg-1">
        {GROUPS[0].blurb} This page is the map. Each agent has its own page with
        a diagram, the design decisions and the incidents behind them.
      </p>

      <div className="mt-12">
        <h2 className="mb-4 font-mono text-[22px] font-medium text-fg-0">
          Services
        </h2>
        <FlowDiagram flow={ARCH_FLOW} />
      </div>

      <div className="mt-12">
        <h2 className="mb-4 font-mono text-[22px] font-medium text-fg-0">
          Four data stores, four jobs
        </h2>
        <div className="border-t border-dashed border-border-1">
          {STORES.map((s) => (
            <div
              key={s.name}
              className="grid grid-cols-1 md:grid-cols-[180px_minmax(0,1fr)] gap-x-6 gap-y-1 py-5 border-b border-dashed border-border-1"
            >
              <div>
                <div className="font-mono text-[15px] font-medium text-fg-0">
                  {s.name}
                </div>
                <div className="font-mono text-[11px] text-fg-3">{s.role}</div>
              </div>
              <p className="m-0 font-mono text-[13px] leading-[1.65] text-fg-1">
                {s.holds}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-12">
        <h2 className="mb-5 font-mono text-[22px] font-medium text-fg-0">
          The agents, and how it runs
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {platform.map((p) => (
            <Link
              key={p.id}
              href={`/work/${p.id}`}
              className="block no-underline border border-border-0 bg-bg-1 hover:border-border-2 rounded-[6px] p-4 transition-colors duration-[120ms]"
            >
              <div className="font-mono text-[11px] text-fg-3">
                {p.num} &middot; {p.mark}
              </div>
              <div className="mt-1 font-mono text-[15px] text-fg-0">{p.title}</div>
              <div className="mt-1.5 font-mono text-[12px] leading-[1.55] text-fg-2">
                {p.blurb}
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-12">
        <h2 className="mb-5 font-mono text-[22px] font-medium text-fg-0">
          Design rules
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-7 border-t border-dashed border-border-1 pt-6">
          {PRINCIPLES.map((p) => (
            <div key={p.title}>
              <h3 className="font-mono text-[15px] font-medium text-fg-0">
                {p.title}
              </h3>
              <p className="mt-1.5 font-mono text-[13px] leading-[1.65] text-fg-1">
                {p.body}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-12 border border-accent/30 bg-accent/[0.05] rounded-[6px] p-5">
        <Eyebrow accent>KNOWN TRADE-OFFS</Eyebrow>
        <ul className="mt-3 m-0 pl-5 list-disc flex flex-col gap-2 font-mono text-[13px] leading-[1.65] text-fg-1">
          {TRADEOFFS.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
