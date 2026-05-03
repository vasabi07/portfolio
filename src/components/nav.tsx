"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Wordmark } from "./wordmark";

const NAV_LINKS = [
  { label: "work", href: "/#work" },
  { label: "writing", href: "/writing" },
  { label: "about", href: "/about" },
  { label: "contact", href: "/contact" },
];

export function Nav() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/#work") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <nav className="sticky top-0 z-10 flex items-center justify-between px-7 border-b border-border-0 h-14 bg-bg-0/70 backdrop-blur-[12px]">
      <Wordmark />
      <div className="flex gap-[22px]">
        {NAV_LINKS.map((l) => (
          <Link
            key={l.label}
            href={l.href}
            className={`text-[13px] font-mono no-underline pb-0.5 border-b transition-colors duration-[120ms] ${
              isActive(l.href)
                ? "text-fg-0 border-accent"
                : "text-fg-2 border-transparent hover:text-fg-0"
            }`}
          >
            {l.label}
          </Link>
        ))}
      </div>
      <div className="flex items-center gap-3.5">
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-fg-2 text-[13px] font-mono no-underline hover:text-fg-0 border-none transition-colors duration-[120ms]"
        >
          github
          <span className="ml-0.5">{"\u2197"}</span>
        </a>
      </div>
    </nav>
  );
}
