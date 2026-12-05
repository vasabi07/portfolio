import { Button } from "./button";
import { Eyebrow } from "./eyebrow";
import { SITE } from "@/lib/site";
import { PROJECTS } from "@/lib/projects";

export function Hero() {
  return (
    <section className="relative overflow-hidden px-7 pt-16 md:pt-[120px] pb-16 md:pb-20 max-w-[1100px] mx-auto">
      {/* Radial violet glow */}
      <div
        className="absolute top-10 left-[40%] w-[500px] h-[500px] pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(124, 92, 255, 0.12) 0%, transparent 60%)",
        }}
      />
      <Eyebrow>
        {SITE.role.toUpperCase()} &middot; {SITE.location.toUpperCase()}
      </Eyebrow>
      <h1
        className="mt-4 font-mono font-medium text-fg-0 leading-[1.02] text-[44px] md:text-[76px]"
        style={{ letterSpacing: "-0.03em" }}
      >
        {SITE.name}
      </h1>
      <p className="mt-5 max-w-[640px] font-mono text-[15px] md:text-[16px] leading-[1.6] text-fg-1">
        I build agent systems end to end: voice-first AI, agentic RAG over
        knowledge graphs, and the pipelines and tests that keep them honest.
        This site walks through {PROJECTS.length} of them, with the failures that
        shaped each one.
      </p>
      <div className="mt-8 flex flex-wrap gap-2.5">
        <Button variant="primary" arrow="right" href="/#work">
          selected work
        </Button>
        <Button variant="secondary" arrow="right" href="/architecture">
          system architecture
        </Button>
        {SITE.github && (
          <Button variant="ghost" arrow="external" href={SITE.github}>
            github
          </Button>
        )}
      </div>
    </section>
  );
}
