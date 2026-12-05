import run from "@/lib/data/proof/voice-run.json";
import { Panel, Stats } from "./frame";

// One real LiveKit run (python/evals/exam/results/nyc/voice_clat_a_1203_1450.json),
// times in seconds from the moment the student joined.
const END = 265;

const CARD: Record<string, { color: string; label: (q: number | null) => string }> = {
  instruction: { color: "#8a8a94", label: () => "hi" },
  passage: { color: "#60a5fa", label: () => "text" },
  question: { color: "#fbbf24", label: (q) => `Q${q}` },
  probe: { color: "#fbbf24", label: () => "" },
  exam_complete: { color: "#5eead4", label: () => "done" },
};

const median = (v: number[]) => {
  const s = [...v].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

// One stretch of the run, drawn with percentages so text keeps its size.
function Row({ from, to }: { from: number; to: number }) {
  const span = to - from;
  const pct = (t: number) => `${((t - from) / span) * 100}%`;
  const bars = (segments: number[][], color: string) =>
    segments
      .filter(([a, b]) => b > from && a < to)
      .map(([a, b], i) => (
        <span
          key={i}
          className="absolute top-0 h-full rounded-[2px]"
          style={{
            left: pct(Math.max(a, from)),
            width: `max(2px, ${((Math.min(b, to) - Math.max(a, from)) / span) * 100}%)`,
            background: color,
          }}
        />
      ));
  return (
    <div className="grid grid-cols-[62px_minmax(0,1fr)] gap-x-2 items-center font-mono text-[10px] text-fg-2">
      <span>screen</span>
      <div className="relative h-8">
        {run.cards
          .filter((c) => c.t >= from && c.t < to)
          .map((c, i) => {
            const k = CARD[c.type];
            const ring = c.type === "probe";
            return (
              <span key={i} className="absolute bottom-1" style={{ left: pct(c.t) }}>
                <span
                  className="absolute bottom-3.5 -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold"
                  style={{ color: k.color }}
                >
                  {k.label(c.q)}
                </span>
                <span
                  className={`block w-2.5 h-2.5 -translate-x-1/2 ${ring ? "rounded-full" : "rounded-[2px]"}`}
                  style={ring ? { border: `2px solid ${k.color}` } : { background: k.color }}
                />
              </span>
            );
          })}
      </div>
      <span>examiner</span>
      <div className="relative h-3.5 my-1">{bars(run.agent, "#7c5cff")}</div>
      <span>student</span>
      <div className="relative h-3.5 my-1">{bars(run.student, "#5eead4")}</div>
      <span />
      <div className="flex justify-between border-t border-border-1 pt-1 text-fg-3">
        <span>{from} s</span>
        <span>{Math.round((from + to) / 2)} s</span>
        <span>{to} s</span>
      </div>
    </div>
  );
}

export function ExamTimeline() {
  const sync = run.cardToSpeechMs;
  return (
    <Panel>
      <Stats
        items={[
          {
            value: `${Math.min(...sync)}–${Math.max(...sync)} ms`,
            label: `card ahead of the examiner's voice (all ${sync.length} cards)`,
          },
          {
            value: `${(median(run.eotMs) / 1000).toFixed(2)} s`,
            label: "student stops → end of turn detected (median)",
          },
          {
            value: `${(median(run.toVoiceMs) / 1000).toFixed(2)} s`,
            label: "student stops → examiner's voice (median)",
          },
          { value: String(run.issues), label: "order or sync issues" },
        ]}
      />
      <div className="mt-6 hidden md:block">
        <Row from={0} to={END} />
      </div>
      <div className="mt-5 flex flex-col gap-5 md:hidden">
        <Row from={0} to={90} />
        <Row from={90} to={180} />
        <Row from={180} to={END} />
      </div>
      <p className="mt-4 mb-0 font-mono text-[11px] leading-[1.6] text-fg-3">
        Squares are cards sent to the screen (greeting, passage text, questions Q1 to Q6, done);
        rings are follow-up subtitles. Bars are speech. My bot student speaks into a real
        microphone track and the examiner runs the real pipeline.
      </p>
    </Panel>
  );
}
