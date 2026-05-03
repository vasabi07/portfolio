import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

type ButtonProps = {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  arrow?: "right" | "external";
  href?: string;
  onClick?: () => void;
};

export function Button({
  children,
  variant = "primary",
  arrow,
  href,
}: ButtonProps) {
  const base =
    "font-mono text-[13px] font-medium px-4 py-[9px] rounded-[6px] cursor-pointer inline-flex items-center gap-2 leading-none border transition-all duration-[120ms] ease-[cubic-bezier(0.2,0.8,0.2,1)]";

  const variants = {
    primary:
      "bg-accent text-white border-transparent hover:bg-accent-hover",
    secondary:
      "bg-bg-1 text-fg-0 border-border-1 hover:border-border-2",
    ghost:
      "bg-transparent text-fg-1 border-transparent hover:bg-bg-2 hover:text-fg-0",
  };

  const ArrowIcon =
    arrow === "external" ? ArrowUpRight : arrow === "right" ? ArrowRight : null;

  const content = (
    <>
      {children}
      {ArrowIcon && <ArrowIcon size={14} strokeWidth={1.5} />}
    </>
  );

  if (href) {
    const isExternal = href.startsWith("http");
    if (isExternal) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={`${base} ${variants[variant]} no-underline`}
        >
          {content}
        </a>
      );
    }
    return (
      <Link href={href} className={`${base} ${variants[variant]} no-underline`}>
        {content}
      </Link>
    );
  }

  return (
    <button className={`${base} ${variants[variant]}`}>
      {content}
    </button>
  );
}
