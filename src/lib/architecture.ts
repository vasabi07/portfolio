import type { Flow, SvgDiagram } from "./types";

export const ARCH_FLOW: Flow = {
  lanes: [
    {
      label: "request path",
      nodes: [
        { label: "Browser", sub: "Next.js on Vercel · voxam.in" },
        { label: "nginx", sub: "HTTPS · api.voxam.in" },
        { label: "API", sub: "FastAPI", accent: true },
        { label: "Agents", sub: "LangGraph graphs" },
        { label: "Voice agents", sub: "asyncio tasks inside the API process" },
      ],
    },
    {
      label: "real time",
      nodes: [
        { label: "LiveKit Cloud", sub: "WebRTC room per session", accent: true },
        { label: "Deepgram", sub: "Flux in · Aura out" },
        { label: "Data channel", sub: "question · passage · state to the browser" },
      ],
    },
    {
      label: "background work",
      nodes: [
        { label: "Celery", sub: "correction · ingestion workers", accent: true },
        { label: "Scheduler", sub: "beat · daily GK scrape (local)" },
        { label: "Renderer", sub: "Express + Remotion" },
      ],
    },
    {
      label: "where it runs",
      nodes: [
        { label: "One DigitalOcean droplet", sub: "New York · Docker Compose", accent: true },
        { label: "Managed outside", sub: "Supabase · LiveKit · R2 · model APIs" },
      ],
    },
  ],
  caption: "// voxam · the four data stores are below",
};

export interface StoreRow {
  name: string;
  role: string;
  holds: string;
}

export const STORES: StoreRow[] = [
  {
    name: "Postgres",
    role: "system of record",
    holds:
      "Users, plans and credits, documents, exam sessions and reports, chat threads. I use row-level security and make credit changes through database functions. I verify signed JWTs against the provider's key set.",
  },
  {
    name: "Neo4j",
    role: "knowledge and mastery graph",
    holds:
      "Document → chapter → section → block → concept → question, plus my curated CLAT content, the GK subgraph and student mastery. Vector and full-text indexes serve hybrid retrieval fused with RRF. I run it in a container on the production server, 5 ms from the API.",
  },
  {
    name: "Redis Stack",
    role: "fast state",
    holds:
      "LangGraph checkpoints (RedisJSON), the question-paper cache with a TTL, the Celery broker and task progress. I keep the append-only log on and no eviction, so a live exam is never silently dropped.",
  },
  {
    name: "Object storage",
    role: "files",
    holds:
      "Browser uploads through presigned URLs, extracted figures, and the rendered GK cards.",
  },
];

export interface Principle {
  title: string;
  body: string;
}

export const PRINCIPLES: Principle[] = [
  {
    title: "My code drives state, the model writes the language",
    body: "I keep question order, probe caps and 'done' detection in code. I rebuilt the exam agent around this after a scripted session broke.",
  },
  {
    title: "I score in code and give feedback with the model",
    body: "I compute totals and breakdowns deterministically. The model writes the explanation over a skeleton my code builds.",
  },
  {
    title: "I fix the plumbing before swapping models",
    body: "Profiling showed me caching problems that mattered more than the choice of model.",
  },
  {
    title: "I would rather have two generators than one with a flag",
    body: "Adaptive practice and fixed mock papers have different shapes, so I made them different agents.",
  },
  {
    title: "I use one graph with isolated subgraphs",
    body: "My curated, uploaded and scraped content share a schema without contaminating each other.",
  },
  {
    title: "I measure before moving anything",
    body: "I moved Neo4j onto the server only after a benchmark showed 216 ms per round trip, and reran the same 18 questions after (first word 5.31 s to 1.67 s).",
  },
  {
    title: "Judged by reading, not by a model judge",
    body: "My evals use gold labels, and answers are graded by reading. I tried a model judge once: it cost money, disagreed with careful reading on 13 answers, and I dropped it.",
  },
  {
    title: "I archive instead of deleting",
    body: "I move replaced code to an archive with a record of why, so my comparisons stay reproducible.",
  },
];

export const TRADEOFFS: string[] = [
  "My voice agents run inside the API process, so a deploy ends live exams. My decision record says to revisit this when I have more than one server.",
  "I run everything of mine on one server: one point of failure. Customer data is in managed Postgres; nightly backups of the rest are my next step.",
  "gpt-4.1-mini, which my chat uses, retires on 14 January 2027. I keep each agent's model in one environment variable, and each has an eval to rerun on the replacement.",
  "My evals are small and graded by one reader. I give the sample size on every page, and the ranges where they matter.",
];

// The system map on the home page, in the same hand-placed SVG style as the
// per-agent diagrams. Every agent box links to its page.
export const SYSTEM_MAP: SvgDiagram = {
  title: "VOXAM: every agent, where it runs and what it talks to",
  caption:
    "Tap a box with an arrow to open its page. The browser also uploads files straight to R2 and listens to Postgres for status changes. I run the voice agents inside the API process, reports and ingestion in their own worker containers, and the daily GK pipeline still on my machine.",
  height: 712,
  groups: [
    { x: 10, y: 12, w: 940, h: 128, label: "voxam.in · Next.js 15 on Vercel (workspace and CLAT)" },
    { x: 250, y: 174, w: 700, h: 388, label: "DigitalOcean droplet, New York · api.voxam.in" },
    { x: 262, y: 200, w: 448, h: 244, label: "FastAPI process" },
    { x: 722, y: 200, w: 216, h: 244, label: "Celery workers" },
  ],
  boxes: [
    { x: 22, y: 38, w: 220, h: 90, kind: "web", title: "In the browser (React)", href: "/work/web", lines: ["streaming chat and PDF,", "exam room, mock runner,", "uploads, reports"] },
    { x: 262, y: 38, w: 200, h: 90, kind: "web", title: "Middleware", lines: ["sign-in gate on product", "pages, region for", "pricing"] },
    { x: 480, y: 38, w: 222, h: 90, kind: "web", title: "Server actions + Prisma", lines: ["documents, exams and", "reports, read and written", "in Postgres"] },
    { x: 720, y: 38, w: 218, h: 90, kind: "web", title: "Route handlers", lines: ["chat stream proxy, PDF", "proxy, payment order", "and webhook"] },
    { x: 10, y: 352, w: 220, kind: "ext", title: "LiveKit Cloud", lines: ["WebRTC room per session:", "audio both ways, a data", "channel for the cards; the", "voice agents join it"] },
    { x: 10, y: 466, w: 220, kind: "ext", title: "Deepgram", lines: ["Flux: speech to text", "Aura-2: text to speech", "(Sarvam for Indian languages)"] },

    { x: 274, y: 226, w: 205, h: 92, kind: "core", title: "Voice Exam Agent", href: "/work/exam", lines: ["CLAT passages or any", "uploaded document; code", "moves the exam"] },
    { x: 493, y: 226, w: 205, h: 92, kind: "core", title: "Learn Agent", href: "/work/learn", lines: ["voice tutor over the", "student's notes; web", "search when they run out"] },
    { x: 274, y: 336, w: 205, h: 92, kind: "core", title: "Document Chat Agent", href: "/work/chat", lines: ["search first, then the", "model; cites pages, says", "what is not covered"] },
    { x: 493, y: 336, w: 205, h: 92, kind: "core", title: "Question-Paper Agents", href: "/work/papers", lines: ["model planner for practice,", "fixed blueprint for", "CLAT mocks"] },
    { x: 734, y: 226, w: 192, h: 92, kind: "core", title: "Correction Agent", href: "/work/correction", lines: ["code scores, the model", "writes feedback;", "updates mastery"] },
    { x: 734, y: 336, w: 192, h: 92, kind: "core", title: "Ingestion", href: "/work/ingestion", lines: ["vision OCR per page,", "sections, concepts,", "questions to the graph"] },

    { x: 274, y: 464, w: 205, kind: "store", title: "Neo4j", lines: ["content graph, vectors,", "GK subgraph, mastery"] },
    { x: 493, y: 464, w: 205, kind: "store", title: "Redis Stack", lines: ["checkpoints, paper cache,", "Celery broker, progress"] },
    { x: 734, y: 464, w: 192, kind: "plain", title: "How it runs", href: "/work/deploy", lines: ["health checks, limits,", "restart policies"] },

    { x: 10, y: 606, w: 220, kind: "store", title: "Postgres (Supabase)", lines: ["users, credits, sessions,", "reports, threads; sign-in"] },
    { x: 250, y: 606, w: 200, kind: "store", title: "R2 object storage", lines: ["uploads, figures,", "rendered GK cards"] },
    { x: 470, y: 606, w: 230, kind: "ext", title: "Model APIs", lines: ["OpenAI, DeepInfra and", "others; one setting each"] },
    { x: 720, y: 606, w: 230, kind: "core", title: "GK Scraper Pipeline", href: "/work/gk", lines: ["runs daily on my machine:", "news to notes and questions"] },
  ],
  edges: [
    { d: "M829 128 V160 H690 V198", label: "chat stream, files", lx: 836, ly: 156 },
    { d: "M200 128 V156 H600 V198", label: "HTTPS with token, straight from the browser", lx: 212, ly: 170 },
    { d: "M120 128 V350", label: "audio + cards", lx: 128, ly: 260 },
    { d: "M230 392 H244 V266 H272" },
    { d: "M230 505 H254 V296 H272", dashed: true },
    { d: "M376 444 V462" },
    { d: "M595 444 V462" },
    { d: "M830 444 V452 H660 V462" },
    { d: "M600 562 V584", arrow: false },
    { d: "M120 584 H600", arrow: false },
    { d: "M120 584 V604" },
    { d: "M350 584 V604" },
    { d: "M585 584 V604" },
    { d: "M835 606 V562", label: "stories to Neo4j, cards to R2", lx: 828, ly: 588, anchor: "end" },
  ],
};
