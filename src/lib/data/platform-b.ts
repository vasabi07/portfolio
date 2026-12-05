import type { Project } from "../types";

export const PLATFORM_B: Project[] = [
  // ── 04 CORRECTION AGENT ───────────────────────────────────────────────
  {
    id: "correction",
    num: "04",
    mark: "C/",
    group: "platform",
    eyebrow: "EVALUATION · POST-EXAM",
    title: "Correction Agent",
    blurb:
      "Writes the exam report. Code computes every number; the model grades reasoning and writes feedback; failure is loud.",
    summary:
      "When an exam ends, a Celery worker loads the question paper and the session: structured answers from a text mock, or the whole transcript from a voice exam. Multiple-choice answers on a mock are scored in code with CLAT's negative marking. For voice, the model grades each answer from the transcript, because the reasoning matters, and then every total and breakdown is recomputed in code. The report is saved to Postgres and the student's mastery graph in Neo4j is updated.",
    brief: {
      stats: [
        {
          value: "100 → 57.5",
          label: "the first beta report's score, then the same session with totals computed in code",
          source: "ADR 0011 · evolution/02-correction-agent",
        },
        {
          value: "48 to 65 s",
          label: "per report on three replayed 10-question transcripts; not yet timed on a live exam",
          source: "ADR 0036",
        },
        {
          value: "about $0.07",
          label: "model cost per report",
          source: "ADR 0036",
        },
      ],
      diagram: 0,
      shot: 0,
      points: [
        {
          title: "Code computes every number",
          body: "The first beta report gave 100 out of 100 because one model call both judged and did the arithmetic. Totals now come from code, and the same session scored 57.5.",
        },
        {
          title: "A failed report stays failed",
          body: "Output that did not parse used to be saved as a zero-score report, for ten months. Now the job retries twice, then marks the session failed.",
        },
        {
          title: "Changed the model so students wait less",
          body: "A real 3-question exam took 477 s to report. On the same transcripts gpt-6.2-sol took 48 to 65 s and applied the half-credit rule the earlier model ignored.",
        },
      ],
    },
    status: "live",
    statusNote:
      "Reports moved to gpt-6.2-sol on 5 December 2026. Its times here come from replayed exam transcripts; the live end-to-end run on the server (4 December, 479 s) was on the previous model.",
    tags: ["evaluation", "Celery", "mastery graph"],
    stack: [
      "Celery (correction queue)",
      "gpt-6.2-sol (OpenAI, reasoning effort low)",
      "Pydantic report schema",
      "Postgres (Supabase)",
      "Neo4j (mastery graph)",
      "Redis (paper + checkpoint)",
    ],
    stats: [
      {
        value: "100 → 57.5",
        label:
          "the first real beta report gave 100/100; re-scored with a blended rubric and totals computed in code, the same session was 57.5",
        source: "ADR 0011 · evolution/02-correction-agent",
      },
      {
        value: "48 to 65 s",
        label: "per report on three saved 10-question exam transcripts, against 130 to 236 s on Kimi-K2.6 (477 s on a live exam)",
        source: "ADR 0036",
      },
      {
        value: "4 of 4",
        label: "questions where the two models differed most on which gpt-6.2-sol scored by the rubric; checked by having Claude read the transcripts, no API judge",
        source: "ADR 0036",
      },
      {
        value: "about $0.07",
        label: "model cost per report (about 17k tokens in, 3.7k out)",
        source: "ADR 0036",
      },
      {
        value: "10× → 1×",
        label: "times each passage is sent to the model on a 120-question mock",
        source: "evolution/02-correction-agent §3",
      },
      {
        value: "4 → 8",
        label: "'correct' count shown for a session where 8 of 10 answers had the right option (a product fix, not a maths fix)",
        source: "evolution/02-correction-agent §3",
      },
    ],
    facts: [
      { label: "scoring", value: "numbers from code always win" },
      { label: "voice grading", value: "option ≤ 0.5 + reasoning ≤ 0.5" },
      { label: "failure", value: "retry twice, then FAILED" },
    ],
    flow: {
      lanes: [
        {
          label: "one report",
          nodes: [
            { label: "/end-exam", sub: "charges once, queues once (Redis SET NX)" },
            { label: "Celery worker", sub: "correction queue" },
            { label: "Load paper + session", sub: "Redis, Postgres fallback" },
            { label: "Score in code", sub: "MCQs · +1 / -0.25 / 0", accent: true },
            { label: "gpt-6.2-sol", sub: "grades reasoning · writes feedback" },
            { label: "Recompute in code", sub: "totals · sections · Bloom · difficulty", accent: true },
            { label: "Report", sub: "Postgres" },
            { label: "Mastery update", sub: "Neo4j HAS_MASTERY / ATTEMPTED" },
          ],
        },
        {
          label: "on failure",
          nodes: [
            { label: "Unparseable output", sub: "raises" },
            { label: "Retry", sub: "twice" },
            { label: "FAILED status", sub: "results page stops polling", accent: true },
          ],
        },
      ],
      caption: "// correction · numbers from code always win",
    },
    how: [
      {
        eyebrow: "NUMBERS",
        title: "Code computes every number",
        body: "Totals, the correct count, marks, and the section, Bloom and difficulty breakdowns are computed in code. The model writes strengths, weaknesses and study advice over a skeleton code has already filled. On merge, numbers from code win.",
      },
      {
        eyebrow: "TWO PATHS",
        title: "Text mocks and voice exams",
        body: "Text mocks arrive as structured attempts and are scored in code; the model only explains. Voice answers are graded from the transcript: up to 0.5 for the right option and up to 0.5 for reasoning from key-point coverage, so a bare correct letter caps at 0.5.",
      },
      {
        eyebrow: "CUES",
        title: "Credit for what the student reached",
        body: "Half credit for a key point the student reached after the examiner cued it, none for a point the examiner stated. This matches the rubric used to grade the examiner itself.",
      },
      {
        eyebrow: "FAILURE",
        title: "No fake reports",
        body: "If the model's output does not parse, the task raises, Celery retries twice, then the session is marked FAILED and the results page stops waiting. It never saves a placeholder 0% as if it were real.",
      },
      {
        eyebrow: "ONCE",
        title: "Safe to call twice",
        body: "/end-exam charges minutes once and queues one correction per session through a Redis SET NX, so a retry or the voice agent's own end call cannot start a second paid report.",
      },
      {
        eyebrow: "MASTERY",
        title: "Feeds the student model",
        body: "Each graded answer updates concept mastery in the graph, matched by question index, so the next paper and the examiner's student profile reflect it.",
      },
    ],
    decisions: [
      {
        ref: "ADR 0011",
        title: "Score in code, let the model write feedback",
        why: "In the April beta the model gave 100/100 to a session that did not deserve it: its totals did not match its own per-question scores. The bug was mine, not the model's: I had asked it to grade and do arithmetic in one pass.",
      },
      {
        ref: "ADR 0036",
        title: "Correction moved from Kimi-K2.6 to gpt-6.2-sol",
        why: "A real 3-question voice exam took 477 s to report, and the student waits on the results page. On the same three transcripts gpt-6.2-sol took 48, 65 and 53 s against Kimi's 236, 141 and 130 s, at about $0.07 a report against about $0.055. It also applies the rule that a point reached after a cue counts half, which Kimi ignored. Its scores are roughly 5 to 12 points stricter, so reports from before 5 December are not comparable one to one. Going back is one environment variable.",
      },
      {
        ref: "ADR 0034",
        title: "Half credit after a cue, none for a point the examiner stated",
        status: "proposed",
        why: "Applied so the report agrees with how the examiner's follow-ups are graded: a cue is fair, handing over the answer is not.",
      },
    ],
    metrics: [
      {
        heading: "Choosing the grading model: same three transcripts",
        caption: "Three saved 10-question Biology transcripts from a scripted student, the production correction agent and prompt; only the model changed.",
        headers: ["Model", "Time per report", "Total scores", "Cost per report"],
        rows: [
          { cells: ["Kimi-K2.6 (DeepInfra)", "236, 141, 130 s", "64, 65, 64", "about $0.055"] },
          { cells: ["gpt-6.2-sol, reasoning effort low", "48, 65, 53 s", "61.3, 55.0, 51.9", "about $0.07"], best: true },
        ],
        caveat: "Three transcripts. The lower totals come from the half-credit rule now being applied, checked on four questions by having Claude read them.",
        source: "ADR 0036",
      },
      {
        heading: "The April beta report, re-scored",
        headers: ["Measure", "Original report", "After the fixes"],
        rows: [
          { cells: ["Total score", "100 / 100", "57.5 / 100"], best: true },
          { cells: ["'Correct' shown (8 answers had the right option)", "4 of 10", "8 of 10"], best: true },
          { cells: ["Question numbering", "1 to 10 (UI showed Q2 to Q11)", "0-based, fixed"] },
          { cells: ["Foundation score", "hidden (label mismatch)", "shown"] },
        ],
        source: "ADR 0011 · evolution/02-correction-agent §3",
      },
      {
        heading: "The previous grader (Kimi-K2.6) on five live exams from the server",
        caption: "Written before the model change. Each report was read against its transcript.",
        headers: ["Exam", "Score", "Time", "Read"],
        rows: [
          { cells: ["Biology, strong student", "88.5", "497 s", "fair"] },
          { cells: ["Physics, misconceptions", "41.2", "153 s", "fair; ignored a wrong key"] },
          { cells: ["Physics, evasive", "51.2", "561 s", "mostly fair; followed the wrong key"] },
          { cells: ["CLAT, hint-seeker", "90.0", "567 s", "about 5 points generous"] },
          { cells: ["CLAT, bare letters", "60.0", "418 s", "fair"] },
        ],
        caveat:
          "Agreement has been checked on only a few transcripts. The two physics reports graded the same wrong-keyed question two opposite ways; the bug is the key itself.",
        source: "voice_exam_agent_eval_report §5c",
      },
    ],
    shots: [
      {
        file: "/shots/correction/report.jpg",
        title: "A report after a voice exam",
        caption: "Workspace exam on \"short story.pdf\", 4 December 2026: 83%, grade A overall. Question 2 opened to show what the grader read and decided.",
        notes: [
          { x: 90, y: 38.4, head: "50% for a right option", text: "The option was right, but the explanation covered only the personal side, so the score weighs the reasoning as well as the letter." },
          { x: 90, y: 52.7, head: "The follow-up counts", text: "The grader reads the whole spoken exchange from the exam's LangGraph checkpoint, including the examiner's follow-up about the community and the student not taking it up." },
          { x: 52, y: 73, head: "Key points covered and missed", text: "Each question carries key points from the paper; the report splits them by what the spoken answer actually covered." },
          { x: 87, y: 85.7, head: "One next step per question", text: "Plus five study steps for the whole exam higher up the page, and a short version of the report by email." },
        ],
        source: "Captured on voxam.in (production), 5 Dec 2026. This report was written on 4 Dec by the correction model of the time (Kimi K2.6 on DeepInfra, about 8 minutes); reports moved to gpt-6.2-sol the next day (ADR 0036).",
      },
    ],
    lessons: [
      {
        eyebrow: "APR 2026",
        title: "The first real score was 100/100, and wrong",
        body: "The model had both extracted the answers and computed the aggregates. Re-scored with a blended rubric and totals computed in code, the same session came out at 57.5.",
      },
      {
        eyebrow: "DEC 2025 → OCT 2026",
        title: "A parse failure saved a fake report",
        body: "When the model's output did not parse, a zero-score report was saved as if it were real. It survived ten months until the FAILED state replaced it.",
      },
      {
        eyebrow: "MAR → OCT 2026",
        title: "Label vocabularies drift",
        body: "The null check looked for 'basic' while CLAT labels questions 'foundation', so every CLAT report hid its foundation score for seven months. One mapping function and a test fixed it.",
      },
      {
        eyebrow: "DEC 2026",
        title: "Production found what local runs did not",
        body: "On the server, /end-exam crashed when credits were already deducted, so no report was queued, and every repeat call queued another paid correction. The results page also gave up after 4 minutes while reports then took 2.5 to 9.5. I fixed all three and tested them on the server.",
      },
    ],
    callout: {
      title: "a rubric bug, not a model bug",
      body: "A 100/100 that did not deserve it came from asking the model to do arithmetic and judge in one pass. Never ask a model for a number you can compute.",
    },
    limits: [
      "A report still takes about a minute (48 to 65 s on replayed transcripts), and the student waits for it after the exam.",
      "The new model is not yet measured on CLAT text mocks of 120 questions.",
      "Agreement with a careful reading is shown on a handful of transcripts only.",
      "On voice exams the model still grades the option pick; it could be scored in code from the answer the screen registered.",
      "It does not score the quality of the examiner's own follow-ups.",
      "Each report is paid from a prepaid OpenAI balance. When a balance ran out on DeepInfra on 27 November, reports failed (as FAILED, not as fake reports).",
    ],
  },

  // ── 05 LEARN AGENT ────────────────────────────────────────────────────
  {
    id: "learn",
    num: "05",
    mark: "L/",
    group: "platform",
    eyebrow: "VOICE · TUTOR",
    title: "Learn Agent",
    blurb:
      "A voice tutor over the student's notes. It falls back to web search, and says so first.",
    summary:
      "A conversational flow (greeting, pick a document, pick a topic, teach) with a model router for content and web search when the notes do not cover a question. It announces the search before running it, then saves a summary of what the student struggled with. I started it as a second prompt inside the exam agent; it is now its own graph.",
    status: "in progress",
    statusNote:
      "Not finished. Session summaries are saved; feeding them into the student memory is not built yet.",
    tags: ["voice", "LangGraph", "tutoring"],
    stack: [
      "LiveKit",
      "LangGraph",
      "Deepgram Flux",
      "Deepgram Aura",
      "Web search",
      "Neo4j",
      "Postgres",
    ],
    facts: [
      { label: "mode", value: "voice" },
      { label: "flow", value: "greeting → document → topic → teach" },
      { label: "fallback", value: "web search, announced" },
    ],
    flow: {
      lanes: [
        {
          nodes: [
            { label: "Greeting" },
            { label: "Pick document", sub: "by voice" },
            { label: "Pick topic" },
            { label: "Teach", sub: "router: notes or web", accent: true },
            { label: "Session summary", sub: "Postgres" },
            { label: "Student memory", sub: "proposed" },
          ],
        },
        {
          label: "while teaching",
          nodes: [
            { label: "Retrieve", sub: "blocks from the graph" },
            { label: "Not covered?", sub: "announce, then web search" },
            { label: "Speak", sub: "same TTS queue as the exam agent" },
          ],
        },
      ],
      caption: "// learn-agent · its own state machine, shared voice stack",
    },
    how: [
      {
        eyebrow: "FLOW",
        title: "A flow, not one big prompt",
        body: "The session is a graph with states. The student picks material by voice, then the tutor teaches from retrieved blocks.",
      },
      {
        eyebrow: "WEB",
        title: "Web search with a heads-up",
        body: "When the notes do not cover something the agent says it is looking it up before it searches, so the pause does not feel like a freeze.",
      },
      {
        eyebrow: "SUMMARY",
        title: "What the student struggled with",
        body: "At the end the concepts that gave trouble are summarised and stored.",
      },
      {
        eyebrow: "SHARED STACK",
        title: "Same voice base as the exam agent",
        body: "Turn handling, the cancellable TTS queue and the data channel are shared, so a fix to one helps both.",
      },
    ],
    decisions: [
      {
        ref: "ADR 0018",
        title: "Student memory: misconceptions plus mastery over time",
        status: "proposed",
        why: "The learn summaries are the planned input to one student model that every agent reads, so a tutor session changes what the next exam asks.",
      },
    ],
    metricsNote:
      "Not measured. The learn agent has no eval yet and is not finished, so this page makes no performance claims.",
    lessons: [
      {
        eyebrow: "NOV 2025 → JAN 2026",
        title: "It started as a second prompt",
        body: "Learn mode was another set of instructions inside the exam agent. Giving it its own graph gave it a proper state machine.",
      },
      {
        eyebrow: "OCT 2026",
        title: "No summary had ever been saved",
        body: "An insert was missing required ids, so no learn summary had ever been persisted. A review found it and I fixed it. Still open: the summary only runs when the graph decides teaching is done, so a student who hangs up gets none.",
      },
      {
        eyebrow: "DEC 2026",
        title: "A button that always failed",
        body: "A front-end audit found the document page's 'Learn Mode' button opened a page that needs a live session, so it showed an error on every click. Logged on the fix list.",
      },
    ],
  },

  // ── 06 QUESTION-PAPER AGENTS ──────────────────────────────────────────
  {
    id: "papers",
    num: "06",
    mark: "Q/",
    group: "platform",
    eyebrow: "GENERATION · SELECTION",
    title: "Question-Paper Agents",
    blurb:
      "Two paths: practice papers picked from questions written at ingestion, and CLAT mocks built from a blueprint.",
    summary:
      "In the workspace, questions are written when the student's document is ingested, for each content block, and stored in Neo4j linked to that block. A paper is then picked from those: a model ranks them, and code enforces that 40% targets the student's weak concepts. The CLAT mock builds a full paper of about 120 questions from a fixed blueprint of sections, quotas and whole passages, with no model at all, reproducible from a seed.",
    modes: [
      {
        name: "Workspace: from the student's own document",
        body: "Questions are written during ingestion, per content block, and stored in Neo4j linked to their block. A paper is picked from them, leaning towards weak concepts (qp_agent.py).",
      },
      {
        name: "CLAT mock: from a blueprint",
        body: "Fixed sections and quotas, filled with whole passages from the curated bank, with no model call (mock_qp_agent.py).",
      },
    ],
    brief: {
      stats: [
      ],
      diagram: 0,
      shot: 1,
      proofNote: "the workspace graph and the CLAT knowledge graph",
      points: [
        {
          title: "Questions are written at ingestion",
          body: "Each content block gets its own questions, tagged with concepts. A practice paper picks from them, and code makes 40% target the student's weak concepts.",
        },
        {
          title: "Mock papers use no model",
          body: "A CLAT mock comes from a fixed blueprint of sections and whole passages, and a seed reproduces it.",
        },
        {
          title: "A lawyer caught repealed law",
          body: "The AI-drafted topic hierarchy still used the IPC, replaced by the BNS in July 2024. The content was redone and previous years' papers checked.",
        },
      ],
    },
    status: "live",
    statusNote:
      "Both generators run. Neither has an eval yet; the known gaps are written down below.",
    tags: ["selection", "mastery-aware", "deterministic"],
    stack: ["LangGraph", "Structured outputs", "Neo4j", "Redis", "Postgres"],
    facts: [
      { label: "generators", value: "two: practice and mock" },
      { label: "weak-concept quota", value: "40%, enforced in code" },
      { label: "mock paper", value: "deterministic blueprint, seeded" },
    ],
    flow: {
      lanes: [
        {
          label: "workspace and voice",
          nodes: [
            { label: "Student mastery + topic" },
            { label: "Query graph" },
            { label: "Model ranks", sub: "structured output: question ids", accent: true },
            { label: "Quota enforcer", sub: "40% weak concepts, in code", accent: true },
            { label: "Group by passage" },
            { label: "Store", sub: "Postgres + Redis" },
          ],
        },
        {
          label: "CLAT mock",
          nodes: [
            { label: "Blueprint", sub: "sections · quotas" },
            { label: "Sample whole passages", sub: "seeded" },
            { label: "Bulk-fetch questions" },
            { label: "Assemble paper", sub: "no model", accent: true },
            { label: "Store", sub: "QuestionPaper kind = MOCK" },
          ],
        },
      ],
      caption: "// two generators, not one with a flag",
    },
    how: [
      {
        eyebrow: "INGESTION",
        title: "Questions exist before any paper",
        body: "When a document is ingested, each content block gets its own questions across Bloom levels, tagged with the concepts they test. A practice paper is a selection from those, not something written on demand.",
      },
      {
        eyebrow: "PLANNER",
        title: "The model picks, code verifies",
        body: "Structured output returns question ids. Code then checks counts and filters before anything is stored.",
      },
      {
        eyebrow: "MASTERY",
        title: "Mastery-aware selection",
        body: "40% of the paper comes from the student's weak concepts, and only concepts they have attempted count as weak. A soft preference in the prompt was too soft to verify or demo, so the quota is enforced in code after the model picks.",
      },
      {
        eyebrow: "MOCKS",
        title: "Mocks are deterministic",
        body: "A fixed section blueprint and whole passages, so questions stay with their passage, the paper's shape never drifts, and a seed reproduces it.",
      },
      {
        eyebrow: "GROUPING",
        title: "Questions grouped by passage",
        body: "Both generators keep a passage's questions together, which the exam screen and the correction agent rely on.",
      },
    ],
    decisions: [
      {
        ref: "ADR 0010",
        title: "Two question-paper generators, not one with a flag",
        why: "A CLAT mock must replicate the real paper (fixed sections, quotas, whole passages); practice papers are small, topic-focused and adaptive. They share almost no logic, so I kept a flag out of it.",
      },
      {
        ref: "ADR 0009",
        title: "Curated and uploaded content share one schema",
        why: "So the same selection and mastery code works on CLAT passages and on a student's own notes.",
      },
    ],
    metricsNote:
      "Not measured: neither generator has an eval yet. The known gaps are listed below instead of a number.",
    shots: [
      {
        live: "ingestion-graph",
        title: "Workspace: one uploaded chapter and the questions written from it",
        caption: "A real upload, NCERT Science \"Control and Coordination\": chapter, sections, content block, concepts and the questions stored against the block.",
        source: "queried from the production Neo4j, 5 December 2026.",
      },
      {
        file: "/shots/papers/create-exam.png",
        title: "Creating a practice paper",
        caption: "The create-exam wizard on voxam.in: a spoken exam made from a student's own document.",
        notes: [
          { x: 50, y: 37, head: "Three steps", text: "Document, then mode and length, then the questions." },
          { x: 50, y: 47, head: "Exam or learn", text: "Exam is timed, with no hints and strict marking. Learn allows hints and the examiner guides the student." },
          { x: 74, y: 66.3, head: "Length set for speech", text: "Minutes and question count, with the advice to allow about 3 minutes a question, because answers are spoken and may get follow-ups." },
        ],
        source: "captured on voxam.in (production).",
      },
      {
        live: "clat-graph",
        title: "CLAT: the curated knowledge graph the mock papers draw from",
        caption: "Document, chapter, section, passage and concept, with hand-written prerequisite links. Legal Reasoning, one section opened out.",
        source: "python/scripts/clat_legal_reasoning_batch1-9.json, the files the generator loads into Neo4j. Counts are of the curated files, not a query of the production graph.",
      },
    ],
    lessons: [
      {
        eyebrow: "CLAT CONTENT",
        title: "The first drafts used repealed law",
        body: "The AI-generated topic hierarchy still used the IPC, which the BNS replaced in July 2024. A lawyer caught it. The content was redone on the current laws, and previous years' papers were checked to settle which law recent exams use.",
      },
      {
        eyebrow: "MAY 2026",
        title: "Two generators, not one with a flag",
        body: "Adaptive practice and a fixed mock have different shapes, so they got separate generators. The reasoning is written down.",
      },
      {
        eyebrow: "OCT 2026",
        title: "Where the model planner falls short",
        body: "A review found it can return fewer questions than asked and that a default filter drops one question category. Both are logged with fixes designed.",
      },
      {
        eyebrow: "THE ARC",
        title: "Model-planned everywhere, then deterministic where the shape is fixed",
        body: "The same lesson as the exam agent: put constraints in code. A deterministic, explainable selector is proposed for voice papers next.",
      },
    ],
    limits: [
      "The planner can return fewer questions than asked, and it runs on gpt-4.1, which retires on the same date as gpt-4.1-mini.",
      "The mock blueprint totals 122 questions, not 120, and mocks do not yet exclude passages a student has already seen.",
      "No eval for either generator.",
    ],
  },

  // ── 07 GK SCRAPER ─────────────────────────────────────────────────────
  {
    id: "gk",
    num: "07",
    mark: "G/",
    group: "platform",
    eyebrow: "PIPELINE · AUTOMATION",
    title: "GK Scraper Pipeline",
    blurb:
      "Daily current-affairs content: curate, read the real article, write questions, fact-check with a second model, store.",
    summary:
      "A scheduled pipeline pulls stories from news feeds, and a model curates them across categories. A headless-browser crawler fetches each article and extracts the body text; stories that cannot be read are skipped and backups take their place. A writer model turns each story into notes and questions, a different judge model fact-checks them against the source text, and near-duplicates are dropped before the stories land in their own Neo4j subgraph and are rendered as image cards.",
    brief: {
      stats: [
        {
          value: "40 of 45",
          label: "articles from one publisher had been silently replaced by a web search on the headline",
          source: "ADR 0021",
        },
        {
          value: "4 of 9",
          label: "cards in the last run before the fix contradicted or did not follow their source; not re-measured on a full run",
          source: "ADR 0021",
        },
        {
          value: "18 of 18",
          label: "sample pages from 8 publishers gave readable body text after the fix",
          source: "ADR 0021",
        },
      ],
      diagram: 0,
      shot: 1,
      proofNote: "the Daily GK page in the app",
      points: [
        {
          title: "The writer was not reading the article",
          body: "It was being fed a search engine's summary of the headline. It now reads the article body, and an unreadable story is swapped for a backup.",
        },
        {
          title: "A second model checks the first",
          body: "A different model fact-checks each card against the source text. If it cannot be reached, cards are held back.",
        },
        {
          title: "A hidden dialog fooled the paywall check",
          body: "The check read the top of the page, where one publisher hides a subscribe box, so every article from it looked paywalled.",
        },
      ],
    },
    status: "live",
    statusNote:
      "Runs locally on a daily schedule. Not on the production server yet (no scheduler there), and the judge model is still being chosen.",
    tags: ["LangGraph", "automation", "guardrails"],
    stack: [
      "Celery beat",
      "LangGraph",
      "RSS feeds",
      "Headless-browser crawler",
      "BeautifulSoup body extraction",
      "gpt-oss-120b (writer)",
      "Judge model (separate)",
      "Embeddings",
      "Neo4j",
      "Remotion renderer",
    ],
    stats: [
      {
        value: "40 of 45",
        label: "curated articles from one publisher had been silently replaced by a web search on the title, because a paywall check misread the page",
        source: "ADR 0021",
      },
      {
        value: "4 of 9",
        label: "news cards in the last run before the fix contradicted or did not follow their source",
        source: "ADR 0021",
      },
      {
        value: "18 of 18",
        label: "sample pages from 8 publishers gave body text with paragraph-density extraction, no new library",
        source: "ADR 0021",
      },
      {
        value: "62",
        label: "new tests for the article reading, question repair and judge policy",
        source: "ADR 0021",
      },
    ],
    facts: [
      { label: "schedule", value: "daily, Celery beat" },
      { label: "store", value: "own Neo4j subgraph" },
      { label: "judge", value: "different model, fails closed" },
    ],
    flow: {
      lanes: [
        {
          label: "find and read",
          nodes: [
            { label: "RSS feeds", sub: "80 articles taken in turns across feeds" },
            { label: "Model curator", sub: "best 10 + backups", accent: true },
            { label: "Crawler", sub: "page markdown" },
            { label: "Body extraction", sub: "paywall check on the body" },
            { label: "Unreadable?", sub: "skip, use a backup story" },
          ],
        },
        {
          label: "write and check",
          nodes: [
            { label: "Writer model", sub: "notes + MCQs" },
            { label: "Repair in code", sub: "plain options · key = option text · seeded shuffle" },
            { label: "Judge model", sub: "fact-check against source · fails closed", accent: true },
            { label: "Quality gate + dedupe", sub: "embedding similarity" },
          ],
        },
        {
          label: "store and render",
          nodes: [
            { label: "Neo4j subgraph", sub: "curriculum · domain · subtopic · story", accent: true },
            { label: "Renderer", sub: "Express + Remotion" },
            { label: "Image cards", sub: "R2" },
          ],
        },
      ],
      caption: "// gk-pipeline · scheduled daily",
    },
    how: [
      {
        eyebrow: "READ THE ARTICLE",
        title: "Questions come from the real text",
        body: "The body is extracted from the page by paragraph density and the paywall check runs on the body, not on the page header. A story that cannot be read is skipped and a backup from the curator's list takes its place, instead of falling back to a web search on the headline.",
      },
      {
        eyebrow: "JUDGE",
        title: "A second model checks the first",
        body: "A different model from the writer fact-checks each card against the source text, so a card and its checker cannot simply agree with each other. If the judge is unreachable, cards are held back by default rather than published unchecked.",
      },
      {
        eyebrow: "REPAIR IN CODE",
        title: "Questions are fixed, not trusted",
        body: "Options are normalised, the key is stored as option text, and the order is shuffled with a seed. The quality gate drops a card without a usable question.",
      },
      {
        eyebrow: "ISOLATION",
        title: "Its own subgraph",
        body: "Scraped stories live under separate GK labels, so news content cannot leak into a student's document chat.",
      },
      {
        eyebrow: "AUDIT",
        title: "Every run is inspectable",
        body: "The audit keeps the full source text, feed health, judge verdicts and estimated cost, which is how the bad cards were found by reading.",
      },
    ],
    decisions: [
      {
        ref: "ADR 0021",
        title: "Read the article body, back up stories, fact-check with a judge",
        status: "judge model open",
        why: "Reading twelve stored runs showed that the writer was being fed a search engine's summary of the headline instead of the article, and 4 of 9 recent cards were wrong. I had defined the judge in my first commit and never called it.",
      },
      {
        ref: "ADR 0009",
        title: "GK lives in its own subgraph",
        why: "Separate labels keep scraped news out of student retrieval while sharing the database.",
      },
    ],
    metrics: [
      {
        heading: "Before and after the article-reading fix",
        headers: ["Measure", "Before", "After"],
        rows: [
          { cells: ["Curated articles from the main publisher actually read", "5 of 45", "read from the page; an unreadable one is swapped for a backup story"], best: true },
          { cells: ["Sample pages with body text (8 publishers)", "not measured", "18 of 18"] },
          { cells: ["Live run of the reading step", "n/a", "10 stories kept from 6 publishers, a dead link skipped"] },
          { cells: ["Cards contradicting their source (last run)", "4 of 9", "not yet re-measured on a full run"] },
        ],
        caveat:
          "The first judge model spent its whole token budget thinking and failed 9 of 11 calls; the 2 that returned were right. A non-thinking judge has to be chosen and the same cards rechecked.",
        source: "ADR 0021",
      },
    ],
    shots: [
      {
        file: "/shots/gk/daily-page.png",
        title: "Daily GK page",
        caption: "The Daily GK page in the CLAT app: one story from the 24 November 2026 run.",
        notes: [
          { x: 16.5, y: 7, head: "One day, 11 stories", text: "Stories are grouped by the date of the run; the bar under it steps through them." },
          { x: 78.5, y: 53.5, head: "Key facts", text: "Written from the fetched article text by the writer model." },
          { x: 78.5, y: 79.8, head: "Why it matters for CLAT", text: "Ties the story to the constitutional articles and Acts a student would be examined on." },
        ],
        source: "captured on voxam.in.",
      },
      {
        file: "/shots/gk/card.png",
        title: "A rendered card",
        caption: "An image card from the Remotion renderer for the same story, rendered with a shortened list of three facts.",
        width: 560,
        source: "rendered by the VOXAM Remotion renderer.",
      },
    ],
    lessons: [
      {
        eyebrow: "MAY 2026",
        title: "Content shape matters",
        body: "One question per story does not match the CLAT GK format, so curated multi-question passages were added separately for mock papers.",
      },
      {
        eyebrow: "OCT 2026",
        title: "The page that failed on every first load",
        body: "A missing import crashed the Daily GK page on first load. It was fixed, and scrape jobs moved to the ingestion queue so they cannot delay exam reports.",
      },
      {
        eyebrow: "NOV 2026",
        title: "A hidden login dialog fooled the paywall check",
        body: "The check read the first 1,000 characters of the page, where one publisher puts a hidden 'Subscribe now' dialog. Every article from it was flagged as paywalled although the body was on the page, and a search on the headline replaced it.",
      },
    ],
    limits: [
      "The judge model is not chosen yet; the current one fails closed and could empty a day's cards.",
      "Some feeds are dead, and one publisher's premium teasers pass the length check.",
      "The whole pipeline has not been run end to end on a fresh date since the fix.",
    ],
    commands: {
      heading: "Entry point",
      lines: [{ type: "cmd", text: "cd python && uv run python agents/gk_scraper_agent.py" }],
    },
  },
];
