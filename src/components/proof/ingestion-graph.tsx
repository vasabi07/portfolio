import { Label, Panel, Stats } from "./frame";
import { GraphNode, Branch } from "./graph-tree";

// Queried from the production Neo4j on 5 December 2026: document a9fc82eb
// (NCERT Science, "Control and Coordination"), ingested 24 November 2026.
// Names are as stored.
const SECTIONS = [
  "Control and Coordination",
  "6.1 ANIMALS – NERVOUS SYSTEM",
  "6.1.1 What happens in Reflex Actions?",
  "6.1.2 Human Brain",
  "6.1.3 How are these Tissues protected?",
  "6.1.4 How does the Nervous Tissue cause Action?",
  "6.2 COORDINATION IN PLANTS",
  "6.2.1 Immediate Response to Stimulus",
  "6.2.2 Movement Due to Growth",
  "6.3 HORMONES IN ANIMALS",
];
const OPEN = 2;
const CONCEPTS = ["Nerve impulse", "Reflex", "Role of the brain in reflex actions", "Motor neuron", "Sensory neuron", "Spinal cord", "Reflex arc", "Thinking process"];
const QUESTIONS = [
  "What is the definition of a reflex in physiological terms?",
  "Which type of neuron carries the sensory information from a peripheral receptor to the spinal cord in a reflex arc?",
  "Which statement best describes the role of the spinal cord in a reflex arc?",
];

export function IngestionGraph() {
  return (
    <Panel>
      <Stats
        items={[
          { value: "10", label: "sections" },
          { value: "10", label: "content blocks" },
          { value: "94", label: "concepts" },
          { value: "309", label: "TEACHES links" },
          { value: "120", label: "questions" },
        ]}
      />
      <div className="mt-6">
        <GraphNode kind="Document" tone="doc" title="chapter1.pdf · 13 pages" />
        <Branch rel="HAS_CHAPTER">
          <GraphNode kind="Chapter" title="Control and Coordination" />
          <Branch rel="HAS_SECTION">
            {SECTIONS.map((s, i) => (
              <div key={s}>
                <GraphNode kind="Section" title={s} compact={i !== OPEN} />
                {i === OPEN && (
                  <Branch rel="CONTAINS">
                    <GraphNode kind="ContentBlock" tone="block" title="the section's text, pages and embedding" />
                    <Branch rel="TEACHES">
                      <div className="flex flex-wrap gap-1.5">
                        {CONCEPTS.map((c) => (
                          <span key={c} className="rounded-sm border border-ok/40 bg-ok/[0.05] px-2 py-1 font-mono text-[11.5px] text-fg-0">
                            {c}
                          </span>
                        ))}
                        <span className="px-1 py-1 font-mono text-[11.5px] text-fg-3">+ 1 more</span>
                      </div>
                    </Branch>
                    <div className="mt-3">
                      <Label>questions that point at this block by block_id</Label>
                      <div className="mt-2 flex flex-col gap-1.5">
                        {QUESTIONS.map((q) => (
                          <GraphNode key={q} kind="Question" tone="q" title={q} />
                        ))}
                      </div>
                    </div>
                  </Branch>
                )}
              </div>
            ))}
          </Branch>
        </Branch>
      </div>
      <p className="mt-4 mb-0 font-mono text-[11px] leading-[1.6] text-fg-3">
        Section 6.1.1 is opened out. Uploads get no REQUIRES links: I curate prerequisites by hand
        for CLAT content only and never guess them for uploads.
      </p>
    </Panel>
  );
}
