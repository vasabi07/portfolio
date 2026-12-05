import Link from "next/link";
import { Eyebrow } from "./eyebrow";

// The CLAT beta. People and hours as stated by the author; findings and fixes
// from docs/voice_pipeline_issues_log.md (#14, #18) and commit 545f933 in VOXAM.
const FINDINGS: { found: string; changed: string; href: string; page: string }[] = [
  {
    found: "8 of 10 questions got no follow-up in the 2 April session.",
    changed:
      "Probing was fixed in the prompt and enforced with a guard in code. A replay of the transcripts probed 10 of 10.",
    href: "/work/exam",
    page: "Voice Exam Agent",
  },
  {
    found: "The first report gave the session 100 out of 100.",
    changed:
      "Scoring was rebuilt to give half for the option and half for the reasoning, with totals computed in code. The same session came out at 57.5.",
    href: "/work/correction",
    page: "Correction Agent",
  },
  {
    found: "Reading an option back word for word was accepted as reasoning.",
    changed: "The examiner learned to spot a recital and ask for the student's own words.",
    href: "/work/exam",
    page: "Voice Exam Agent",
  },
];

export function BetaSection() {
  return (
    <section id="beta" className="px-7 pt-2 pb-12 max-w-[1100px] mx-auto scroll-mt-16">
      <div className="mb-4 border-b border-border-1 pb-3">
        <Eyebrow>TESTED WITH LAWYERS · CLAT VOICE EXAM</Eyebrow>
      </div>
      <p className="max-w-[760px] m-0 font-mono text-[14px] md:text-[15px] leading-[1.7] text-fg-0">
        The CLAT content and the way the examiner behaves were worked out with a lawyer over at
        least 20 hours of back and forth. About ten lawyers, colleagues brought in through that
        work, then beta tested the voice exam, and their feedback went back into the product.
      </p>
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3">
        {FINDINGS.map((f) => (
          <Link
            key={f.found}
            href={f.href}
            className="flex flex-col border border-border-0 bg-bg-1 hover:border-border-2 rounded-[6px] p-4 no-underline transition-colors duration-[120ms]"
          >
            <Eyebrow>WHAT TESTING SHOWED</Eyebrow>
            <p className="mt-2 mb-0 font-mono text-[13.5px] leading-[1.6] text-fg-0">{f.found}</p>
            <div className="mt-4">
              <Eyebrow accent>WHAT CHANGED</Eyebrow>
            </div>
            <p className="mt-2 mb-0 font-mono text-[12.5px] leading-[1.6] text-fg-1">{f.changed}</p>
            <span className="mt-auto pt-3 font-mono text-[11px] text-fg-3">{f.page} &rarr;</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
