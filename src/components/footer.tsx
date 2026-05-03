const SOCIAL_LINKS = [
  { label: "email", href: "mailto:vasanthan@example.com" },
  { label: "github", href: "https://github.com", external: true },
  { label: "twitter", href: "https://twitter.com", external: true },
  { label: "linkedin", href: "https://linkedin.com", external: true },
];

export function Footer() {
  return (
    <footer className="border-t border-dashed border-border-1 px-7 py-10 flex justify-between items-center text-fg-3 text-[11px] font-mono">
      <div>&copy; 2026 vasanthan arutselvan &middot; chennai</div>
      <div className="flex gap-4">
        {SOCIAL_LINKS.map((l) => (
          <a
            key={l.label}
            href={l.href}
            target={l.external ? "_blank" : undefined}
            rel={l.external ? "noopener noreferrer" : undefined}
            className="text-fg-2 no-underline hover:text-fg-0 border-none transition-colors duration-[120ms]"
          >
            {l.label}
            {l.external && <span className="ml-0.5">{"\u2197"}</span>}
          </a>
        ))}
      </div>
    </footer>
  );
}
