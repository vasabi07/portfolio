import Link from "next/link";
import { Eyebrow } from "./eyebrow";

// The CLAT work with a lawyer and the beta. People, hours and feedback as stated
// by the author. Changes checked in the VOXAM repo: probe caps (commit 013467d),
// timer (cdfa0e2), probing guard (docs/voice_pipeline_issues_log.md #18),
// scoring (545f933), BNS citations (python/scripts/clat_legal_reasoning_batch*).
interface Finding {
  found: string;
  changed: string;
  href: string;
  page: string;
}

const FINDINGS: Finding[] = [
  {
    found:
      "The AI-drafted content used repealed law: the IPC, which the BNS replaced in July 2024.",
    changed:
      "Rebuilt on the current laws, with previous years' question papers checked to see which law recent exams use.",
    href: "/work/papers",
    page: "Question-Paper Agents",
  },
  {
    found:
      "Follow-ups were too hard, even for lawyers. The aspirants are in class 11 and 12 and have not studied law.",
    changed:
      "Toned down using their examples. The cap went from up to four follow-ups a question to at most two.",
    href: "/work/exam",
    page: "Voice Exam Agent",
  },
  {
    found: "Too little time, with five questions a passage and follow-ups on each.",
    changed: "A 15-minute countdown became a count-up timer with a 30-minute limit and no auto-submit.",
    href: "/work/exam",
    page: "Voice Exam Agent",
  },
];

export function BetaSection() {
  return (
    <section id="beta" className="px-7 pt-2 pb-12 max-w-[1100px] mx-auto scroll-mt-16">
      <div className="mb-4 border-b border-border-1 pb-3">
        <Eyebrow>BUILT WITH LAWYERS · THE LAW ENTRANCE (CLAT) SIDE</Eyebrow>
      </div>
      <p className="max-w-[760px] m-0 font-mono text-[14px] leading-[1.7] text-fg-0">
        The passages and questions are drafted with AI, so checking mattered. I spent at least 20
        hours with a lawyer on content and exam behaviour, then about ten lawyers beta tested the
        voice exam.
      </p>
      <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3">
        {FINDINGS.map((f) => (
          <Link
            key={f.found}
            href={f.href}
            className="flex flex-col border border-border-0 bg-bg-1 hover:border-border-2 rounded-[6px] p-4 no-underline transition-colors duration-[120ms]"
          >
            <p className="m-0 font-mono text-[13px] leading-[1.6] text-fg-0">{f.found}</p>
            <div className="mt-3">
              <Eyebrow accent>WHAT CHANGED</Eyebrow>
            </div>
            <p className="mt-1.5 mb-0 font-mono text-[12px] leading-[1.6] text-fg-1">{f.changed}</p>
            <span className="mt-auto pt-3 font-mono text-[11px] text-fg-3">{f.page} &rarr;</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
