import { Eyebrow } from "./eyebrow";
import { contactLinks } from "@/lib/site";

export function CurrentlyStrip() {
  const links = contactLinks();
  return (
    <section id="contact" className="max-w-[1100px] mx-auto px-7 pb-20 scroll-mt-16">
      <div className="bg-bg-1 border border-border-0 rounded-[6px] p-5 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <Eyebrow>NOW</Eyebrow>
          <p className="mt-2 text-fg-1 font-mono text-[13px] leading-[1.55]">
            I have VOXAM deployed at api.voxam.in. I pause the backend to save
            cost and turn it on for recruiters on request. I share the code on
            request.
          </p>
        </div>
        <div>
          <Eyebrow>MY NUMBERS</Eyebrow>
          <p className="mt-2 text-fg-1 font-mono text-[13px] leading-[1.55]">
            Every number on these pages was measured, and I name the eval report or
            decision record it comes from. Where I have not measured something, I say so.
          </p>
        </div>
        <div>
          <Eyebrow>CONTACT</Eyebrow>
          <p className="mt-2 text-fg-1 font-mono text-[13px] leading-[1.55]">
            I am open to freelance work: voice agents, RAG, LLM integrations.
          </p>
          {links.length === 0 && (
            <p className="mt-2 font-mono text-[12px] text-warn">TODO: add email and LinkedIn.</p>
          )}
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] font-mono">
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                target={l.external ? "_blank" : undefined}
                rel={l.external ? "noopener noreferrer" : undefined}
                className="text-accent no-underline hover:text-accent-hover border-none"
              >
                {l.label}
                {l.external && <span className="ml-0.5">{"↗"}</span>}
              </a>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
