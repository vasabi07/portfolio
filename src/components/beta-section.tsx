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

const GROUPS: { title: string; found: string; findings: Finding[] }[] = [
  {
    title: "With one lawyer: getting the content right",
    found: "WHAT THE REVIEW CAUGHT",
    findings: [
      {
        found:
          "The topic hierarchy I generated with AI used repealed law, such as the IPC, which the BNS replaced in July 2024. The model had learned from older data.",
        changed:
          "Went back to the current laws and rebuilt the content on them, with the old section noted beside the new one.",
        href: "/work/papers",
        page: "Question-Paper Agents",
      },
      {
        found:
          "Swapping names is not enough: offences from before the change are still tried under the old law.",
        changed:
          "Collected previous years' question papers; the lawyer checked them, and together we settled which law recent papers actually use.",
        href: "/work/papers",
        page: "Question-Paper Agents",
      },
    ],
  },
  {
    title: "With about ten lawyers: testing the voice exam",
    found: "WHAT TESTING SHOWED",
    findings: [
      {
        found:
          "Follow-ups were too hard, even for lawyers. Aspirants are in class 11 and 12 and have not studied law yet.",
        changed:
          "Toned down using their examples. The cap went from up to four follow-ups a question to at most two.",
        href: "/work/exam",
        page: "Voice Exam Agent",
      },
      {
        found: "Too little time, with five questions a passage and follow-ups on each.",
        changed:
          "A 15-minute countdown became a count-up timer with a 30-minute limit and no auto-submit.",
        href: "/work/exam",
        page: "Voice Exam Agent",
      },
      {
        found: "In the 2 April session, 8 of 10 questions got no follow-up at all.",
        changed:
          "Probing was fixed in the prompt and enforced with a guard in code. A replay of the transcripts probed 10 of 10.",
        href: "/work/exam",
        page: "Voice Exam Agent",
      },
      {
        found: "The first report gave the session 100 out of 100.",
        changed:
          "Half for the option and half for the reasoning, with totals computed in code. The same session came out at 57.5.",
        href: "/work/correction",
        page: "Correction Agent",
      },
    ],
  },
];

export function BetaSection() {
  return (
    <section id="beta" className="px-7 pt-2 pb-12 max-w-[1100px] mx-auto scroll-mt-16">
      <div className="mb-4 border-b border-border-1 pb-3">
        <Eyebrow>BUILT WITH LAWYERS · CLAT</Eyebrow>
      </div>
      <p className="max-w-[760px] m-0 font-mono text-[14px] md:text-[15px] leading-[1.7] text-fg-0">
        The passages and questions are drafted with AI, so the checking mattered. I worked through
        the content and the examiner&apos;s behaviour with a lawyer for at least 20 hours. About
        ten lawyers, colleagues brought in through that work, then beta tested the voice exam; I
        fixed the interface bugs they hit and changed how the exam behaves.
      </p>
      {GROUPS.map((g) => (
        <div key={g.title} className="mt-8">
          <h3 className="m-0 mb-3 font-mono text-[15px] font-medium text-fg-0">{g.title}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {g.findings.map((f) => (
              <Link
                key={f.found}
                href={f.href}
                className="flex flex-col border border-border-0 bg-bg-1 hover:border-border-2 rounded-[6px] p-4 no-underline transition-colors duration-[120ms]"
              >
                <Eyebrow>{g.found}</Eyebrow>
                <p className="mt-2 mb-0 font-mono text-[13.5px] leading-[1.6] text-fg-0">{f.found}</p>
                <div className="mt-4">
                  <Eyebrow accent>WHAT CHANGED</Eyebrow>
                </div>
                <p className="mt-2 mb-0 font-mono text-[12.5px] leading-[1.6] text-fg-1">{f.changed}</p>
                <span className="mt-auto pt-3 font-mono text-[11px] text-fg-3">{f.page} &rarr;</span>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
