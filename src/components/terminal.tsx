import type { TerminalLine } from "@/lib/projects";

export function Terminal({ lines }: { lines: TerminalLine[] }) {
  return (
    <div className="bg-bg-code border border-border-0 rounded-[6px] overflow-hidden font-mono text-[12px]">
      <div className="flex items-center gap-2.5 px-3 py-2 border-b border-border-0 bg-bg-1">
        <div className="flex gap-[5px]">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-2.5 h-2.5 rounded-full bg-bg-3"
            />
          ))}
        </div>
        <div className="text-fg-3 text-[10px] ml-1">~/project &middot; zsh</div>
      </div>
      <div className="p-3.5 leading-[1.65]">
        {lines.map((l, i) => (
          <div key={i}>
            {l.type === "cmd" && (
              <>
                <span className="text-accent">&rsaquo;</span>{" "}
                <span className="text-fg-0">{l.text}</span>
              </>
            )}
            {l.type === "out" && (
              <span className="text-fg-2">{l.text}</span>
            )}
            {l.type === "ok" && (
              <>
                <span className="text-ok">&#9679;</span>{" "}
                <span className="text-fg-2">{l.text}</span>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
