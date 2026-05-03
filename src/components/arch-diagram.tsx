import type { DiagramNode, DiagramEdge } from "@/lib/projects";

export function ArchDiagram({
  nodes,
  edges,
  caption,
  viewBox,
}: {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  caption?: string;
  viewBox?: string;
}) {
  const nodeById = Object.fromEntries(nodes.map((n) => [n.id, n]));

  return (
    <div className="bg-bg-1 border border-border-0 rounded-[6px] p-6">
      <svg
        viewBox={viewBox || "0 0 720 220"}
        className="w-full h-auto"
        style={{ fontFamily: "var(--font-mono)" }}
        fontSize="11"
      >
        <defs>
          <marker
            id="arrhead"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M0,0 L10,5 L0,10 z" fill="#8a8a94" />
          </marker>
          <marker
            id="arrhead-loop"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M0,0 L10,5 L0,10 z" fill="#7c5cff" />
          </marker>
        </defs>
        {edges.map((e, i) => {
          const a = nodeById[e.from];
          const b = nodeById[e.to];
          if (!a || !b) return null;

          if (e.loop) {
            // Curved back-arrow above the diagram
            const fromX = a.x + a.w / 2;
            const fromY = a.y;
            const toX = b.x + b.w / 2;
            const toY = b.y;
            const arcPeak = Math.max(8, Math.min(fromY, toY) - 70);
            const midX = (fromX + toX) / 2;
            const path = `M ${fromX} ${fromY} C ${fromX} ${arcPeak}, ${toX} ${arcPeak}, ${toX} ${toY}`;
            return (
              <g key={i}>
                <path
                  d={path}
                  stroke="#7c5cff"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                  fill="none"
                  markerEnd="url(#arrhead-loop)"
                  opacity="0.85"
                />
                {e.label && (
                  <text
                    x={midX}
                    y={arcPeak + 14}
                    fill="#7c5cff"
                    textAnchor="middle"
                    fontSize="9"
                  >
                    {e.label}
                  </text>
                )}
              </g>
            );
          }

          const ax = a.x + a.w;
          const ay = a.y + a.h / 2;
          const bx = b.x;
          const by = b.y + b.h / 2;
          return (
            <line
              key={i}
              x1={ax}
              y1={ay}
              x2={bx}
              y2={by}
              stroke="#8a8a94"
              strokeWidth="1"
              markerEnd="url(#arrhead)"
            />
          );
        })}
        {nodes.map((n) => (
          <g key={n.id}>
            <rect
              x={n.x}
              y={n.y}
              width={n.w}
              height={n.h}
              rx="4"
              fill="#0e0e10"
              stroke={n.accent ? "#7c5cff" : "#2a2a32"}
            />
            <text
              x={n.x + n.w / 2}
              y={n.y + n.h / 2 - 2}
              fill="#f5f5f7"
              textAnchor="middle"
            >
              {n.label}
            </text>
            {n.sub && (
              <text
                x={n.x + n.w / 2}
                y={n.y + n.h / 2 + 12}
                fill={n.accent ? "#7c5cff" : "#5a5a63"}
                textAnchor="middle"
                fontSize="9"
              >
                {n.sub}
              </text>
            )}
          </g>
        ))}
      </svg>
      {caption && (
        <div className="text-center text-fg-3 font-mono text-[10px] mt-2.5">
          {caption}
        </div>
      )}
    </div>
  );
}
