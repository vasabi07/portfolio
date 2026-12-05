import type { ReactNode } from "react";

// Shared pieces for the proof components drawn from data.
export function Panel({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-[6px] border border-border-0 bg-bg-1 p-4 md:p-5">{children}</div>
  );
}

export function Stats({ items }: { items: { value: string; label: string }[] }) {
  return (
    <div className="grid grid-cols-2 md:flex md:flex-wrap gap-x-10 gap-y-4">
      {items.map((s) => (
        <div key={s.label} className="max-w-[220px]">
          <div className="font-mono text-[22px] md:text-[26px] leading-[1.15] text-fg-0 whitespace-nowrap">
            {s.value}
          </div>
          <div className="mt-1 font-mono text-[11.5px] leading-[1.5] text-fg-2">{s.label}</div>
        </div>
      ))}
    </div>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return (
    <div
      className="font-mono text-[10px] uppercase font-medium text-fg-3"
      style={{ letterSpacing: "0.14em" }}
    >
      {children}
    </div>
  );
}
