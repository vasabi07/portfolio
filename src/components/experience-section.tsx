import { Eyebrow } from "./eyebrow";

// TODO(experience): waiting on the role title, exact dates and 2-3 concrete
// things from Cognizant. Nothing here is filled in until they are confirmed.
const EXPERIENCE: {
  company: string;
  role: string;
  dates: string;
  points: string[];
}[] = [];

export function ExperienceSection() {
  return (
    <section id="experience" className="px-7 pt-6 pb-12 max-w-[1100px] mx-auto scroll-mt-16">
      <div className="mb-5 border-b border-border-1 pb-3">
        <Eyebrow>WORK EXPERIENCE</Eyebrow>
      </div>
      {EXPERIENCE.length === 0 ? (
        <div className="rounded-[6px] border border-dashed border-warn/50 bg-warn/[0.03] p-4">
          <Eyebrow>TODO · TO FILL IN</Eyebrow>
          <p className="mt-2 m-0 font-mono text-[13px] leading-[1.6] text-fg-1">
            Cognizant, about 2.5 years. Role, dates and two or three concrete
            pieces of work still to be added.
          </p>
        </div>
      ) : (
        <div className="border-t border-dashed border-border-1">
          {EXPERIENCE.map((e) => (
            <div
              key={e.company}
              className="grid grid-cols-1 md:grid-cols-[220px_minmax(0,1fr)] gap-x-6 gap-y-2 py-5 border-b border-dashed border-border-1"
            >
              <div>
                <div className="font-mono text-[15px] font-medium text-fg-0">{e.company}</div>
                <div className="mt-0.5 font-mono text-[12px] text-fg-1">{e.role}</div>
                <div className="mt-0.5 font-mono text-[11px] text-fg-3">{e.dates}</div>
              </div>
              <ul className="m-0 pl-5 list-disc flex flex-col gap-1.5 font-mono text-[13px] leading-[1.6] text-fg-1 marker:text-fg-3">
                {e.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
