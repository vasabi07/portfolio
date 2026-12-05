import Link from "next/link";
import { Eyebrow } from "./eyebrow";
import { ReplayVideo } from "./replay-video";

// VOXAM for someone who has never seen it: what it looks like, what it does,
// four numbers. Each number is on an agent page with its source.
const NUMBERS: { value: string; label: string }[] = [
  { value: "about 10", label: "lawyers beta tested the law entrance (CLAT) voice exam" },
  { value: "4.5 s → 3.2 s", label: "median wait for the examiner's reply, with a simulated student" },
  { value: "98.6%", label: "of 145 labelled questions had the answer page in the top 5 results" },
  { value: "5.31 s → 1.67 s", label: "median time to first word of a chat answer, after moving Neo4j onto the production server" },
];

export function GlanceSection() {
  return (
    <section id="voxam" className="px-7 pt-2 pb-12 max-w-[1100px] mx-auto scroll-mt-16">
      <div className="mb-5 border-b border-border-1 pb-3">
        <Eyebrow>VOXAM AT A GLANCE</Eyebrow>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-x-8 gap-y-6 items-start">
        <ReplayVideo
          replay={{
            src: "/videos/workspace-replay.mp4",
            poster: "/videos/workspace-replay-poster.jpg",
            width: 1200,
            height: 820,
            title: "A voice exam, replayed",
            caption:
              "Replay of a real exam session: the examiner's lines are word for word from the exam agent; the student's lines are typed stand-ins. Sound off.",
          }}
        />
        <div>
          <div className="flex flex-col gap-3 font-mono text-[13.5px] leading-[1.65] text-fg-1">
            <p className="m-0">
              A student uploads their own material, or picks a law entrance (CLAT) paper. The
              examiner asks, listens, and follows up when the reasoning is thin. Code, not the
              model, decides when to move on.
            </p>
            <p className="m-0">
              A report then scores the option and the reasoning separately, and students can chat
              with their documents, with page citations.
            </p>
            <p className="m-0 text-fg-2">
              The app is paused to save cost and switched on for recruiters on request:{" "}
              <a
                href="https://www.voxam.in"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent no-underline hover:text-accent-hover border-none whitespace-nowrap"
              >
                voxam.in{"↗"}
              </a>
            </p>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            {NUMBERS.map((n) => (
              <div key={n.value} className="border border-border-0 bg-bg-1 rounded-[6px] p-3">
                <div className="font-mono text-[17px] md:text-[19px] text-fg-0 leading-[1.2]">{n.value}</div>
                <div className="mt-1.5 font-mono text-[11px] leading-[1.5] text-fg-2">{n.label}</div>
              </div>
            ))}
          </div>
          <Link
            href="/architecture"
            className="mt-4 inline-block font-mono text-[13px] text-accent no-underline hover:text-accent-hover border-none"
          >
            how it is put together: the system map &rarr;
          </Link>
        </div>
      </div>
    </section>
  );
}
