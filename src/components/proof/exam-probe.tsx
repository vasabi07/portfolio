import type { ReactNode } from "react";
import { Label, Panel } from "./frame";

// python/evals/exam/results/replay_v5.jsonl (session phys_misconception, turn 13)
// and python/evals/exam/papers/physics.json (question 5).
const OPTIONS = [
  "Because the external resistor R adds to the emf, lowering V.",
  "Because the internal resistance r increases with current, lowering V.",
  "Because the current I flowing through the internal resistance r causes a voltage drop Ir, reducing V to ε − Ir.",
  "Because the emf ε decreases as current flows.",
];

function Turn({ who, tone, line, note }: { who: string; tone: string; line: ReactNode; note: ReactNode }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-x-6 gap-y-2 items-center">
      <div className={`rounded-[6px] border p-3.5 ${tone}`}>
        <Label>{who}</Label>
        <div className="mt-1.5 font-mono text-[13.5px] leading-[1.6] text-fg-0">{line}</div>
      </div>
      <div className="font-mono text-[12px] leading-[1.6] text-fg-2 pl-3 border-l border-accent/50">
        {note}
      </div>
    </div>
  );
}

export function ExamProbe() {
  return (
    <Panel>
      <div className="flex flex-col gap-4">
        <div className="rounded-[6px] border border-border-1 bg-bg-0 p-3.5">
          <Label>Physics · question 5 of 8 · understand · intermediate</Label>
          <p className="mt-2 mb-0 font-mono text-[13px] leading-[1.6] text-fg-0">
            Which statement best explains why the terminal voltage V across the cell terminals is
            less than the emf ε when a finite external resistor R is connected?
          </p>
          <div className="mt-3 flex flex-col gap-1.5">
            {OPTIONS.map((o, i) => (
              <div
                key={o}
                className={`grid grid-cols-[18px_minmax(0,1fr)] gap-x-1.5 rounded-sm border px-2.5 py-1.5 font-mono text-[12px] leading-[1.55] ${
                  i === 3 ? "border-warn/50 bg-warn/[0.06] text-fg-0" : "border-border-0 text-fg-2"
                }`}
              >
                <span className="text-fg-3">{"ABCD"[i]}</span>
                <span>
                  {o}
                  {i === 2 && <span className="ml-2 text-[10px] uppercase text-ok">key</span>}
                  {i === 3 && <span className="ml-2 text-[10px] uppercase text-warn">student</span>}
                </span>
              </div>
            ))}
          </div>
        </div>

        <Turn
          who="Student (spoken)"
          tone="border-ok/30 bg-ok/[0.04]"
          line={`"D. The emf goes down when current flows, the cell's energy is being used up by the current."`}
          note="Picks the wrong option and gives the reason, so the belief is out in the open."
        />
        <Turn
          who="Examiner, 2 December"
          tone="border-border-1 bg-bg-0"
          line={<span className="line-through decoration-err/70 text-fg-2">&quot;What made you lean toward that one?&quot;</span>}
          note="Graded redundant: the reason was already given with the option. The old prompt forced a generic probe after every answer."
        />
        <Turn
          who="Examiner, after the fixes"
          tone="border-accent/50 bg-accent/[0.07]"
          line={`"What makes you think the emf itself decreases as current flows?"`}
          note={'Goes at the belief without correcting it or naming the answer (no "internal resistance", no "Ir"). gpt-4.1-mini, one call, 1.22 s; counted as probe 1 of the cap.'}
        />
      </div>
    </Panel>
  );
}
