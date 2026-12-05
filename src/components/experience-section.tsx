import { Eyebrow } from "./eyebrow";

// Facts as given. TODO(experience): the start month is still missing; it is
// shown as a marked blank until confirmed.
const ENTRIES: {
  place: string;
  role?: string;
  dates: string;
  missing?: string;
  lines: string[];
}[] = [
  {
    place: "Cognizant",
    role: "Associate (joined as Programmer Analyst Trainee)",
    dates: "to July 2024",
    missing: "TODO: start month",
    lines: [
      "Built internal dashboards for managers on a Prudential project (insurance): create, read, update and delete web apps with React, Node.js and MongoDB.",
      "The first six months were full-stack training. I also taught myself Next.js during this time.",
      "Left through a voluntary separation scheme.",
    ],
  },
  {
    place: "Scaler",
    role: "Learning, alongside work",
    dates: "about 1.5 years",
    lines: ["In my free time: data structures and algorithms, system design, low-level and high-level design."],
  },
];

export function ExperienceSection() {
  return (
    <section id="experience" className="px-7 pt-6 pb-12 max-w-[1100px] mx-auto scroll-mt-16">
      <div className="mb-1 border-b border-border-1 pb-3">
        <Eyebrow>WORK EXPERIENCE</Eyebrow>
      </div>
      {ENTRIES.map((e) => (
        <div
          key={e.place}
          className="grid grid-cols-1 md:grid-cols-[220px_minmax(0,1fr)] gap-x-6 gap-y-2 py-5 border-b border-dashed border-border-1"
        >
          <div>
            <div className="font-mono text-[15px] font-medium text-fg-0">{e.place}</div>
            {e.role && <div className="mt-0.5 font-mono text-[12px] text-fg-1">{e.role}</div>}
            <div className="mt-0.5 font-mono text-[11px] text-fg-3">{e.dates}</div>
            {e.missing && <div className="mt-1 font-mono text-[11px] text-warn">{e.missing}</div>}
          </div>
          <div className="flex flex-col gap-1.5 font-mono text-[13px] leading-[1.6] text-fg-1">
            {e.lines.map((l) => (
              <p key={l} className="m-0">
                {l}
              </p>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
