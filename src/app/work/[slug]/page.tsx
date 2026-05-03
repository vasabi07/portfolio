import { notFound } from "next/navigation";
import Link from "next/link";
import { Eyebrow } from "@/components/eyebrow";
import { StackList } from "@/components/tag";
import { ArchDiagram } from "@/components/arch-diagram";
import { LatencyTable } from "@/components/latency-table";
import { Terminal } from "@/components/terminal";
import { Button } from "@/components/button";
import { PROJECTS, getProjectBySlug } from "@/lib/projects";
import type { Metadata } from "next";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};
  return {
    title: `${project.title} — Vasanthan A.`,
    description: project.summary,
  };
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const d = getProjectBySlug(slug);
  if (!d) notFound();

  return (
    <div className="px-7 pt-10 pb-20 max-w-[1100px] mx-auto">
      <Link
        href="/#work"
        className="text-fg-2 font-mono text-[12px] mb-8 inline-block whitespace-nowrap no-underline hover:text-fg-0 border-none transition-colors duration-[120ms]"
      >
        &larr; back to work
      </Link>

      <div className="flex items-baseline gap-3 mb-2">
        <span className="text-fg-3 font-mono text-[13px]">{d.num}</span>
        <Eyebrow accent>{d.eyebrow}</Eyebrow>
      </div>

      <h1
        className="mt-2 font-mono font-medium text-fg-0 leading-[1.05]"
        style={{ fontSize: "54px", letterSpacing: "-0.03em" }}
      >
        <span className="text-fg-3">{d.mark} </span>
        {d.title}
      </h1>

      <p className="mt-5 max-w-[680px] font-mono text-[15px] leading-[1.65] text-fg-1">
        {d.summary}
      </p>

      {/* Metrics strip */}
      <div className="mt-7 grid grid-cols-3 border-t border-dashed border-border-1 border-b py-[18px]">
        {d.metrics.map((m, i) => (
          <div
            key={i}
            className={i > 0 ? "border-l border-dashed border-border-1 pl-5" : ""}
          >
            <Eyebrow>{m.label}</Eyebrow>
            <div
              className="mt-1.5 font-mono text-[28px] font-medium text-fg-0"
              style={{ letterSpacing: "-0.02em" }}
            >
              {m.value}
            </div>
          </div>
        ))}
      </div>

      {/* Stack */}
      <div className="mt-6">
        <Eyebrow>STACK</Eyebrow>
        <div className="mt-2.5">
          <StackList items={d.stack} />
        </div>
      </div>

      {/* Architecture */}
      <div className="mt-12">
        <h2 className="mb-4 font-mono text-[22px] font-medium text-fg-0">
          Architecture
        </h2>
        <ArchDiagram {...d.diagram} />
      </div>

      {/* Audit callout */}
      {d.callout && (
        <div className="mt-10 border border-accent/30 bg-accent/[0.05] rounded-[6px] p-5">
          <Eyebrow accent>{d.callout.title}</Eyebrow>
          <p className="mt-2 font-mono text-[14px] leading-[1.65] text-fg-1">
            {d.callout.body}
          </p>
        </div>
      )}

      {/* Latency */}
      <div className="mt-12">
        <h2 className="mb-4 font-mono text-[22px] font-medium text-fg-0">
          {d.latencyHeading || "Latency vs. providers"}
        </h2>
        <LatencyTable rows={d.latency.rows} caption={d.latency.caption} headers={d.latency.headers} />
      </div>

      {/* Features */}
      {d.features && d.features.length > 0 && (
        <div className="mt-12">
          <h2 className="mb-5 font-mono text-[22px] font-medium text-fg-0">
            What it does
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-7 border-t border-dashed border-border-1 pt-6">
            {d.features.map((f, i) => (
              <div key={i}>
                <Eyebrow>{f.eyebrow}</Eyebrow>
                <h3 className="mt-1.5 font-mono text-[16px] font-medium text-fg-0">
                  {f.title}
                </h3>
                <p className="mt-1.5 font-mono text-[13px] leading-[1.65] text-fg-1">
                  {f.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Terminal */}
      <div className="mt-12">
        <h2 className="mb-4 font-mono text-[22px] font-medium text-fg-0">
          Try it
        </h2>
        <Terminal lines={d.terminal} />
      </div>

      {/* Action buttons */}
      <div className="mt-12 flex gap-2.5">
        <Button variant="primary" arrow="external">
          view repo
        </Button>
        <Button variant="secondary" arrow="external">
          demo
        </Button>
      </div>
    </div>
  );
}
