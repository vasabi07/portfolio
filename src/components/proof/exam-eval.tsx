import { Label, Panel, Stats } from "./frame";

// docs/topics/voice_exam_agent_eval_report.html, section 5c.
const PER_EXAM: [string, string, string][] = [
  ["Biology, strong student", "3/5", 'asked what "the images" would show on a question whose figure is not on screen; one extra question after a complete answer'],
  ["Physics, misconceptions", "7/11", 'three re-asks of what the student had said; one yes/no probe whose "yes" was the answer; twice moved on with the misconception standing'],
  ["Physics, evasive", "6/6", 'a bare "B" right after a time question was moved on without "why?" (fixed during the eval)'],
  ["CLAT A, hint-seeker", "5/7", 'refused to repeat the passage although the rules allow it; one "why did you choose C?" after a reason was given'],
  ["CLAT B, bare letters", "13/13", 'three wrong answers with a wrong reason were moved on without "Not quite" (fixed after the eval)'],
];

const PASSES: { name: string; good: string; time: string; live?: boolean }[] = [
  { name: "Baseline, gpt-4.1-mini, old context", good: "44%", time: "1.3 s" },
  { name: "Rebuild, gpt-4.1-mini", good: "73%", time: "1.37 s" },
  { name: "Rebuild, gpt-6-luna (reasoning none)", good: "81%", time: "1.52 s", live: true },
  { name: "Rebuild, Cerebras gpt-oss-120b", good: "69%", time: "0.83 s" },
  { name: "Background planner + luna / + oss", good: "78% / 67%", time: "plan 3.3-3.5 s" },
];

export function ExamEval() {
  return (
    <Panel>
      <Stats
        items={[
          { value: "81%", label: "good follow-ups live (34 of 42)" },
          { value: "1.12 s", label: "examiner call, median (p90 1.58 s)" },
          { value: "12 / 13", label: "non-answer turns handled by the rules" },
        ]}
      />
      <div className="mt-7">
        <Label>Good follow-ups on the same replay set</Label>
        <div className="mt-3 flex flex-col gap-3">
          {PASSES.map((p) => (
            <div key={p.name}>
              <div className="flex justify-between gap-3 font-mono text-[12px] leading-[1.45]">
                <span className={p.live ? "text-fg-0" : "text-fg-1"}>{p.name}</span>
                <span className="text-fg-0 font-semibold whitespace-nowrap">{p.good}</span>
              </div>
              <div className="mt-1 h-2 rounded-sm bg-bg-3">
                <div
                  className={`h-full rounded-sm ${p.live ? "bg-accent" : "bg-fg-3"}`}
                  style={{ width: p.good.split(" ")[0] }}
                />
              </div>
              <div className="mt-0.5 font-mono text-[10.5px] text-fg-3">
                examiner call, median: {p.time}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-7">
        <Label>Final server eval, gpt-6-luna: five simulated students, graded by reading</Label>
        <div className="mt-2">
          {PER_EXAM.map(([name, good, not]) => (
            <div
              key={name}
              className="grid grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[210px_56px_minmax(0,1fr)] gap-x-4 gap-y-1 py-3 border-b border-dashed border-border-1 font-mono text-[12px] leading-[1.55]"
            >
              <span className="text-fg-0">{name}</span>
              <span className="text-fg-0 font-semibold text-right">{good}</span>
              <span className="col-span-2 md:col-span-1 text-fg-2">
                <span className="text-fg-3">not good: </span>
                {not}
              </span>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
}
