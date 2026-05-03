import { Eyebrow } from "./eyebrow";

export function CurrentlyStrip() {
  return (
    <section className="max-w-[1100px] mx-auto px-7 pb-20">
      <div className="bg-bg-1 border border-border-0 rounded-[6px] p-5 grid grid-cols-3 gap-6">
        <div>
          <Eyebrow>CURRENTLY</Eyebrow>
          <p className="mt-2 text-fg-1 font-mono text-[13px] leading-[1.55]">
            Shipping voice agents for ed-tech. Optimizing for &lt;300ms e2e on
            commodity infra.
          </p>
        </div>
        <div>
          <Eyebrow>WRITING</Eyebrow>
          <p className="mt-2 text-fg-1 font-mono text-[13px] leading-[1.55]">
            <span className="text-fg-3">2026.03</span> &middot; Voice agent
            latency, decomposed
          </p>
          <p className="mt-1.5 text-fg-1 font-mono text-[13px] leading-[1.55]">
            <span className="text-fg-3">2026.01</span> &middot; Hybrid search
            with RRF, in practice
          </p>
        </div>
        <div>
          <Eyebrow>CONTACT</Eyebrow>
          <p className="mt-2 text-fg-1 font-mono text-[13px] leading-[1.55]">
            Open to: contract work, collaborations, voice-AI research.
            <br />
            <span className="text-accent">
              &rarr; vasanthan@example.com
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
