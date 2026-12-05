import type { SvgBox, SvgDiagram } from "../types";

// Hand-placed diagrams in the style of the VOXAM study notes
// (docs/topics/voice_exam_correction_notes.html, chat_sse_streaming_notes.html).
// Every label is taken from those notes, the ADRs or the deployment notes.

// A lifeline head for sequence diagrams: a centred box above a dashed line.
function head(x: number, title: string, line: string, kind: SvgBox["kind"]): SvgBox {
  return { x: x - 85, y: 14, w: 170, title, lines: [line], kind, center: true };
}

// ── Voice exam ──────────────────────────────────────────────────────────
const EXAM_SYSTEM: SvgDiagram = {
  title: "The system around one voice exam",
  caption:
    "The voice agent runs inside the API process. One model call per answer; question reads are templates. The report is made afterwards by a separate worker.",
  height: 548,
  groups: [
    {
      x: 440,
      y: 30,
      w: 510,
      h: 262,
      label: "FastAPI process (the voice agent runs inside it)",
    },
  ],
  boxes: [
    {
      x: 10, y: 46, w: 210, kind: "user", title: "Student's browser",
      lines: ["/exam page (Next.js)", "mic and speaker", "passage, options, figure", "data channel events:", "question, passage, probe,", "answer_registered,", "exam_complete"],
    },
    { x: 250, y: 80, w: 160, kind: "ext", title: "LiveKit Cloud", lines: ["audio both ways", "+ the data channel"] },
    { x: 455, y: 56, w: 230, kind: "core", title: "Voice loop", lines: ["realtime_exam.py", "Flux in, turn lock, guardrails,", "Aura out, data channel"] },
    {
      x: 455, y: 150, w: 230, h: 128, kind: "core", title: "Exam graph (LangGraph)",
      lines: ["agent, advance, tools.", "One gpt-6-luna call per answer;", "question reads are templates", "(11 ms). Checkpoint in Redis.", "Code guards on every move."],
    },
    { x: 700, y: 56, w: 235, kind: "plain", title: "/start-exam-session", lines: ["credit check, paper to Redis,", "LiveKit tokens, starts the", "voice agent"] },
    { x: 700, y: 150, w: 235, kind: "plain", title: "/end-exam, /exam-report", lines: ["charge once, queue one report", "(Redis SET NX). The page polls", "until the report exists."] },
    { x: 455, y: 318, w: 230, kind: "ext", title: "gpt-6.2-sol (OpenAI)", lines: ["the correction agent:", "transcript in, JSON out"] },
    { x: 700, y: 318, w: 235, kind: "core", title: "Celery worker", lines: ["correction queue, 2 retries,", "then the session is FAILED"] },
    { x: 10, y: 440, w: 220, h: 94, kind: "store", title: "Redis", lines: ["paper with answers (4 h),", "exam checkpoint (all", "messages). Correction", "reads both."] },
    { x: 250, y: 440, w: 240, h: 94, kind: "store", title: "Postgres (Supabase)", lines: ["ExamSession, QuestionPaper,", "CorrectionReport,", "voice-minute credits"] },
    { x: 510, y: 440, w: 200, h: 94, kind: "store", title: "Neo4j", lines: ["the student's mastery", "graph, read once at the", "start: weak and strong", "concepts"] },
    { x: 730, y: 440, w: 220, h: 94, kind: "ext", title: "Model and speech APIs", lines: ["OpenAI gpt-6-luna", "backup: Cerebras gpt-oss", "Deepgram Flux in,", "Deepgram Aura-2 out"] },
  ],
  edges: [
    { d: "M220 113 H248" },
    { d: "M410 106 L453 96" },
    { d: "M115 46 V16 H817 V54", label: "1  POST /start-exam-session", lx: 470, ly: 20 },
    { d: "M570 135 V148" },
    { d: "M817 229 V316", label: "2  queue the report", lx: 826, ly: 276 },
    { d: "M700 350 H687" },
    { d: "M445 292 V412", arrow: false },
    { d: "M120 412 H840", arrow: false },
    { d: "M120 412 V438" },
    { d: "M370 412 V438" },
    { d: "M610 412 V438" },
    { d: "M840 412 V438" },
  ],
};

const EXAM_GRAPH: SvgDiagram = {
  title: "The exam graph: who decides what",
  caption:
    "Teal boxes are rules in code. The model only chooses words and when to call a tool; code checks every move before it happens.",
  height: 336,
  boxes: [
    { x: 10, y: 136, w: 80, h: 40, pill: true, title: "START" },
    { x: 140, y: 110, w: 170, kind: "core", title: "agent", lines: ["builds the context,", "calls gpt-6-luna", "(or reads a template),", "check line first"] },
    { x: 400, y: 14, w: 220, kind: "code", title: "advance", lines: ["no advance before a probe;", "caps per Bloom level; no", "silent wrong CLAT pick;", "next question from Redis"] },
    { x: 400, y: 250, w: 220, kind: "core", title: "tools", lines: ["get_time_remaining,", "search_conversation_history"] },
    { x: 660, y: 115, w: 170, kind: "code", title: "check_completion", lines: ["last question done?", "(state only)"] },
    { x: 870, y: 20, w: 80, kind: "plain", title: "cleanup", center: true },
    { x: 870, y: 250, w: 80, h: 40, pill: true, title: "END" },
    { x: 630, y: 236, w: 200, kind: "code", title: "hidden check line", lines: ["covered / missing / wrong,", "stripped before speech;", "code makes the move match"] },
  ],
  edges: [
    { d: "M90 156 H138" },
    { d: "M225 110 V61 H398", label: "advance tool call", lx: 232, ly: 54 },
    { d: "M398 92 H262 V108", dashed: true, label: "next question (template)", lx: 232, ly: 86 },
    { d: "M200 204 V282 H398", label: "other tool call", lx: 210, ly: 276 },
    { d: "M510 250 V232 H270 V206", dashed: true },
    { d: "M310 157 H658", label: "plain reply (a probe or a question read)", lx: 330, ly: 150 },
    { d: "M830 140 H850 V41 H868", label: "yes", lx: 836, ly: 96 },
    { d: "M830 160 H850 V270 H868", label: "no", lx: 836, ly: 206 },
    { d: "M910 54 V248" },
  ],
};

const EXAM_TURN: SvgDiagram = {
  title: "One spoken turn, with measured times",
  caption:
    "From the student's last word to the examiner's voice. Times are medians from the eval runs on the production server and the 27 November latency study.",
  height: 466,
  lifelines: [100, 290, 480, 670, 860].map((x) => ({ x, y1: 63, y2: 404 })),
  boxes: [
    head(100, "Student", "browser mic", "user"),
    head(290, "Deepgram Flux", "speech to text", "ext"),
    head(480, "Voice loop", "turn lock, guards", "core"),
    head(670, "Exam graph", "gpt-6-luna", "core"),
    head(860, "Deepgram Aura-2", "text to speech", "ext"),
  ],
  edges: [
    { d: "M100 100 H286", label: "1  audio frames", lx: 193, ly: 94, anchor: "middle" },
    { d: "M290 156 H476", label: "3  transcript", lx: 383, ly: 150, anchor: "middle" },
    { d: "M480 192 H666", label: "4  under the turn lock", lx: 573, ly: 186, anchor: "middle" },
    { d: "M670 252 H484", dashed: true, label: "6  reply + check line", lx: 577, ly: 246, anchor: "middle" },
    { d: "M480 312 H104", label: "8  data channel: question card", lx: 290, ly: 306, anchor: "middle" },
    { d: "M480 348 H856", label: "9  sentence by sentence", lx: 668, ly: 342, anchor: "middle" },
    { d: "M860 386 H104", dashed: true, label: "10  voice, first audio about 0.4 s", lx: 480, ly: 380, anchor: "middle" },
  ],
  texts: [
    { x: 302, y: 128, text: "2  end of turn: about 1.1 to 1.7 s" },
    { x: 682, y: 222, text: "5  model call: median 1.26 s" },
    { x: 492, y: 282, text: "7  guardrails strip the check line" },
    { x: 480, y: 438, anchor: "middle", bold: true, text: "student stops → examiner speaks: median 2.97 s (physics), 3.77 s (CLAT)" },
  ],
};

// ── Chat ────────────────────────────────────────────────────────────────
const CHAT_SEQUENCE: SvgDiagram = {
  title: "One chat turn, from the browser to the graph and back",
  caption:
    "The browser never calls the Python service directly: the Next.js route adds the login token and passes the event stream through untouched.",
  height: 530,
  lifelines: [120, 360, 600, 840].map((x) => ({ x, y1: 63, y2: 520 })),
  boxes: [
    head(120, "Browser", "useChatStream.ts", "user"),
    head(360, "Next.js route", "/api/chat/stream", "core"),
    head(600, "FastAPI", "/chat/stream", "core"),
    head(840, "LangGraph graph", "same process", "core"),
  ],
  edges: [
    { d: "M120 108 H356", label: "1  POST {message, thread_id}", lx: 238, ly: 102, anchor: "middle" },
    { d: "M360 148 H596", label: "2  same body + login token", lx: 478, ly: 142, anchor: "middle" },
    { d: "M600 208 H836", label: "4  run the graph", lx: 718, ly: 202, anchor: "middle" },
    { d: "M840 268 H604", dashed: true, label: "6  events: status, tokens", lx: 722, ly: 262, anchor: "middle" },
    { d: "M600 304 H364", label: "7  data: {token} frames", lx: 482, ly: 298, anchor: "middle" },
    { d: "M360 340 H124", label: "8  same bytes, no buffering", lx: 242, ly: 334, anchor: "middle" },
    { d: "M840 440 H604", dashed: true, label: "9  last event", lx: 722, ly: 434, anchor: "middle" },
    { d: "M600 474 H124", label: '10  data: {"type":"done"}, stream closes', lx: 362, ly: 468, anchor: "middle" },
  ],
  texts: [
    { x: 612, y: 176, text: "3  check token, thread, credits" },
    { x: 828, y: 236, anchor: "end", text: "5  search_first: about 0.3 s" },
    { x: 136, y: 368, text: "words appear as they stream" },
    { x: 480, y: 410, anchor: "middle", bold: true, text: "repeat: tokens, tool_call, status, more tokens" },
    { x: 612, y: 506, text: "11  after the answer: credits, memory, save" },
  ],
};

const CHAT_GRAPH: SvgDiagram = {
  title: "The chat graph, node by node",
  caption:
    "Two nodes are plain code. search_first is what turns two model calls into one: 147 of 154 eval turns needed a single model call.",
  height: 318,
  boxes: [
    { x: 10, y: 124, w: 80, h: 40, pill: true, title: "START" },
    { x: 130, y: 112, w: 160, kind: "code", title: "credit_check", lines: ["credits left?", "(code, no model)"] },
    { x: 330, y: 112, w: 180, kind: "code", title: "search_first", lines: ["code runs the search", "before the model"] },
    { x: 550, y: 112, w: 170, kind: "core", title: "agent", lines: ["gpt-4.1-mini answers", "or picks a tool"] },
    { x: 550, y: 240, w: 170, kind: "core", title: "tools", lines: ["search, concepts,", "Cypher, recall, web"] },
    { x: 780, y: 20, w: 170, kind: "plain", title: "END: answer", lines: ["streamed with sources"] },
    { x: 780, y: 112, w: 170, kind: "plain", title: "END: form card", lines: ["exam, upload, voice"] },
    { x: 130, y: 240, w: 160, kind: "plain", title: "END: no credits", lines: ["fixed reply, no model"] },
    { x: 780, y: 210, w: 170, kind: "plain", title: "after END", lines: ["credit, memory every", "2nd turn, save, embed"] },
  ],
  edges: [
    { d: "M90 144 H128" },
    { d: "M290 144 H328", label: "ok", lx: 300, ly: 138 },
    { d: "M210 176 V238", label: "none left", lx: 216, ly: 212 },
    { d: "M510 144 H548" },
    { d: "M610 176 V238", label: "tool call", lx: 604, ly: 212, anchor: "end" },
    { d: "M680 240 V178", dashed: true, label: "result", lx: 686, ly: 212 },
    { d: "M720 128 H750 V44 H778", label: "no tool call", lx: 756, ly: 88 },
    { d: "M720 140 H778" },
    { d: "M865 161 V208", dashed: true },
  ],
};

const CHAT_SEARCH: SvgDiagram = {
  title: "What one search does",
  caption:
    "Both legs only ever see the student's own blocks. Fusing in Python means an empty leg can no longer empty the result.",
  height: 286,
  groups: [{ x: 380, y: 20, w: 300, h: 250, label: "Neo4j, only the student's blocks" }],
  boxes: [
    { x: 10, y: 110, w: 150, kind: "user", title: "Question", lines: ["student's own words"] },
    { x: 190, y: 110, w: 170, kind: "ext", title: "Embed", lines: ["text-embedding-3-small"] },
    { x: 395, y: 44, w: 270, kind: "store", title: "Vector leg", lines: ["cosine over the student's", "blocks, best 15"] },
    { x: 395, y: 124, w: 270, kind: "store", title: "Keyword leg", lines: ["full-text, Lucene characters", "removed, over-fetch 200, best 15"] },
    { x: 395, y: 204, w: 270, kind: "code", title: "scope", lines: ["(User)-[:UPLOADED]->(Document)"] },
    { x: 700, y: 96, w: 110, kind: "code", title: "RRF", lines: ["in Python,", "keep 5"] },
    { x: 830, y: 72, w: 120, kind: "core", title: "Sections", lines: ["whole section,", "page numbers,", "16,000 chars"] },
    { x: 830, y: 180, w: 120, kind: "ext", title: "gpt-4.1-mini", lines: ["answers with", "page citations"] },
  ],
  edges: [
    { d: "M160 134 H188" },
    { d: "M360 134 H375 V76 H393" },
    { d: "M375 134 V156 H393" },
    { d: "M665 76 H685 V118 H698" },
    { d: "M665 156 H685 V138 H698" },
    { d: "M810 128 H828" },
    { d: "M890 151 V178" },
  ],
};

// ── Ingestion ───────────────────────────────────────────────────────────
const INGESTION: SvgDiagram = {
  title: "From upload to graph",
  caption:
    "The browser uploads straight to R2; the API only records the document and queues the job. One worker does the rest, one document at a time.",
  height: 424,
  groups: [{ x: 400, y: 20, w: 550, h: 300, label: "worker-ingestion (Celery, one job at a time)" }],
  boxes: [
    { x: 10, y: 40, w: 160, kind: "user", title: "Browser", lines: ["documents page"] },
    { x: 10, y: 170, w: 160, kind: "store", title: "Cloudflare R2", lines: ["PDF + figures"] },
    { x: 200, y: 40, w: 170, kind: "plain", title: "/ingest", lines: ["checks, Document row", "PENDING, enqueue"] },
    { x: 200, y: 170, w: 170, kind: "store", title: "Redis", lines: ["ingestion queue"] },
    { x: 415, y: 48, w: 120, kind: "plain", title: "Render", lines: ["each page", "to an image"] },
    { x: 555, y: 48, w: 170, kind: "ext", title: "Vision OCR", lines: ["Qwen3-VL-30B,", "16 pages in parallel"] },
    { x: 745, y: 48, w: 190, kind: "core", title: "Structure", lines: ["Markdown headings to", "chapters and sections"] },
    { x: 415, y: 150, w: 160, kind: "core", title: "Figures", lines: ["cropped from boxes,", "uploaded to R2"] },
    { x: 595, y: 150, w: 170, kind: "ext", title: "Context + embed", lines: ["where the block sits,", "then embedded"] },
    { x: 785, y: 150, w: 150, kind: "ext", title: "Concepts", lines: ["extracted by model", "(no prerequisites)"] },
    { x: 415, y: 240, w: 250, kind: "ext", title: "Questions", lines: ["per Bloom level, tagged to", "concepts, options shuffled"] },
    { x: 685, y: 240, w: 250, kind: "code", title: "Write", lines: ["MERGE by id, owned by the", "student via UPLOADED"] },
    { x: 530, y: 350, w: 200, kind: "store", title: "Neo4j", lines: ["graph + embeddings"] },
    { x: 750, y: 350, w: 200, kind: "store", title: "Postgres", lines: ["READY or FAILED,", "pages charged on success"] },
  ],
  edges: [
    { d: "M90 89 V168", label: "presigned upload", lx: 98, ly: 132 },
    { d: "M170 64 H198" },
    { d: "M285 104 V168" },
    { d: "M370 194 H398" },
    { d: "M535 80 H553" },
    { d: "M725 80 H743" },
    { d: "M840 112 V130 H495 V148" },
    { d: "M575 182 H593" },
    { d: "M765 182 H783" },
    { d: "M860 214 V226 H540 V238" },
    { d: "M665 272 H683" },
    { d: "M760 304 V330 H630 V348" },
    { d: "M860 304 V348" },
  ],
};

// ── Correction ──────────────────────────────────────────────────────────
const CORRECTION: SvgDiagram = {
  title: "One report, and what happens when it fails",
  caption:
    "Both paths end in the same step: every number is recomputed in code. A report that cannot be parsed never becomes a fake 0%.",
  height: 350,
  boxes: [
    { x: 10, y: 30, w: 180, kind: "plain", title: "/end-exam", lines: ["charge once; queue one", "report (Redis SET NX)"] },
    { x: 220, y: 30, w: 170, kind: "core", title: "Celery worker", lines: ["correction queue"] },
    { x: 420, y: 30, w: 200, kind: "store", title: "Paper + session", lines: ["Redis, Postgres fallback"] },
    { x: 670, y: 20, w: 260, kind: "code", title: "Text mock: score in code", lines: ["MCQs +1 / -0.25 / 0; model", "then writes feedback only"] },
    { x: 670, y: 104, w: 260, kind: "ext", title: "Voice: gpt-6.2-sol grades", lines: ["option ≤ 0.5 + reasoning ≤ 0.5,", "half credit after a cue"] },
    { x: 670, y: 196, w: 260, kind: "code", title: "Recompute in code", lines: ["totals, marks, Bloom, difficulty"] },
    { x: 670, y: 280, w: 140, kind: "store", title: "Report", lines: ["Postgres"] },
    { x: 830, y: 280, w: 120, kind: "store", title: "Mastery", lines: ["Neo4j"] },
    { x: 420, y: 196, w: 200, kind: "code", title: "FAILED status", lines: ["after 2 retries; the", "results page stops polling"] },
  ],
  edges: [
    { d: "M190 54 H218" },
    { d: "M390 54 H418" },
    { d: "M620 52 H668", label: "mock", lx: 630, ly: 44 },
    { d: "M642 52 V136 H668", label: "voice", lx: 636, ly: 128, anchor: "end" },
    { d: "M930 52 H948 V220 H932" },
    { d: "M800 168 V194" },
    { d: "M740 245 V278" },
    { d: "M810 304 H828" },
    { d: "M305 79 V228 H418", dashed: true, label: "output never parses", lx: 312, ly: 150 },
  ],
};

// ── Question papers ─────────────────────────────────────────────────────
const PAPERS: SvgDiagram = {
  title: "Two generators, side by side",
  caption: "A practice paper picks from questions written when the document was ingested: a model chooses, then code enforces the quota. The CLAT mock has no model at all.",
  height: 276,
  boxes: [
    { x: 10, y: 40, w: 170, kind: "store", title: "Student mastery", lines: ["weak = attempted", "and scored low"] },
    { x: 200, y: 40, w: 150, kind: "store", title: "Neo4j", lines: ["questions written at", "ingestion, per block"] },
    { x: 370, y: 40, w: 180, kind: "ext", title: "Model ranks", lines: ["structured output:", "question ids"] },
    { x: 570, y: 40, w: 190, kind: "code", title: "Quota enforcer", lines: ["40% on weak concepts,", "swaps in if short"] },
    { x: 780, y: 40, w: 170, kind: "core", title: "Group + store", lines: ["by passage; Redis", "and Postgres"] },
    { x: 10, y: 196, w: 190, kind: "code", title: "Blueprint", lines: ["sections and quotas"] },
    { x: 220, y: 196, w: 200, kind: "code", title: "Whole passages", lines: ["sampled per section, seeded"] },
    { x: 440, y: 196, w: 170, kind: "plain", title: "Fetch questions", lines: ["all of each passage"] },
    { x: 630, y: 196, w: 150, kind: "core", title: "Assemble", lines: ["about 120 questions"] },
    { x: 800, y: 196, w: 150, kind: "store", title: "QuestionPaper", lines: ["kind = MOCK"] },
  ],
  edges: [
    { d: "M180 64 H198" },
    { d: "M350 64 H368" },
    { d: "M550 64 H568" },
    { d: "M760 64 H778" },
    { d: "M200 220 H218" },
    { d: "M420 220 H438" },
    { d: "M610 220 H628" },
    { d: "M780 220 H798" },
  ],
  texts: [
    { x: 10, y: 26, bold: true, text: "Practice and voice papers (qp_agent.py)" },
    { x: 10, y: 182, bold: true, text: "CLAT mock (mock_qp_agent.py): no model" },
  ],
};

// ── GK scraper ──────────────────────────────────────────────────────────
const GK: SvgDiagram = {
  title: "From news feed to checked card",
  caption:
    "The writer and the judge are different models, so a card and its checker cannot simply agree. If the judge cannot be reached, cards are held back.",
  height: 350,
  boxes: [
    { x: 10, y: 30, w: 160, kind: "ext", title: "RSS feeds", lines: ["80 articles, taken", "in turns per feed"] },
    { x: 190, y: 30, w: 170, kind: "ext", title: "Curator model", lines: ["best 10 + backups"] },
    { x: 380, y: 30, w: 170, kind: "plain", title: "Crawler", lines: ["headless browser"] },
    { x: 570, y: 30, w: 190, kind: "code", title: "Body extraction", lines: ["paragraph density;", "paywall check on the body"] },
    { x: 780, y: 30, w: 170, kind: "code", title: "Unreadable?", lines: ["skip it, take the", "next backup story"] },
    { x: 10, y: 170, w: 170, kind: "ext", title: "Writer model", lines: ["gpt-oss-120b:", "notes + MCQs"] },
    { x: 200, y: 170, w: 200, kind: "code", title: "Repair in code", lines: ["plain options, key =", "option text, seeded order"] },
    { x: 420, y: 170, w: 200, kind: "ext", title: "Judge model", lines: ["a different model checks", "each card against source"] },
    { x: 640, y: 170, w: 150, kind: "code", title: "Quality gate", lines: ["+ embedding dedupe"] },
    { x: 420, y: 270, w: 200, kind: "code", title: "Judge unreachable?", lines: ["cards held back", "(fails closed)"] },
    { x: 810, y: 170, w: 140, kind: "store", title: "Neo4j", lines: ["GK subgraph"] },
    { x: 810, y: 250, w: 140, kind: "plain", title: "Renderer", lines: ["Remotion cards", "to R2"] },
  ],
  edges: [
    { d: "M170 54 H188" },
    { d: "M360 54 H378" },
    { d: "M550 54 H568" },
    { d: "M760 54 H778" },
    { d: "M865 94 V130 H95 V168", label: "10 readable stories", lx: 480, ly: 124, anchor: "middle" },
    { d: "M180 202 H198" },
    { d: "M400 202 H418" },
    { d: "M620 202 H638" },
    { d: "M790 194 H808" },
    { d: "M880 219 V248" },
    { d: "M520 234 V268", dashed: true },
  ],
};

// ── Production deployment ───────────────────────────────────────────────
const DEPLOY: SvgDiagram = {
  title: "What runs where",
  caption:
    "Customer data (accounts, sessions, reports) lives in managed Postgres. Everything on the droplet can crash and restart on its own; only nginx publishes ports.",
  height: 458,
  groups: [
    { x: 240, y: 20, w: 470, h: 420, label: "Droplet · DigitalOcean NYC2 · 4 vCPU, 8 GB" },
    { x: 250, y: 236, w: 450, h: 190, label: "" },
    { x: 730, y: 20, w: 220, h: 420, label: "outside, managed by others" },
  ],
  boxes: [
    { x: 10, y: 40, w: 200, kind: "user", title: "voxam.in", lines: ["Next.js on Vercel;", "students take exams here"] },
    { x: 255, y: 66, w: 220, kind: "core", title: "nginx :80 / :443", lines: ["TLS from Let's Encrypt;", "the only published ports"] },
    { x: 255, y: 150, w: 220, kind: "core", title: "api", lines: ["FastAPI + LiveKit voice", "agent; /health"] },
    { x: 490, y: 66, w: 205, kind: "core", title: "worker-correction", lines: ["Celery: reports,", "2 at a time"] },
    { x: 490, y: 150, w: 205, kind: "core", title: "worker-ingestion", lines: ["Celery: PDFs, OCR,", "1 at a time"] },
    { x: 265, y: 262, w: 205, kind: "store", title: "redis (Redis Stack)", lines: ["checkpoints, exam cache,", "job queue; AOF on,", "no eviction"] },
    { x: 485, y: 262, w: 205, kind: "store", title: "neo4j 5.26 LTS", lines: ["documents, questions,", "embeddings; volume;", "127.0.0.1 only"] },
    { x: 265, y: 360, w: 425, kind: "planned", title: "backup job (planned)", lines: ["nightly Neo4j dump + Redis snapshot to R2"] },
    { x: 745, y: 50, w: 190, kind: "ext", title: "Supabase", lines: ["Postgres + Auth: users,", "sessions, reports"] },
    { x: 745, y: 134, w: 190, kind: "ext", title: "LiveKit Cloud", lines: ["voice rooms"] },
    { x: 745, y: 203, w: 190, kind: "ext", title: "Model APIs", lines: ["OpenAI, Deepgram,", "DeepInfra"] },
    { x: 745, y: 287, w: 190, kind: "ext", title: "Cloudflare R2", lines: ["uploaded files,", "backups (planned)"] },
  ],
  edges: [
    { d: "M210 72 H253", label: "HTTPS", lx: 214, ly: 64 },
    { d: "M365 130 V148" },
    { d: "M330 214 V260" },
    { d: "M440 214 V230 H570 V260" },
    { d: "M640 214 V260" },
    { d: "M710 236 H743", dashed: true },
    { d: "M690 384 H720 V319 H743", dashed: true },
  ],
  texts: [
    { x: 252, y: 54, text: "ufw: only 22, 80, 443 in · Compose project voxam" },
    { x: 350, y: 254, text: "internal: no published ports" },
  ],
};

export const DIAGRAMS: Record<string, SvgDiagram[]> = {
  exam: [EXAM_SYSTEM, EXAM_GRAPH, EXAM_TURN],
  chat: [CHAT_SEQUENCE, CHAT_GRAPH, CHAT_SEARCH],
  ingestion: [INGESTION],
  correction: [CORRECTION],
  papers: [PAPERS],
  gk: [GK],
  deploy: [DEPLOY],
};
