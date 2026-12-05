import type { BoxKind, SvgDiagram } from "@/lib/types";

// Colours per role, on the site's dark palette.
const KIND: Record<BoxKind, { fill: string; stroke: string; dash?: string; label: string }> = {
  user: { fill: "rgba(96,165,250,0.08)", stroke: "#60a5fa", label: "student / browser" },
  web: { fill: "rgba(232,121,249,0.08)", stroke: "#e879f9", label: "Next.js app (Vercel)" },
  core: { fill: "rgba(124,92,255,0.11)", stroke: "#7c5cff", label: "VOXAM services and agents" },
  code: { fill: "rgba(94,234,212,0.07)", stroke: "#5eead4", label: "rules enforced in code" },
  ext: { fill: "rgba(251,191,36,0.07)", stroke: "#fbbf24", label: "models and outside APIs" },
  store: { fill: "#15151a", stroke: "#8a8a94", label: "data stores" },
  plain: { fill: "#0e0e10", stroke: "#3a3a44", label: "endpoints and steps" },
  planned: { fill: "transparent", stroke: "#5a5a63", dash: "5 4", label: "planned or off by default" },
};

const MUTE = "#8a8a94";
const BG = "#0e0e10";
const TITLE = 12.5;
const LINE = 11;
const LINE_GAP = 15;

function boxHeight(lines: number, hasTitle: boolean): number {
  return (hasTitle ? 30 : 14) + lines * LINE_GAP + 4;
}

export function SvgDiagramView({ diagram, id }: { diagram: SvgDiagram; id: string }) {
  const marker = `ar-${id}`;
  const used = Array.from(new Set(diagram.boxes.map((b) => b.kind ?? "plain")));

  return (
    <figure className="m-0">
      <figcaption className="mb-2.5">
        <div className="font-mono text-[14px] font-medium text-fg-0">{diagram.title}</div>
        {diagram.caption && (
          <div className="mt-1 max-w-[760px] font-mono text-[12px] leading-[1.6] text-fg-2">
            {diagram.caption}
          </div>
        )}
      </figcaption>
      <div className="overflow-x-auto rounded-[6px] border border-border-0 bg-bg-1">
        <svg
          viewBox={`0 0 960 ${diagram.height}`}
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={diagram.title}
          className="block w-full h-auto min-w-[880px]"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          <defs>
            <marker
              id={marker}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M0 0L10 5L0 10z" fill={MUTE} />
            </marker>
          </defs>

          {diagram.groups?.map((g, i) => (
            <g key={`g${i}`}>
              <rect
                x={g.x}
                y={g.y}
                width={g.w}
                height={g.h}
                rx={12}
                fill="none"
                stroke="#5a5a63"
                strokeWidth={1.3}
                strokeDasharray="6 5"
              />
              <text x={g.x + 12} y={g.y + 17} fontSize={LINE} fill={MUTE}>
                {g.label}
              </text>
            </g>
          ))}

          {diagram.lifelines?.map((l, i) => (
            <line
              key={`l${i}`}
              x1={l.x}
              y1={l.y1}
              x2={l.x}
              y2={l.y2}
              stroke="#3a3a44"
              strokeWidth={1.2}
              strokeDasharray="3 4"
            />
          ))}

          {diagram.edges?.map((e, i) => (
            <path
              key={`e${i}`}
              d={e.d}
              fill="none"
              stroke={MUTE}
              strokeWidth={1.4}
              strokeDasharray={e.dashed ? "5 4" : undefined}
              markerEnd={e.arrow === false ? undefined : `url(#${marker})`}
            />
          ))}

          {diagram.boxes.map((b, i) => {
            const k = KIND[b.kind ?? "plain"];
            const lines = b.lines ?? [];
            const h = b.h ?? boxHeight(lines.length, !!b.title);
            const cx = b.x + b.w / 2;
            const tx = b.center ? cx : b.x + 12;
            const anchor = b.center ? "middle" : "start";
            const titleY = b.pill ? b.y + h / 2 + 4.5 : b.y + 21;
            const firstLine = b.title ? b.y + 39 : b.y + 21;
            const body = (
              <>
                <rect
                  x={b.x}
                  y={b.y}
                  width={b.w}
                  height={h}
                  rx={b.pill ? h / 2 : 8}
                  fill={k.fill}
                  stroke={k.stroke}
                  strokeWidth={1.3}
                  strokeDasharray={k.dash}
                />
                {b.title && (
                  <text
                    x={b.pill ? cx : tx}
                    y={titleY}
                    textAnchor={b.pill ? "middle" : anchor}
                    fontSize={TITLE}
                    fontWeight={600}
                    fill="#f5f5f7"
                  >
                    {b.title}
                    {b.href && <tspan fill="#9478ff">{" →"}</tspan>}
                  </text>
                )}
                {lines.map((t, li) => (
                  <text
                    key={li}
                    x={tx}
                    y={firstLine + li * LINE_GAP}
                    textAnchor={anchor}
                    fontSize={LINE}
                    fill={MUTE}
                  >
                    {t}
                  </text>
                ))}
              </>
            );
            return b.href ? (
              <a key={`b${i}`} href={b.href} className="svg-link" aria-label={b.title}>
                {body}
              </a>
            ) : (
              <g key={`b${i}`}>{body}</g>
            );
          })}

          {diagram.edges?.map((e, i) =>
            e.label && e.lx !== undefined && e.ly !== undefined ? (
              <text
                key={`el${i}`}
                x={e.lx}
                y={e.ly}
                textAnchor={e.anchor ?? "start"}
                fontSize={LINE}
                fill="#c7c7cf"
                stroke={BG}
                strokeWidth={4}
                strokeLinejoin="round"
                style={{ paintOrder: "stroke" }}
              >
                {e.label}
              </text>
            ) : null,
          )}

          {diagram.texts?.map((t, i) => (
            <text
              key={`t${i}`}
              x={t.x}
              y={t.y}
              textAnchor={t.anchor ?? "start"}
              fontSize={t.bold ? TITLE : LINE}
              fontWeight={t.bold ? 600 : 400}
              fill={t.bold ? "#f5f5f7" : MUTE}
              stroke={BG}
              strokeWidth={4}
              strokeLinejoin="round"
              style={{ paintOrder: "stroke" }}
            >
              {t.text}
            </text>
          ))}
        </svg>
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5">
        {used.map((kind) => {
          const k = KIND[kind];
          return (
            <span key={kind} className="inline-flex items-center gap-1.5 font-mono text-[10px] text-fg-3">
              <span
                className="inline-block w-2.5 h-2.5 rounded-[2px]"
                style={{
                  background: k.fill,
                  border: `1px ${k.dash ? "dashed" : "solid"} ${k.stroke}`,
                }}
              />
              {k.label}
            </span>
          );
        })}
      </div>
    </figure>
  );
}
