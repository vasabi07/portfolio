export function Tag({
  children,
  accent,
}: {
  children: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <span
      className={`font-mono text-[11px] px-2 py-[3px] rounded-sm whitespace-nowrap border ${
        accent
          ? "border-accent/40 text-accent bg-accent/[0.08]"
          : "border-border-1 text-fg-2 bg-transparent"
      }`}
    >
      {children}
    </span>
  );
}

export function StackList({ items }: { items: string[] }) {
  return (
    <div className="flex gap-1.5 flex-wrap">
      {items.map((t) => (
        <Tag key={t}>{t}</Tag>
      ))}
    </div>
  );
}
