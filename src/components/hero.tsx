import { Button } from "./button";
import { Eyebrow } from "./eyebrow";
import { SITE } from "@/lib/site";

export function Hero() {
  return (
    <section className="relative overflow-hidden px-7 pt-12 md:pt-16 pb-8 md:pb-10 max-w-[1100px] mx-auto">
      {/* Radial violet glow */}
      <div
        className="absolute top-0 left-[40%] w-[500px] h-[500px] pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(124, 92, 255, 0.12) 0%, transparent 60%)",
        }}
      />
      <Eyebrow>
        {SITE.role.toUpperCase()} &middot; {SITE.location.toUpperCase()}
      </Eyebrow>
      <h1
        className="mt-4 font-mono font-medium text-fg-0 leading-[1.02] text-[44px] md:text-[68px]"
        style={{ letterSpacing: "-0.03em" }}
      >
        {SITE.name}
      </h1>
      <p className="mt-5 max-w-[720px] font-mono text-[17px] md:text-[21px] leading-[1.5] text-fg-0">
        I built VOXAM, a voice AI examination platform. Students answer out loud,
        an AI examiner asks why, then writes a report.
      </p>
      <div className="mt-6 flex flex-wrap gap-2.5">
        <Button variant="primary" arrow="right" href="/#voxam">
          see VOXAM
        </Button>
        <Button variant="secondary" arrow="right" href="/#work">
          the work, part by part
        </Button>
        <Button variant="ghost" arrow="right" href="/#contact">
          contact
        </Button>
      </div>
    </section>
  );
}
