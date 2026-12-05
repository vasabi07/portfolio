import { notFound } from "next/navigation";
import Link from "next/link";
import { Eyebrow } from "@/components/eyebrow";
import { StackList } from "@/components/tag";
import { FlowDiagram } from "@/components/flow-diagram";
import { SvgDiagramView } from "@/components/svg-diagram";
import { StatusBadge } from "@/components/status-badge";
import { ReplayVideo } from "@/components/replay-video";
import { NumbersSlot } from "@/components/numbers-slot";
import { Terminal } from "@/components/terminal";
import { DecisionList, LimitsList, MetricTables, StatGrid } from "@/components/project-sections";
import { ProofList } from "@/components/proof/proof-list";
import { LoopView } from "@/components/loop";
import { BriefView, Fold } from "@/components/brief-view";
import { PROJECTS, getNeighbours, getProjectBySlug } from "@/lib/projects";
import type { Point } from "@/lib/types";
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
    title: `${project.title} · Vasanthan A.`,
    description: project.summary,
  };
}

function PointGrid({ points }: { points: Point[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-7 border-t border-dashed border-border-1 pt-6">
      {points.map((f, i) => (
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
  );
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const d = getProjectBySlug(slug);
  if (!d) notFound();
  const { prev, next } = getNeighbours(slug);

  const numbers = (
    <>
        {d.stats && d.stats.length > 0 && <StatGrid stats={d.stats} />}
        {d.metrics && d.metrics.length > 0 ? (
          <div className="mt-10">
            <h3 className="mb-1.5 font-mono text-[17px] font-medium text-fg-0">
              {d.measured?.heading ?? "Before and after"}
            </h3>
            <p className="mb-6 max-w-[680px] font-mono text-[12px] leading-[1.6] text-fg-3">
              Copied from the eval reports and decision records, with the sample size.
              Highlighted rows are what runs today. Answers were graded by reading them,
              with no model judge in the pipeline.
            </p>
            <MetricTables tables={d.metrics} />
          </div>
        ) : (
          <div className={d.stats && d.stats.length > 0 ? "mt-6" : ""}>
            <NumbersSlot measured={d.measured} note={d.metricsNote} />
          </div>
        )}
    </>
  );
  const how = (
    <>
        <p className="max-w-[760px] font-mono text-[14px] leading-[1.7] text-fg-1">{d.summary}</p>

        <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 border-t border-dashed border-border-1 border-b py-[18px] gap-y-4">
          {d.facts.map((m, i) => (
            <div
              key={i}
              className={i > 0 ? "sm:border-l sm:border-dashed sm:border-border-1 sm:pl-5" : ""}
            >
              <Eyebrow>{m.label}</Eyebrow>
              <div className="mt-1.5 font-mono text-[14px] leading-[1.45] text-fg-0">{m.value}</div>
            </div>
          ))}
        </div>

        <div className="mt-6">
          <Eyebrow>STACK</Eyebrow>
          <div className="mt-2.5">
            <StackList items={d.stack} />
          </div>
        </div>

        {d.loop && (
          <div className="mt-10">
            <LoopView loop={d.loop} />
          </div>
        )}

        <div className="mt-10">
          {d.diagrams && d.diagrams.length > 0 ? (
            <div className="flex flex-col gap-10">
              {d.diagrams.map((dg, i) =>
                i === d.brief?.diagram ? null : (
                  <SvgDiagramView key={i} diagram={dg} id={`${d.id}-${i}`} />
                ),
              )}
            </div>
          ) : d.flow.lanes.length > 0 ? (
            <FlowDiagram flow={d.flow} />
          ) : null}
        </div>

        {d.callout && (
          <div className="mt-10 border border-accent/30 bg-accent/[0.05] rounded-[6px] p-5">
            <Eyebrow accent>{d.callout.title}</Eyebrow>
            <p className="mt-2 font-mono text-[14px] leading-[1.65] text-fg-1">{d.callout.body}</p>
          </div>
        )}

        {d.how.length > 0 && (
          <div className="mt-10">
            <PointGrid points={d.how} />
          </div>
        )}
    </>
  );
  const limits = d.limits && d.limits.length > 0 && (
        <div className="mt-12 border border-border-1 bg-bg-1 rounded-[6px] p-5">
          <Eyebrow>WHAT IT CANNOT DO YET</Eyebrow>
          <div className="mt-3">
            <LimitsList items={d.limits} />
          </div>
        </div>
      );

  return (
    <div className="px-7 pt-10 pb-20 max-w-[1100px] mx-auto">
      <Link
        href="/#work"
        className="text-fg-2 font-mono text-[12px] mb-8 inline-block whitespace-nowrap no-underline hover:text-fg-0 border-none transition-colors duration-[120ms]"
      >
        &larr; all work
      </Link>

      <div className="flex items-baseline gap-3 mb-2">
        <span className="text-fg-3 font-mono text-[13px]">{d.num}</span>
        <Eyebrow accent>{d.eyebrow}</Eyebrow>
      </div>

      <h1
        className="mt-2 font-mono font-medium text-fg-0 leading-[1.05] text-[32px] md:text-[54px]"
        style={{ letterSpacing: "-0.03em" }}
      >
        <span className="text-fg-3">{d.mark} </span>
        {d.title}
      </h1>

      <p className="mt-5 max-w-[760px] font-mono text-[16px] md:text-[18px] leading-[1.55] text-fg-0">
        {d.blurb}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <StatusBadge status={d.status} />
        <span className="font-mono text-[12px] leading-[1.55] text-fg-2">{d.statusNote}</span>
      </div>

      {d.stub ? (
        <p className="mt-8 max-w-[760px] font-mono text-[14px] leading-[1.7] text-fg-1">{d.summary}</p>
      ) : d.brief ? (
        <>
      {d.modes && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3">
          {d.modes.map((m) => (
            <div key={m.name} className="border border-border-1 bg-bg-1 rounded-[6px] p-4">
              <Eyebrow accent>{m.name}</Eyebrow>
              <p className="mt-2 m-0 font-mono text-[13px] leading-[1.65] text-fg-1">{m.body}</p>
            </div>
          ))}
        </div>
      )}

          <BriefView project={d} brief={d.brief} />
          <div className="mt-14 border-t border-border-1">
            {d.shots && d.shots.some((_, i) => i !== d.brief?.shot) && (
              <Fold title="More proof" note={d.brief.proofNote ?? "captures and charts"}>
                <ProofList shots={d.shots.filter((_, i) => i !== d.brief?.shot)} />
              </Fold>
            )}
            <Fold title="All the numbers" note="before and after, with sample sizes">
              {numbers}
            </Fold>
            <Fold title="How I built it" note="the flow, the other diagrams, the parts">
              {how}
            </Fold>
            {d.decisions && (
              <Fold title="Every decision" note={`${d.decisions.length} decision records`}>
                <DecisionList decisions={d.decisions} />
              </Fold>
            )}
            <Fold title="What broke, and the limits" note="every incident, and what it cannot do yet">
              <PointGrid points={d.lessons} />
              {limits}
            </Fold>
          </div>
        </>
      ) : (
        <>
      {d.modes && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3">
          {d.modes.map((m) => (
            <div key={m.name} className="border border-border-1 bg-bg-1 rounded-[6px] p-4">
              <Eyebrow accent>{m.name}</Eyebrow>
              <p className="mt-2 m-0 font-mono text-[13px] leading-[1.65] text-fg-1">{m.body}</p>
            </div>
          ))}
        </div>
      )}

      {((d.shots && d.shots.length > 0) || d.replays) && (
        <section className="mt-10">
          <h2 className="mb-1.5 font-mono text-[22px] font-medium text-fg-0">See it running</h2>
          <p className="mb-6 max-w-[680px] font-mono text-[12px] leading-[1.6] text-fg-3">
            {d.replays ? "Short replays rebuilt from real sessions, then captures" : "Captures"} from
            the running system and charts drawn from real runs. Tap a capture to open it
            full size.
          </p>
          {d.replays && (
            <div className="mb-12 flex flex-col gap-10">
              {d.replays.map((r) => (
                <ReplayVideo key={r.src} replay={r} />
              ))}
            </div>
          )}
          {d.shots && <ProofList shots={d.shots} />}
        </section>
      )}

      <section className="mt-14">
        <h2 className="mb-4 font-mono text-[22px] font-medium text-fg-0">The numbers</h2>
        {numbers}
      </section>

      <section className="mt-14">
        <h2 className="mb-4 font-mono text-[22px] font-medium text-fg-0">How I built it</h2>
        {how}
      </section>

      {d.decisions && d.decisions.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-1.5 font-mono text-[22px] font-medium text-fg-0">
            Decisions, and why
          </h2>
          <p className="mb-5 max-w-[680px] font-mono text-[12px] leading-[1.6] text-fg-3">
            Each one is written down with the options turned down and the evidence. The
            tags on the left are the decision records (ADRs) in the repo.
          </p>
          <DecisionList decisions={d.decisions} />
        </section>
      )}

      <section className="mt-14">
        <h2 className="mb-5 font-mono text-[22px] font-medium text-fg-0">
          What broke, and the fix
        </h2>
        <PointGrid points={d.lessons} />
      </section>

      {limits}

      {d.commands && (
        <div className="mt-12">
          <h2 className="mb-4 font-mono text-[22px] font-medium text-fg-0">{d.commands.heading}</h2>
          <Terminal lines={d.commands.lines} />
        </div>
      )}
        </>
      )}

      <nav
        aria-label="More projects"
        className="mt-16 grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-dashed border-border-1 pt-6"
      >
        <div>
          {prev && (
            <Link
              href={`/work/${prev.id}`}
              className="block no-underline text-fg-2 hover:text-fg-0 border-none"
            >
              <div className="font-mono text-[11px] text-fg-3">&larr; previous</div>
              <div className="mt-1 font-mono text-[14px] text-fg-0">{prev.title}</div>
            </Link>
          )}
        </div>
        <div className="sm:text-right">
          {next && (
            <Link
              href={`/work/${next.id}`}
              className="block no-underline text-fg-2 hover:text-fg-0 border-none"
            >
              <div className="font-mono text-[11px] text-fg-3">next &rarr;</div>
              <div className="mt-1 font-mono text-[14px] text-fg-0">{next.title}</div>
            </Link>
          )}
        </div>
      </nav>
    </div>
  );
}
