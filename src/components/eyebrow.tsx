export function Eyebrow({
  children,
  accent,
}: {
  children: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <div
      className={`font-mono text-[11px] uppercase font-medium ${
        accent ? "text-accent" : "text-fg-2"
      }`}
      style={{ letterSpacing: "0.12em" }}
    >
      {children}
    </div>
  );
}
