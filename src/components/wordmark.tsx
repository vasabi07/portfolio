import Link from "next/link";

export function Wordmark({ size = 15 }: { size?: number }) {
  return (
    <Link
      href="/"
      className="flex items-center gap-2.5 whitespace-nowrap text-fg-0 font-mono font-medium no-underline border-none hover:text-fg-0"
      style={{ fontSize: size, letterSpacing: "-0.02em" }}
    >
      <span className="w-2 h-2 rounded-full bg-accent shrink-0" />
      Vasanthan A.
    </Link>
  );
}
