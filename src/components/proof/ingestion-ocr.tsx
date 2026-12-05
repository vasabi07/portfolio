import ocr from "@/lib/data/proof/ocr-block.json";
import { Label, Panel } from "./frame";

// The page as captured from the chat's PDF viewer, beside the markdown stored
// on that section's ContentBlock (first part, verbatim).
const MARKS = [
  { x: 82, y: 38.8 },
  { x: 55, y: 52.6 },
  { x: 90, y: 57 },
];

const NOTES = [
  { head: "The heading becomes the section", text: "\"3.5 Drift of electrons and the origin of resistivity\" is read as a heading, and I make it a section of its own in the graph." },
  { head: "Equations come back as LaTeX", text: "Inline symbols and display equations, with their printed numbers such as (3.14)." },
  { head: "The figure is cut out", text: "I store it as its own image and keep the caption as text where it sat." },
];

function Mark({ n, className = "" }: { n: number; className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center w-[18px] h-[18px] rounded-full bg-accent text-white font-mono text-[10px] font-semibold ${className}`}
    >
      {n}
    </span>
  );
}

// Colours the maths and the image reference, and marks the first of each.
function Markdown({ text }: { text: string }) {
  const parts = text.split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+?\$|!\[[^\]]*\]\([^)]*\))/);
  const firstEquation = parts.findIndex((p) => p.startsWith("$$"));
  const firstImage = parts.findIndex((p) => p.startsWith("!["));
  return (
    <>
      {parts.map((p, i) => (
        <span
          key={i}
          className={p.startsWith("$") ? "text-warn" : p.startsWith("![") ? "text-ok" : undefined}
        >
          {i === firstEquation && <Mark n={2} className="mr-1.5" />}
          {i === firstImage && <Mark n={3} className="mr-1.5" />}
          {p}
        </span>
      ))}
    </>
  );
}

export function IngestionOcr() {
  return (
    <Panel>
      <div className="grid grid-cols-1 lg:grid-cols-[366px_minmax(0,1fr)] gap-5 items-start">
        <div>
          <Label>The PDF page</Label>
          <a
            href="/shots/ingestion/ocr-page.jpg"
            target="_blank"
            rel="noopener"
            className="relative mt-2 block max-w-[366px] border-none"
            aria-label="Open the page image full size"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/shots/ingestion/ocr-page.jpg" alt="NCERT physics page 5, section 3.5" className="block w-full rounded-[6px]" />
            {MARKS.map((m, i) => (
              <span
                key={i}
                aria-hidden
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${m.x}%`, top: `${m.y}%` }}
              >
                <Mark n={i + 1} />
              </span>
            ))}
          </a>
        </div>
        <div className="min-w-0">
          <Label>Section 3.5, as stored</Label>
          <div className="mt-2 max-h-[520px] overflow-y-auto rounded-[6px] border border-border-0 bg-bg-code p-3 [font-variant-ligatures:none] font-mono text-[11.5px] leading-[1.65] text-fg-1 whitespace-pre-wrap break-words">
            <div className="mb-2 flex items-center gap-2 text-fg-0">
              <Mark n={1} /> section: 3.5 DRIFT OF ELECTRONS AND THE ORIGIN OF RESISTIVITY
            </div>
            <Markdown text={ocr.text} />
          </div>
        </div>
      </div>
      <ol className="mt-4 m-0 p-0 list-none flex flex-col gap-3">
        {NOTES.map((n, i) => (
          <li key={n.head} className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-2">
            <Mark n={i + 1} className="mt-0.5" />
            <div>
              <div className="font-mono text-[13px] font-medium text-fg-0 leading-[1.5]">{n.head}</div>
              <div className="mt-0.5 font-mono text-[12.5px] leading-[1.6] text-fg-1">{n.text}</div>
            </div>
          </li>
        ))}
      </ol>
    </Panel>
  );
}
