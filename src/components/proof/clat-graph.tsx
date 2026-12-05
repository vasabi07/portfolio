import data from "@/lib/data/proof/clat-graph.json";
import { Label, Panel, Stats } from "./frame";
import { Branch, GraphNode } from "./graph-tree";

// Drawn from the hand-curated batch files that the generator loads into Neo4j
// (python/scripts/clat_legal_reasoning_batch1-9.json). One section opened out.
function Concept({ name }: { name: string }) {
  return (
    <span className="rounded-sm border border-ok/40 bg-ok/[0.05] px-2 py-1 font-mono text-[11.5px] leading-[1.4] text-fg-0">
      {name}
    </span>
  );
}

export function ClatGraph() {
  const s = data.stats;
  return (
    <Panel>
      <Stats
        items={[
          { value: String(s.passages), label: "curated passages" },
          { value: String(s.questions), label: "questions" },
          { value: String(s.concepts), label: "concepts taught" },
          { value: String(s.prerequisites), label: "hand-written prerequisite pairs" },
          { value: String(s.chapters), label: `chapters, ${s.sections} sections` },
        ]}
      />
      <div className="mt-6">
        <GraphNode kind="Document" tone="doc" title="CLAT UG - Legal Reasoning" />
        <Branch rel="HAS_CHAPTER">
          <GraphNode kind="Chapter" title="Constitutional Law" />
          <Branch rel="HAS_SECTION">
            <GraphNode kind="Section" title="Fundamental Rights" />
            <Branch rel={`CONTAINS (${data.passages.length} of ${data.passagesInSection} passages shown)`}>
              {data.passages.map((p, i) => (
                <div key={p.id} className="rounded-sm border border-warn/40 bg-warn/[0.03] p-2.5 max-w-[760px]">
                  <Label>
                    ContentBlock · passage {p.id} · {p.questions} questions
                  </Label>
                  {i === 0 && (
                    <p className="mt-1.5 mb-0 font-mono text-[12px] leading-[1.55] text-fg-2">
                      &ldquo;{data.sample.passage} …&rdquo;
                    </p>
                  )}
                  <div className="mt-2 flex flex-col gap-1.5">
                    {p.requires.map(([a, b]) => (
                      <div key={a} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <Concept name={a} />
                        <span className="font-mono text-[10px] text-accent whitespace-nowrap">REQUIRES →</span>
                        <Concept name={b} />
                      </div>
                    ))}
                  </div>
                  {i === 0 && (
                    <div className="mt-2.5">
                      <GraphNode
                        kind="Question"
                        tone="q"
                        title={`${data.sample.question} (TESTS: ${data.sample.tests.join(", ")})`}
                      />
                    </div>
                  )}
                </div>
              ))}
            </Branch>
            <div className="font-mono text-[11.5px] text-fg-3">+ {data.otherSections} more sections</div>
          </Branch>
          <div className="flex flex-wrap gap-1.5">
            {data.chapters.slice(1).map((c) => (
              <GraphNode key={c} kind="Chapter" title={c} compact />
            ))}
          </div>
        </Branch>
      </div>
      <p className="mt-4 mb-0 font-mono text-[11px] leading-[1.6] text-fg-3">
        Each ContentBlock TEACHES the concepts shown on it. Concepts and prerequisites are written
        by hand with each batch; nothing here is extracted by a model.
      </p>
    </Panel>
  );
}
