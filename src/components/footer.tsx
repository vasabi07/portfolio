import { SITE, contactLinks } from "@/lib/site";

export function Footer() {
  const links = contactLinks();
  return (
    <footer className="border-t border-dashed border-border-1 px-7 py-10 flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center text-fg-3 text-[11px] font-mono">
      <div>
        &copy; 2026 {SITE.fullName} &middot; {SITE.location.toLowerCase()}
      </div>
      <div className="flex gap-4">
        {links.map((l) => (
          <a
            key={l.label}
            href={l.href}
            target={l.external ? "_blank" : undefined}
            rel={l.external ? "noopener noreferrer" : undefined}
            className="text-fg-2 no-underline hover:text-fg-0 border-none transition-colors duration-[120ms]"
          >
            {l.label}
            {l.external && <span className="ml-0.5">{"↗"}</span>}
          </a>
        ))}
      </div>
    </footer>
  );
}
