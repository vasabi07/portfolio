import { Eyebrow } from "./eyebrow";
import { StackList } from "./tag";

const ROWS: { label: string; items: string[] }[] = [
  { label: "AI", items: ["LangGraph", "agentic RAG", "Text2Cypher", "tool calling", "evals", "LoRA fine-tuning", "vLLM"] },
  { label: "Voice", items: ["LiveKit (WebRTC)", "Twilio Media Streams", "streaming STT and TTS", "barge-in"] },
  { label: "Data", items: ["Neo4j", "Postgres", "Redis Stack", "object storage (R2)", "Prisma"] },
  { label: "Backend", items: ["Python · FastAPI", "Celery", "Express (renderer service)", "Docker"] },
  { label: "Frontend", items: ["Next.js", "React", "TypeScript", "Tailwind"] },
];

export function StackStrip() {
  return (
    <section className="max-w-[1100px] mx-auto px-7 pb-12">
      <div className="border-b border-border-1 pb-3 mb-5">
        <Eyebrow>WHAT I SHIP WITH</Eyebrow>
      </div>
      <div className="flex flex-col gap-4">
        {ROWS.map((r) => (
          <div
            key={r.label}
            className="grid grid-cols-1 sm:grid-cols-[96px_minmax(0,1fr)] gap-x-4 gap-y-2 items-baseline"
          >
            <div className="text-fg-3 font-mono text-[12px]">{r.label}</div>
            <StackList items={r.items} />
          </div>
        ))}
      </div>
    </section>
  );
}
