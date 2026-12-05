import type { Flow } from "./types";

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
      "Users, plans and credits, documents, exam sessions and reports, chat threads. Row-level security and credit changes through database functions. Auth is verified with signed JWTs checked against the provider's key set.",
  },
  {
    name: "Neo4j",
    role: "knowledge and mastery graph",
    holds:
      "Document → chapter → section → block → concept → question, plus curated CLAT content, the GK subgraph and student mastery. Vector and full-text indexes serve hybrid retrieval fused with RRF. Runs in a container on the production server, 5 ms from the API.",
  },
  {
    name: "Redis Stack",
    role: "fast state",
    holds:
      "LangGraph checkpoints (RedisJSON), the question-paper cache with a TTL, the Celery broker and task progress. Append-only log on, no eviction, so a live exam is never silently dropped.",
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
    title: "Code drives state, the model writes language",
    body: "Question order, probe caps and 'done' detection live in code. The exam agent was rebuilt around this after a scripted session broke.",
  },
  {
    title: "Score in code, give feedback with the model",
    body: "Totals and breakdowns are computed deterministically. The model writes the explanation over a code-built skeleton.",
  },
  {
    title: "Fix the plumbing before swapping models",
    body: "A profiling pass found caching problems that mattered more than the choice of model.",
  },
  {
    title: "Two generators beat one with a flag",
    body: "Adaptive practice and fixed mock papers have different shapes, so they are different agents.",
  },
  {
    title: "One graph, isolated subgraphs",
    body: "Curated, uploaded and scraped content share a schema without contaminating each other.",
  },
  {
    title: "Measure before moving anything",
    body: "Neo4j moved onto the server only after a benchmark showed 216 ms per round trip; the same 18 questions were rerun after (first word 5.31 s to 1.67 s).",
  },
  {
    title: "Judge by reading, not by a model",
    body: "Evals use gold labels and hand grading. A model judge was tried once, cost money, disagreed with careful reading on 13 answers, and was dropped.",
  },
  {
    title: "Archive, don't delete",
    body: "Replaced code is moved to an archive with a record of why, so comparisons stay reproducible.",
  },
];

export const TRADEOFFS: string[] = [
  "Voice agents run inside the API process, so a deploy ends live exams. The decision record says to revisit this when there is more than one server.",
  "Everything ours runs on one server: one point of failure. Customer data is in managed Postgres; nightly backups of the rest are the next step.",
  "gpt-4.1-mini, used by chat, retires on 14 January 2027. Each agent's model is one environment variable, and each has an eval to rerun on the replacement.",
  "Evals are small and graded by one reader. Every page gives the sample size, and the ranges where they matter.",
];
