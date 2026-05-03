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

export interface LatencyRow {
  name: string;
  cols: (number | string)[];
  total: number;
  totalUnit?: string;
  best?: boolean;
}

export interface TerminalLine {
  type: "cmd" | "out" | "ok";
  text: string;
}

export interface ProjectFeature {
  eyebrow: string;
  title: string;
  body: string;
}

export interface Project {
  id: string;
  num: string;
  mark: string;
  eyebrow: string;
  title: string;
  blurb: string;
  summary: string;
  tags: string[];
  stack: string[];
  latencyLabel: string;
  metrics: { label: string; value: string }[];
  diagram: {
    nodes: DiagramNode[];
    edges: DiagramEdge[];
    caption: string;
    viewBox?: string;
  };
  latency: {
    caption: string;
    headers: string[];
    rows: LatencyRow[];
  };
  latencyHeading?: string;
  terminal: TerminalLine[];
  callout?: { title: string; body: string };
  features?: ProjectFeature[];
}

export const PROJECTS: Project[] = [
  // ── 01 VOXAM EXAM AGENT ──────────────────────────────────────────────
  {
    id: "voxam",
    num: "01",
    mark: "V/",
    eyebrow: "VOICE · MULTIMODAL",
    title: "VOXAM Exam Agent",
    blurb:
      "Real-time voice AI examiner for CLAT. Adaptive proctor that renders figures and LaTeX on screen while speaking the question.",
    summary:
      "Real-time voice AI examiner for Indian competitive entrance exams. Adaptive proctor that probes understanding over rote recall. Renders figures and LaTeX equations on screen while speaking the question — voice + visual multimodal exams that work for STEM. ~800ms turn latency. Post-exam Bloom's-level diagnostic with personalized study recommendations. Two modes: EXAM (strict, no hints, timed) and LEARN (interactive, follow-up questions, hints on demand). Same agent, different state machine. Session memory persisted, reconnect-safe.",
    tags: ["WebRTC", "multimodal", "LangGraph"],
    stack: [
      "WebRTC",
      "Streaming STT",
      "Streaming TTS",
      "LangGraph",
      "Multimodal",
      "KaTeX",
      "Redis checkpointing",
      "Database",
    ],
    latencyLabel: "~800ms v2v",
    metrics: [
      { label: "voice-to-voice (median)", value: "~800ms" },
      { label: "modes", value: "exam · learn" },
      { label: "diagnostic", value: "Bloom's 6-level" },
    ],
    diagram: {
      viewBox: "0 0 720 230",
      nodes: [
        { id: "graphdb", x: 8, y: 108, w: 78, h: 34, label: "Graph DB", sub: "questions" },
        {
          id: "payload",
          x: 100,
          y: 108,
          w: 116,
          h: 34,
          label: "Payload",
          sub: "{spoken, img, latex}",
        },
        {
          id: "frontend",
          x: 232,
          y: 50,
          w: 132,
          h: 32,
          label: "Frontend",
          sub: "figure + KaTeX",
        },
        { id: "tts", x: 232, y: 162, w: 132, h: 32, label: "TTS", sub: "streaming" },
        { id: "student", x: 380, y: 108, w: 70, h: 34, label: "Student", sub: "voice" },
        { id: "stt", x: 462, y: 108, w: 70, h: 34, label: "STT", sub: "streaming" },
        {
          id: "evaluator",
          x: 544,
          y: 108,
          w: 168,
          h: 34,
          label: "Evaluator",
          sub: "LangGraph · probe / advance",
          accent: true,
        },
        {
          id: "redis",
          x: 544,
          y: 178,
          w: 168,
          h: 30,
          label: "Redis",
          sub: "session memory · reconnect-safe",
        },
      ],
      edges: [
        { from: "graphdb", to: "payload" },
        { from: "payload", to: "frontend" },
        { from: "payload", to: "tts" },
        { from: "frontend", to: "student" },
        { from: "tts", to: "student" },
        { from: "student", to: "stt" },
        { from: "stt", to: "evaluator" },
        { from: "evaluator", to: "redis" },
        { from: "evaluator", to: "graphdb", loop: true, label: "next question" },
      ],
      caption: "// voxam · multimodal voice + visual · evaluator drives the loop",
    },
    latencyHeading: "Voice-to-voice latency",
    latency: {
      caption: "// median turn · streaming TTS overlaps with question lookup",
      headers: ["provider", "stt", "llm", "tts", "total", ""],
      rows: [
        { name: "voxam (ours)", cols: [180, 300, 320], total: 800, best: true },
        { name: "vapi", cols: [200, 400, 350], total: 950 },
        { name: "retell", cols: [180, 380, 340], total: 900 },
      ],
    },
    callout: {
      title: "voice + visual",
      body: "Voice exams traditionally can't ask 'label the part of the brain at position 3' or 'compute the half-life given k = ...' — students can't see the figure or equation. We solved it: every question carries spoken text, image URL, and LaTeX. The proctor speaks the prose; the screen renders the figure with KaTeX inline. STEM accessibility, not text-only.",
    },
    features: [
      {
        eyebrow: "MODES",
        title: "EXAM vs LEARN — same agent, different state machine",
        body: "EXAM mode is strict, no hints, timed 30-min sessions. LEARN mode is interactive: the proctor probes partial answers ('you mentioned the medulla — what does it specifically control?'), allows hints, no time pressure. Mode is selected per session.",
      },
      {
        eyebrow: "PAYLOAD",
        title: "Multimodal question contract",
        body: "Question { spoken_text · image_url · equation_latex · bloom_level · difficulty · key_points }. TTS reads spoken_text (math spelled as words). Frontend renders the figure and KaTeX inline. key_points are used by the grader, never shown to the student.",
      },
      {
        eyebrow: "QUESTION QUALITY",
        title: "Bloom's-balanced, figure-aware",
        body: "Questions are auto-generated per section during ingestion. Each gets a Bloom's tag (remember / understand / apply / analyze / evaluate / create) and links to the source figure if the section has one. The QP isn't 'questions on chapter 6' — it's a balanced spread across cognitive levels.",
      },
      {
        eyebrow: "ADAPTIVE",
        title: "LEARN-mode follow-ups via LangGraph",
        body: "The next-question decision is a LangGraph node that sees the full conversation and decides: probe deeper, move on, or offer a hint. EXAM mode keeps the proctor neutral and timed; LEARN mode opens up follow-up questions on partial answers.",
      },
      {
        eyebrow: "DIAGNOSTIC",
        title: "Post-exam Bloom's-level report",
        body: "After the exam, a deep-analysis grading model reviews the full transcript against the QP rubric. Outputs Bloom's-level breakdown (strengths vs gaps), difficulty-level accuracy (easy/medium/hard), per-question scoring with reasoning, and personalized study recommendations. Generated as PDF + dashboard.",
      },
      {
        eyebrow: "SAFETY",
        title: "Strict-mode resists hint-leak attempts",
        body: "EXAM-mode prompts were A/B'd against adversarial attempts to extract answers or hints. No hint leakage on the evaluation set. Recordings opt-in per session.",
      },
    ],
    terminal: [
      { type: "cmd", text: "session=4f2a · mode=EXAM · 30min · started" },
      { type: "out", text: "proctor: \"name the parts of the brain that control balance\"" },
      { type: "out", text: "[screen renders Figure 6.1 — labelled brain diagram]" },
      { type: "out", text: "student: \"the cerebellum and... the medulla\"" },
      { type: "out", text: "evaluator → marked · advance · 22 questions left" },
      { type: "ok", text: "answered · ~800ms voice-to-voice" },
      { type: "out", text: "" },
      { type: "cmd", text: "session=7c2b · mode=LEARN · interactive · started" },
      { type: "out", text: "proctor: \"name the parts of the brain that control balance\"" },
      { type: "out", text: "student: \"the cerebellum and... the medulla\"" },
      { type: "out", text: "evaluator → partial · probe deeper" },
      {
        type: "out",
        text: "proctor: \"you mentioned the medulla — what does it specifically control?\"",
      },
      { type: "out", text: "student: \"involuntary actions like breathing and heart rate\"" },
      { type: "out", text: "evaluator → strong · advance" },
      { type: "ok", text: "answered · ~800ms voice-to-voice" },
    ],
  },

  // ── 02 PHONE AGENT ───────────────────────────────────────────────────
  {
    id: "phone",
    num: "02",
    mark: "P/",
    eyebrow: "VOICE · TELEPHONY",
    title: "Phone Agent",
    blurb:
      "Real-time inbound/outbound voice agent. Sub-half-second turn latency. Tool-calling for live actions: bookings, calendar, CRM updates.",
    summary:
      "Real-time inbound/outbound voice agent on production telephony. Tool-calling: the LLM has live access to calendar, availability, and CRM during the call, so the caller leaves with a confirmed booking — not a callback promise. Streaming end-to-end: STT dispatches on partial transcripts, the LLM emits tokens, and TTS plays comma-bounded chunks before the LLM finishes generating. ~410ms voice-to-voice on the median turn. Geo-aware TTS picked per caller region for the lowest TTFT. Conversational bridging phrases fill 1-2s tool gaps so the caller never hears dead air. Edge-deployed for low RTT.",
    tags: ["streaming", "tool-calling", "telephony"],
    stack: [
      "Twilio",
      "WebSocket",
      "Streaming STT",
      "Streaming TTS",
      "Tool calling",
      "LangGraph",
      "Python",
    ],
    latencyLabel: "~410ms e2e",
    metrics: [
      { label: "voice-to-voice (median)", value: "~410ms" },
      { label: "live tool calls", value: "calendar · CRM" },
      { label: "auth", value: "JWT · per-tenant" },
    ],
    diagram: {
      viewBox: "0 0 870 230",
      nodes: [
        { id: "caller", x: 8, y: 96, w: 64, h: 34, label: "Caller", sub: "PSTN" },
        { id: "tw", x: 88, y: 96, w: 80, h: 34, label: "Twilio", sub: "media stream" },
        { id: "stt", x: 184, y: 96, w: 110, h: 34, label: "STT", sub: "streaming · partial" },
        {
          id: "llm",
          x: 310,
          y: 96,
          w: 130,
          h: 34,
          label: "tool-calling LLM",
          sub: "tokens streamed",
          accent: true,
        },
        { id: "tts", x: 456, y: 96, w: 120, h: 34, label: "TTS", sub: "chunked playback" },
        { id: "out", x: 592, y: 96, w: 116, h: 34, label: "Caller", sub: "audio out" },
        {
          id: "sms",
          x: 720,
          y: 96,
          w: 142,
          h: 34,
          label: "SMS / WhatsApp",
          sub: "post-call confirm",
        },
        {
          id: "tools",
          x: 268,
          y: 178,
          w: 146,
          h: 34,
          label: "Tools",
          sub: "calendar · CRM · lookup",
        },
        {
          id: "bridge",
          x: 432,
          y: 178,
          w: 146,
          h: 34,
          label: "Bridging",
          sub: "fills 1–2s gaps",
        },
      ],
      edges: [
        { from: "caller", to: "tw" },
        { from: "tw", to: "stt" },
        { from: "stt", to: "llm" },
        { from: "llm", to: "tts" },
        { from: "tts", to: "out" },
        { from: "out", to: "sms" },
        { from: "llm", to: "tools" },
        { from: "llm", to: "bridge" },
      ],
      caption: "// phone-agent · streaming · TTS plays before LLM finishes",
    },
    latencyHeading: "Latency budget · streaming overlap",
    latency: {
      caption: "// median turn · stages overlap, total is e2e not sum",
      headers: ["stage", "TTFT", ""],
      rows: [
        { name: "STT (partial dispatch)", cols: [], total: 80 },
        { name: "LLM TTFT", cols: [], total: 200 },
        { name: "TTS first chunk", cols: [], total: 130 },
        { name: "voice-to-voice (e2e)", cols: [], total: 410, best: true },
      ],
    },
    callout: {
      title: "the streaming insight",
      body: "410ms isn't 80 + 200 + 130 added serially. STT dispatches the LLM on partial transcripts, the LLM streams tokens, and TTS plays comma-bounded chunks before the LLM has finished generating. Three stages overlap; e2e is faster than the sum.",
    },
    features: [
      {
        eyebrow: "TOOL CALLING",
        title: "Live actions, not callback promises",
        body: "The LLM has real tools wired during the call: check_availability, hold_slot, lookup_caller, update_crm. Caller asks for a slot tomorrow — the agent checks, holds, and confirms before they hang up.",
      },
      {
        eyebrow: "BRIDGING",
        title: "No dead air on tool gaps",
        body: "Calendar lookups can take 1–2s. The agent fills the gap with conversational bridging phrases ('let me check that for you...') so the caller never sits in silence. Phrase pool is randomized so it doesn't sound robotic.",
      },
      {
        eyebrow: "GEO TTS",
        title: "Region-picked voice for lowest TTFT",
        body: "Indian callers hit one regional TTS endpoint; global callers hit another. Selection happens at session start based on caller region — TTFT improvement is large enough to feel.",
      },
      {
        eyebrow: "MODEL PICK",
        title: "Benchmarked, not guessed",
        body: "Frontier models, fast tool-calling models, and provider-hosted small models tested on the same eval set. Picked the one that holds up on tool calls at ≤500ms TTFT without hallucinating booking details. Fallback chain handles provider hiccups without dropping the call.",
      },
      {
        eyebrow: "SECURITY",
        title: "JWT auth · scoped per tenant",
        body: "WebSocket connection is JWT-authed. Each session is scoped to a single tenant — no cross-tenant data leakage by construction. Recordings opt-in per call.",
      },
      {
        eyebrow: "EVAL",
        title: "Phone-text harness on golden flows",
        body: "Pricing, availability, booking, reschedule, cancellation, escalation-to-human. Each scenario validated on transcript + tool-call sequence. Regression-tested on every prompt change.",
      },
    ],
    terminal: [
      { type: "cmd", text: "incoming call · region=IN · session=8a3c" },
      { type: "out", text: "ws gateway up · streaming stt connected · regional tts ready" },
      { type: "out", text: "caller: \"do you have a slot tomorrow afternoon?\"" },
      { type: "out", text: "stt → partial transcript · llm dispatched" },
      { type: "out", text: "tool · check_availability(date=2026-05-04)" },
      { type: "out", text: "bridge · \"let me check that for you...\"" },
      { type: "out", text: "tool result · 3 slots open (2pm, 3pm, 4pm)" },
      { type: "out", text: "tts → chunked playback (started before llm finished)" },
      { type: "out", text: "caller: \"2pm works\"" },
      { type: "out", text: "tool · hold_slot(2pm) → confirmation #b91f" },
      { type: "out", text: "post-call · sms + whatsapp confirmation sent" },
      { type: "ok", text: "booked · ~410ms median turn · session ended" },
    ],
  },

  // ── 03 HYBRID RAG AGENT ──────────────────────────────────────────────
  {
    id: "rag",
    num: "03",
    mark: "R/",
    eyebrow: "RETRIEVAL · AGENTIC",
    title: "Hybrid RAG Agent",
    blurb:
      "Production agentic RAG over a graph database. Hybrid retrieval, concept-graph traversal, vision-first ingestion. ~2s factoid TTFB.",
    summary:
      "Agentic RAG over a graph database. Hybrid retrieval (vector + keyword + RRF) plus concept-graph traversal: when a query names multiple concepts, the retriever walks concept edges to surface topically-sibling chunks the vector search misses (same-doc only — never cross-doc for user uploads). Vision-first ingestion preserves heading hierarchy, LaTeX equations, and figure descriptions from textbook PDFs. Tool-selection routing via LangGraph — no separate router LLM. Page-accurate citations clickable into the PDF viewer. Validated end-to-end on biology and chemistry textbooks: 23/23 golden questions pass with ~2s factoid TTFB and ~3s conceptual TTFB.",
    tags: ["LangGraph", "Graph DB", "RAG"],
    stack: [
      "LangGraph",
      "Graph Database",
      "Embeddings",
      "Vision OCR",
      "Streaming",
      "WebRTC",
      "Background Tasks",
    ],
    latencyLabel: "~2s TTFB",
    metrics: [
      { label: "factoid TTFB", value: "~2.0s" },
      { label: "eval pass rate", value: "23/23" },
      { label: "TTFB reduction", value: "57%" },
    ],
    diagram: {
      viewBox: "0 0 720 230",
      nodes: [
        { id: "query", x: 8, y: 108, w: 58, h: 34, label: "Query", sub: "user" },
        {
          id: "agent",
          x: 82,
          y: 108,
          w: 84,
          h: 34,
          label: "Agent",
          sub: "tool routing",
          accent: true,
        },
        { id: "factoid", x: 184, y: 56, w: 138, h: 30, label: "factoid", sub: "vec + kw + RRF" },
        {
          id: "concept",
          x: 184,
          y: 110,
          w: 138,
          h: 30,
          label: "multi-concept",
          sub: "graph traversal",
          accent: true,
        },
        { id: "structure", x: 184, y: 164, w: 138, h: 30, label: "structure", sub: "section walk" },
        { id: "graphdb", x: 342, y: 110, w: 90, h: 30, label: "Graph DB", sub: "embed + concepts" },
        { id: "compose", x: 452, y: 110, w: 84, h: 30, label: "Compose", sub: "grounded" },
        {
          id: "response",
          x: 556,
          y: 110,
          w: 154,
          h: 30,
          label: "Response",
          sub: "answer + citations",
        },
      ],
      edges: [
        { from: "query", to: "agent" },
        { from: "agent", to: "factoid" },
        { from: "agent", to: "concept" },
        { from: "agent", to: "structure" },
        { from: "factoid", to: "graphdb" },
        { from: "concept", to: "graphdb" },
        { from: "structure", to: "graphdb" },
        { from: "graphdb", to: "compose" },
        { from: "compose", to: "response" },
        { from: "compose", to: "agent", loop: true, label: "iterate" },
      ],
      caption: "// agentic-rag · agent picks retrieval tool · loops until grounded",
    },
    latencyHeading: "TTFB by query type",
    latency: {
      caption: "// time-to-first-byte, median · measured against targets",
      headers: ["query type", "target", "TTFB", ""],
      rows: [
        { name: "factoid", cols: ["≤3.0s"], total: 2000, best: true },
        { name: "conceptual", cols: ["≤5.0s"], total: 3000 },
        { name: "summarize", cols: ["≤3.0s"], total: 1800 },
      ],
    },
    callout: {
      title: "the audit",
      body: "57% TTFB cut (4.6s → 2.0s) with zero model swaps. End-to-end phase-level timing surfaced two ~500ms wedges: a database driver recreated per retrieval, and a docs-list query running twice per turn. Both fixed inline. Engineering judgment > model shopping.",
    },
    features: [
      {
        eyebrow: "INGESTION",
        title: "Vision-first PDF pipeline",
        body: "PDFs route through a vision OCR layer that returns markdown with proper heading hierarchy, LaTeX equations, and figure descriptions in a single call. Replaces a 4-step LLM-heavy pipeline (text extract → heading detection → image filter → caption). ~3s per 13-page chapter, ~6s per 28-page chapter. Auto-falls back to legacy pipeline on outage.",
      },
      {
        eyebrow: "MATH · EQUATIONS",
        title: "LaTeX end-to-end",
        body: "Chemistry textbooks with subscripts, superscripts, integrals, and Greek letters used to extract as garbled text. Now flows through as proper LaTeX — retrieval matches the equation, the answer renders it inline. Tested on Class 12 NCERT Chemistry kinetics: rate equations, half-life, Arrhenius all answered with correct LaTeX.",
      },
      {
        eyebrow: "CITATIONS",
        title: "Page-accurate, clickable",
        body: "Every answer cites source page + section. Page numbers deep-link the PDF viewer to the exact page (?view=<doc>&page=<N>). Section and figure references survive across chat turns via thread-scoped checkpointing.",
      },
      {
        eyebrow: "EVAL",
        title: "23/23 on the golden set",
        body: "Two-domain harness across biology (13/13) and chemistry (10/10). Covers factoid, conceptual, comparison, summarization, math/equation, anaphora resolution, and out-of-scope disclaimer. All pass.",
      },
      {
        eyebrow: "MULTIMODAL",
        title: "Same corpus drives the voice exam",
        body: "VOXAM exam agent reads from the same RAG corpus: questions reference figures and equations that render visually while the proctor speaks the question. Voice + visual = accessible STEM exams.",
      },
      {
        eyebrow: "RESILIENCE",
        title: "Three-layer fallback chain",
        body: "Frontier vision LLM → fast tool-routing model → fallback model. Vision OCR auto-falls back to legacy pipeline on API errors. Singleton database driver, per-thread caching, no recreation on hot paths.",
      },
    ],
    terminal: [
      { type: "cmd", text: 'ask: "compare voluntary and involuntary actions"' },
      { type: "out", text: "routing → multi-concept · graph traversal" },
      {
        type: "out",
        text: "retrieved · 4 sections (medulla, fore-brain, reflex arc) + 1 figure",
      },
      { type: "out", text: "cited · page 4-6 · Figure 6.3" },
      { type: "ok", text: "answered · 2.1s TTFB" },
      { type: "out", text: "" },
      { type: "cmd", text: 'ask: "integrated rate equation for first order reaction"' },
      { type: "out", text: "routing → factoid · vec + kw + RRF" },
      { type: "out", text: "retrieved · section 3.3.2 + 1 figure" },
      { type: "out", text: "answer · [R] = [R]₀ e^(-kt)  (KaTeX inline)" },
      { type: "out", text: "cited · page 11 · section 3.3.2" },
      { type: "ok", text: "answered · 3.7s TTFB" },
    ],
  },

  // ── 04 GK SCRAPER PIPELINE ───────────────────────────────────────────
  {
    id: "scraper",
    num: "04",
    mark: "G/",
    eyebrow: "PIPELINE · AUTOMATION",
    title: "GK Scraper Pipeline",
    blurb:
      "Daily CLAT current affairs. 13 RSS feeds, auto-curated and rendered to Instagram.",
    summary:
      "Automated daily CLAT current affairs pipeline. Runs at 4 AM IST via cron scheduler. Fetches 600+ articles from 13 RSS feeds (major Indian news sources), fills category gaps via web search, curates top 10 CLAT-relevant stories via a fast LLM with code-based category balancing, extracts full article text via web scraper with paywall detection and automatic search fallback. Generates nuggets with headlines, key facts, legal relevance, and MCQs. Runs 6 deterministic quality checks (content safety, relevance, completeness, category balance). Persists to a graph database for content tracking and curriculum progress. A renderer microservice generates 1080×1080 Instagram cards, uploads to CDN, and publishes as a carousel via Instagram API.",
    tags: ["LangGraph", "Graph DB", "automation"],
    stack: ["LangGraph", "Graph Database", "CDN", "Cron Scheduler"],
    latencyLabel: "~4min",
    metrics: [
      { label: "feeds scanned", value: "13 RSS" },
      { label: "pipeline runtime", value: "~4min" },
      { label: "articles / day", value: "600+" },
    ],
    diagram: {
      nodes: [
        { id: "rss", x: 8, y: 35, w: 78, h: 38, label: "RSS Feeds", sub: "13 sources" },
        { id: "search", x: 98, y: 35, w: 78, h: 38, label: "Web Search", sub: "gap fill" },
        { id: "curate", x: 188, y: 35, w: 58, h: 38, label: "LLM", sub: "curate", accent: true },
        { id: "extract", x: 258, y: 35, w: 90, h: 38, label: "Extract + Gen", sub: "scraper + LLM" },
        { id: "gate", x: 365, y: 140, w: 82, h: 38, label: "Quality Gate", sub: "6 checks" },
        { id: "db", x: 459, y: 140, w: 72, h: 38, label: "Graph DB", sub: "persist" },
        { id: "render", x: 543, y: 140, w: 70, h: 38, label: "Renderer", sub: "cards" },
        { id: "ig", x: 625, y: 140, w: 72, h: 38, label: "Instagram", sub: "post" },
      ],
      edges: [
        { from: "rss", to: "search" },
        { from: "search", to: "curate" },
        { from: "curate", to: "extract" },
        { from: "extract", to: "gate" },
        { from: "gate", to: "db" },
        { from: "db", to: "render" },
        { from: "render", to: "ig" },
      ],
      caption: "// gk-pipeline · daily · cron @ 4 AM IST",
    },
    latency: {
      caption: "// daily pipeline breakdown (seconds)",
      headers: ["stage", "fetch", "curate", "render", "total", ""],
      rows: [
        { name: "gk-pipeline (ours)", cols: [40, 80, 130], total: 250, totalUnit: "s", best: true },
        { name: "manual workflow", cols: [1200, 2400, 1800], total: 5400, totalUnit: "s" },
      ],
    },
    terminal: [
      { type: "cmd", text: "gk-pipeline run --date 2026-04-22" },
      { type: "out", text: "fetched 13 RSS feeds · 623 articles" },
      { type: "out", text: "gap-fill: sports, awards, environment" },
      { type: "out", text: "curated top 10 · category-balanced" },
      { type: "out", text: "extracted full text · 2 paywalled → search fallback" },
      { type: "out", text: "quality gate passed · 6/6 checks" },
      { type: "out", text: "persisted · rendered 10 cards" },
      { type: "ok", text: "posted carousel · ~4min" },
    ],
  },

  // ── 05 CORRECTION AGENT ──────────────────────────────────────────────
  {
    id: "correction",
    num: "05",
    mark: "C/",
    eyebrow: "EVALUATION · POST-EXAM",
    title: "Correction Agent",
    blurb:
      "Post-exam evaluation. Per-question scoring with concept tagging. Instantly available.",
    summary:
      "Post-exam evaluation pipeline triggered as a background task when an exam session ends. Fetches the question paper and full voice transcript, then evaluates each question individually: extracts the student’s answer from the transcript, a strong LLM scores it against the expected answer and source passage, generates a detailed explanation of what was right or wrong, and tags tested concepts with their cognitive level. Aggregates into overall performance metrics with strengths, weaknesses, and topic gaps. Generates a structured correction report stored in the database and available to the student immediately after exam completion.",
    tags: ["LangGraph", "evaluation"],
    stack: ["LangGraph", "Background Tasks", "Database"],
    latencyLabel: "instant",
    metrics: [
      { label: "evaluation", value: "per-question" },
      { label: "concept tagging", value: "cognitive level" },
      { label: "availability", value: "instant" },
    ],
    diagram: {
      nodes: [
        { id: "trigger", x: 10, y: 80, w: 80, h: 40, label: "Exam End", sub: "trigger" },
        { id: "fetch", x: 110, y: 80, w: 100, h: 40, label: "Fetch", sub: "QP + transcript" },
        {
          id: "eval",
          x: 230,
          y: 80,
          w: 110,
          h: 40,
          label: "Strong LLM",
          sub: "per-Q eval",
          accent: true,
        },
        { id: "score", x: 360, y: 25, w: 100, h: 36, label: "Scoring", sub: "per-question" },
        { id: "concepts", x: 360, y: 135, w: 100, h: 36, label: "Concepts", sub: "cognitive level" },
        { id: "report", x: 480, y: 80, w: 95, h: 40, label: "Report", sub: "structured" },
        { id: "db", x: 595, y: 40, w: 75, h: 36, label: "Database", sub: "store" },
        { id: "dashboard", x: 595, y: 120, w: 95, h: 36, label: "Dashboard", sub: "student view" },
      ],
      edges: [
        { from: "trigger", to: "fetch" },
        { from: "fetch", to: "eval" },
        { from: "eval", to: "score" },
        { from: "eval", to: "concepts" },
        { from: "score", to: "report" },
        { from: "concepts", to: "report" },
        { from: "report", to: "db" },
        { from: "report", to: "dashboard" },
      ],
      caption: "// correction-agent · async eval · instant availability",
    },
    latency: {
      caption: "// evaluation method comparison",
      headers: ["method", "per-Q eval", "concepts", "cognitive", "total", ""],
      rows: [
        {
          name: "correction (ours)",
          cols: ["✓", "✓", "✓"],
          total: 100,
          totalUnit: "%",
          best: true,
        },
        { name: "rubric-only", cols: ["✓", "—", "—"], total: 45, totalUnit: "%" },
        { name: "manual grader", cols: ["✓", "partial", "—"], total: 70, totalUnit: "%" },
      ],
    },
    terminal: [
      { type: "cmd", text: "correction run --session 4f2a" },
      { type: "out", text: "fetched paper · 15 questions · 5 passages" },
      { type: "out", text: "loaded transcript · 30min · 22 turns" },
      { type: "out", text: "evaluating per-question · concept tagging" },
      { type: "out", text: "aggregated scores · strengths + weaknesses" },
      { type: "ok", text: "report stored · available to student" },
    ],
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.id === slug);
}
