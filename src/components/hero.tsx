import { Button } from "./button";
import { Eyebrow } from "./eyebrow";
import { SITE } from "@/lib/site";

export function Hero() {
  return (
    <section className="relative overflow-hidden px-7 pt-14 md:pt-[96px] pb-12 md:pb-14 max-w-[1100px] mx-auto">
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
      <p className="mt-5 max-w-[660px] font-mono text-[15px] md:text-[16px] leading-[1.6] text-fg-1">
        I built VOXAM, a voice AI examination platform, end to end: voice exams
        and document chat, from the Next.js app through the agents and
        pipelines to the server they run on.
        Each part below has its own page: proof from the running system first,
        where there is some, then the decisions behind it.
      </p>
      <div className="mt-6 max-w-[660px] flex gap-3 items-start rounded-[6px] border border-ok/30 bg-ok/[0.05] px-4 py-3">
        <span className="mt-[6px] w-2 h-2 rounded-full bg-ok shrink-0" />
        <p className="m-0 font-mono text-[13px] leading-[1.6] text-fg-1">
          VOXAM runs in production; the backend is paused to save cost and is
          turned on for recruiters on request.{" "}
          <a
            href="https://www.voxam.in"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent no-underline hover:text-accent-hover border-none whitespace-nowrap"
          >
            voxam.in<span className="ml-0.5">{"↗"}</span>
          </a>
        </p>
      </div>
      <div className="mt-8 flex flex-wrap gap-2.5">
        <Button variant="primary" arrow="right" href="/#architecture">
          system map
        </Button>
        <Button variant="secondary" arrow="right" href="/#work">
          the pages
        </Button>
        <Button variant="ghost" arrow="right" href="/#contact">
          contact
        </Button>
      </div>
    </section>
  );
}
