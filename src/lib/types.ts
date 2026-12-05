// "live" parts of VOXAM show no badge; the status line says what runs.
export type Status = "live" | "in progress" | "prototype" | "paused" | "experiment" | "internal";
export type GroupId = "platform" | "production" | "telephony" | "method";

export interface FlowNode {
  label: string;
  sub?: string;
  accent?: boolean;
}

export interface FlowLane {
  label?: string;
  nodes: FlowNode[];
}

export interface Flow {
  lanes: FlowLane[];
  caption?: string;
}

export interface Point {
  eyebrow: string;
  title: string;
  body: string;
}

export interface Fact {
  label: string;
  value: string;
}

// Rows of a measured-numbers table.
export interface LatencyRow {
  name: string;
  cols: (number | string)[];
  total: number;
  totalUnit?: string;
  best?: boolean;
}

export interface Measured {
  heading: string;
  caption: string;
  headers: string[];
  rows: LatencyRow[];
}

export interface TerminalLine {
  type: "cmd" | "out" | "ok";
  text: string;
}

// Legacy diagram types, still used by the unused arch-diagram component.
export interface DiagramNode {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  sub?: string;
  accent?: boolean;
}

export interface DiagramEdge {
  from: string;
  to: string;
  loop?: boolean;
  label?: string;
}

// A headline number. Every one names the document it comes from.
export interface Stat {
  value: string;
  label: string;
  source: string;
}

// A measured table, usually before and after a change. Cells are strings so
// the copy can say "34 of 42" or "not measured" instead of inventing a figure.
export interface MetricTable {
  heading: string;
  caption?: string;
  headers: string[];
  rows: { cells: string[]; best?: boolean }[];
  source: string;
  caveat?: string;
}

// A design decision, taken from an ADR (or the deploy notes) in the VOXAM repo.
export interface Decision {
  ref: string;
  title: string;
  why: string;
  status?: string;
}

// A numbered marker over a capture. x and y are percentages of the image
// size, so the marker stays on its spot at any width.
export interface ProofNote {
  x: number;
  y: number;
  head: string;
  text: string;
}

// Proof charts and tables drawn from data, by key (see components/proof/).
export type LiveProof =
  | "exam-timeline"
  | "exam-eval"
  | "exam-probe"
  | "chat-latency"
  | "deploy-latency"
  | "deploy-compose"
  | "deploy-https"
  | "ingestion-graph"
  | "ingestion-ocr"
  | "clat-graph";

// One proof item: a capture (with optional numbered notes) or a live component
// drawn from real data.
export interface Shot {
  file?: string;
  live?: LiveProof;
  title: string;
  caption: string;
  notes?: ProofNote[];
  // Widest the capture is drawn, in px.
  width?: number;
  source?: string;
}

// Hand-placed SVG diagrams (the style of the VOXAM study notes). Coordinates
// are in a 960-wide viewBox; the component handles colours, text and arrows.
export type BoxKind = "user" | "web" | "core" | "code" | "ext" | "store" | "plain" | "planned";

export interface SvgBox {
  x: number;
  y: number;
  w: number;
  h?: number;
  title?: string;
  lines?: string[];
  kind?: BoxKind;
  pill?: boolean;
  center?: boolean;
  // Makes the whole box a link (used by the system map on the home page).
  href?: string;
}

export interface SvgGroup {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
}

export interface SvgEdge {
  d: string;
  label?: string;
  lx?: number;
  ly?: number;
  anchor?: "start" | "middle" | "end";
  dashed?: boolean;
  arrow?: boolean;
}

export interface SvgText {
  x: number;
  y: number;
  text: string;
  bold?: boolean;
  anchor?: "start" | "middle" | "end";
}

export interface SvgDiagram {
  title: string;
  caption?: string;
  height: number;
  groups?: SvgGroup[];
  lifelines?: { x: number; y1: number; y2: number }[];
  boxes: SvgBox[];
  edges?: SvgEdge[];
  texts?: SvgText[];
}

// One flow from the browser to the backend and back, shown as a swimlane.
export type LoopLane = "browser" | "next" | "api" | "data";

export interface Loop {
  title: string;
  steps: { at: LoopLane; title: string; detail: string; file?: string }[];
  // What the front end decides or handles in this flow.
  front: Point[];
}

// A short silent replay rebuilt from a real session (not a screen recording).
export interface Replay {
  src: string;
  poster: string;
  width: number;
  height: number;
  title: string;
  caption: string;
}

// The short view of a long page: a few things worth talking about first, with
// the rest folded below.
export interface Brief {
  stats: Stat[];
  // Index of the one diagram shown up front.
  diagram: number;
  points: { title: string; body: string }[];
  // Index of the one capture or chart shown up front, for pages with no replay.
  shot?: number;
  // What is inside the folded "More proof" section.
  proofNote?: string;
}

export interface Project {
  brief?: Brief;
  id: string;
  num: string;
  mark: string;
  group: GroupId;
  eyebrow: string;
  title: string;
  blurb: string;
  summary: string;
  // Ways the same agent behaves, shown under the hook line.
  modes?: { name: string; body: string }[];
  status: Status;
  statusNote: string;
  tags: string[];
  stack: string[];
  facts: Fact[];
  flow: Flow;
  how: Point[];
  lessons: Point[];
  callout?: { title: string; body: string };
  commands?: { heading: string; lines: TerminalLine[] };
  replays?: Replay[];
  // Something not built enough for a full page: the summary and status only.
  stub?: boolean;
  measured?: Measured;
  diagrams?: SvgDiagram[];
  stats?: Stat[];
  decisions?: Decision[];
  metrics?: MetricTable[];
  metricsNote?: string;
  shots?: Shot[];
  limits?: string[];
  loop?: Loop;
}

export interface Group {
  id: GroupId;
  label: string;
  blurb: string;
}
