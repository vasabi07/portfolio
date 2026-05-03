import { Button } from "./button";
import { Eyebrow } from "./eyebrow";

export function Hero() {
  return (
    <section className="relative px-7 pt-[120px] pb-20 max-w-[1100px] mx-auto">
      {/* Radial violet glow */}
      <div
        className="absolute top-10 left-[40%] w-[500px] h-[500px] pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(124,92,255,0.12) 0%, transparent 60%)",
        }}
      />
      <Eyebrow>AI ENGINEER &middot; CHENNAI</Eyebrow>
      <h1
        className="mt-4 font-mono font-medium text-fg-0 leading-[1.02]"
        style={{ fontSize: "76px", letterSpacing: "-0.03em" }}
      >
        Vasanthan A.
      </h1>
      <p className="mt-5 max-w-[620px] font-mono text-[16px] leading-[1.6] text-fg-1">
        I build production agent systems &mdash; voice-first AI, agentic RAG
        pipelines, and automated content workflows. Currently focused on
        reducing round-trip latency in real-time voice agents.
      </p>
      <div className="mt-8 flex gap-2.5">
        <Button variant="primary" arrow="right" href="/#work">
          selected work
        </Button>
        <Button variant="secondary" arrow="external" href="https://github.com">
          github
        </Button>
      </div>
    </section>
  );
}
