import { Eyebrow } from "./eyebrow";
import { SvgDiagramView } from "./svg-diagram";
import { PRINCIPLES, STORES, SYSTEM_MAP, TRADEOFFS } from "@/lib/architecture";

// The system map and what used to live on /architecture.
export function ArchitectureSection() {
  return (
    <section id="architecture" className="px-7 pt-6 pb-12 max-w-[1100px] mx-auto scroll-mt-16">
      <div className="flex justify-between items-baseline mb-5 border-b border-border-1 pb-3">
        <Eyebrow>SYSTEM MAP · VOXAM</Eyebrow>
        <span className="text-fg-3 font-mono text-[11px] sm:hidden">scroll sideways &rarr;</span>
      </div>
      <SvgDiagramView diagram={SYSTEM_MAP} id="system-map" />

      <h2 className="mt-12 mb-3 font-mono text-[18px] font-medium text-fg-0">
        Where I keep what: four stores, four jobs
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {STORES.map((s) => (
          <div key={s.name} className="border border-border-0 bg-bg-1 rounded-[6px] p-4">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-[14px] font-medium text-fg-0">{s.name}</span>
              <span className="font-mono text-[11px] text-fg-3">{s.role}</span>
            </div>
            <p className="mt-1.5 m-0 font-mono text-[12px] leading-[1.6] text-fg-1">{s.holds}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-12 mb-3 font-mono text-[18px] font-medium text-fg-0">Rules I build by</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5 border-t border-dashed border-border-1 pt-5">
        {PRINCIPLES.map((p) => (
          <div key={p.title}>
            <h3 className="m-0 font-mono text-[14px] font-medium text-fg-0">{p.title}</h3>
            <p className="mt-1 font-mono text-[12px] leading-[1.6] text-fg-1">{p.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 border border-accent/30 bg-accent/[0.05] rounded-[6px] p-5">
        <Eyebrow accent>TRADE-OFFS I ACCEPTED</Eyebrow>
        <ul className="mt-3 m-0 pl-5 list-disc flex flex-col gap-2 font-mono text-[12px] leading-[1.65] text-fg-1">
          {TRADEOFFS.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
