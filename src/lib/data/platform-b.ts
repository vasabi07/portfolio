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
      "It writes the exam report. I compute every number in code; the model grades reasoning and writes feedback; if it fails, it fails loudly.",
    summary:
      "When an exam ends, my Celery worker loads the question paper and the session: structured answers from a text mock, or the whole transcript from a voice exam. I score multiple-choice answers on a mock in code with CLAT's negative marking. For voice, I let the model grade each answer from the transcript, because the reasoning matters, and then I recompute every total and breakdown in code. I save the report to Postgres and update the student's mastery graph in Neo4j.",
    status: "live",
    statusNote:
      "I moved reports to gpt-6.2-sol on 5 December 2026. Its times here come from replayed exam transcripts; the live end-to-end run on my server (4 December, 479 s) was on the previous model.",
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
          "my first real beta report gave 100/100; re-scored with a blended rubric and totals computed in code, the same session was 57.5",
        source: "ADR 0011 · evolution/02-correction-agent",
      },
      {
        value: "48 to 65 s",
        label: "per report on three saved 10-question exam transcripts, against 130 to 236 s on Kimi-K2.6 (477 s on a live exam)",
        source: "ADR 0036",
      },
      {
        value: "4 of 4",
        label: "questions where the two models differed most on which gpt-6.2-sol scored by my rubric; checked by having Claude read the transcripts, no API judge",
        source: "ADR 0036",
      },
      {
        value: "about $0.07",
        label: "model cost to me per report (about 17k tokens in, 3.7k out)",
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
        body: "I compute totals, the correct count, marks, and the section, Bloom and difficulty breakdowns in code. The model writes strengths, weaknesses and study advice over a skeleton my code has already filled. On merge, the numbers from code win.",
      },
      {
        eyebrow: "TWO PATHS",
        title: "Text mocks and voice exams",
        body: "Text mocks arrive as structured attempts and I score them in code; the model only explains. I grade voice answers from the transcript: up to 0.5 for the right option and up to 0.5 for reasoning from key-point coverage, so a bare correct letter caps at 0.5.",
      },
      {
        eyebrow: "CUES",
        title: "I give credit for what the student reached",
        body: "I give half credit for a key point the student reached after the examiner cued it, and none for a point the examiner stated. This matches the rubric I use to grade the examiner itself.",
      },
      {
        eyebrow: "FAILURE",
        title: "No fake reports",
        body: "If the model's output does not parse, the task raises, Celery retries twice, then I mark the session FAILED and the results page stops waiting. I never save a placeholder 0% as if it were real.",
      },
      {
        eyebrow: "ONCE",
        title: "Safe to call twice",
        body: "/end-exam charges minutes once and queues one correction per session through a Redis SET NX, so I cannot start a second paid report from a retry or from the voice agent's own end call.",
      },
      {
        eyebrow: "MASTERY",
        title: "Feeds the student model",
        body: "I update concept mastery in the graph with each graded answer, matched by question index, so the next paper and the examiner's student profile reflect it.",
      },
    ],
    decisions: [
      {
        ref: "ADR 0011",
        title: "I score in code and let the model write the feedback",
        why: "In my April beta the model gave 100/100 to a session that did not deserve it: its totals did not match its own per-question scores. The bug was mine, asking a model to grade and do arithmetic in one pass, not the model's.",
      },
      {
        ref: "ADR 0036",
        title: "I moved correction from Kimi-K2.6 to gpt-6.2-sol",
        why: "A real 3-question voice exam took 477 s to report, and the student waits on the results page. On the same three transcripts gpt-6.2-sol took 48, 65 and 53 s against Kimi's 236, 141 and 130 s, at about $0.07 a report against about $0.055. It also applies my rule that a point reached after a cue counts half, which Kimi ignored. Its scores are roughly 5 to 12 points stricter, so I do not compare reports from before 5 December one to one. Going back is one environment variable.",
      },
      {
        ref: "ADR 0034",
        title: "I give half credit after a cue and none for a point the examiner stated",
        status: "proposed",
        why: "I did this so the report agrees with how I grade the examiner's follow-ups: a cue is fair, handing over the answer is not.",
      },
    ],
    metrics: [
      {
        heading: "Choosing the grading model: same three transcripts",
        caption: "Three saved 10-question Biology transcripts from a scripted student, my production correction agent and prompt; I changed only the model.",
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
        heading: "The previous grader (Kimi-K2.6) on five live exams from my server",
        caption: "These reports were written before I changed models. I had each one read against its transcript.",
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
        source: "Captured on voxam.in (production), 5 Dec 2026. This report was written on 4 Dec by the correction model of the time (Kimi K2.6 on DeepInfra, about 8 minutes); I moved reports to gpt-6.2-sol the next day (ADR 0036).",
      },
      {
        file: "/shots/correction/passage-breakdown.png",
        title: "CLAT passage breakdown",
        caption: "Per-passage and per-concept results on a CLAT report.",
      },
    ],
    lessons: [
      {
        eyebrow: "APR 2026",
        title: "My first real score was 100/100, and wrong",
        body: "I had the model both extract the answers and compute the totals. Re-scored with a blended rubric and totals computed in code, the same session came out at 57.5.",
      },
      {
        eyebrow: "DEC 2025 → OCT 2026",
        title: "A parse failure saved me a fake report",
        body: "When the model's output did not parse, I was saving a zero-score report as if it were real. It survived ten months until I replaced it with the FAILED state.",
      },
      {
        eyebrow: "MAR → OCT 2026",
        title: "Label vocabularies drift",
        body: "My null check looked for 'basic' while CLAT labels questions 'foundation', so every CLAT report hid its foundation score for seven months. I fixed it with one mapping function and a test.",
      },
      {
        eyebrow: "DEC 2026",
        title: "Production found what my local runs did not",
        body: "On the server, /end-exam crashed when credits were already deducted, so no report was queued, and every repeat call queued another paid correction. The results page also gave up after 4 minutes while reports then took 2.5 to 9.5. I fixed all three and tested them on the server.",
      },
    ],
    callout: {
      title: "my rubric bug, not a model bug",
      body: "I got a 100/100 that did not deserve it by asking the model to do arithmetic and judge in one pass. I never ask a model for a number I can compute.",
    },
    limits: [
      "A report still takes about a minute (48 to 65 s on replayed transcripts), and the student waits for it after the exam.",
      "I have not yet measured the new model on CLAT text mocks of 120 questions.",
      "Agreement with a careful reading is shown on a handful of transcripts only.",
      "On voice exams I still let the model grade the option pick; I could score it in code from the answer the screen registered.",
      "I do not score the quality of the examiner's own follow-ups.",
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
      "A voice tutor over the student's notes. I made it fall back to web search, and say so first.",
    summary:
      "I built it as a conversational flow (greeting, pick a document, pick a topic, teach) with a model router for content and web search when the notes do not cover a question. It announces the search before running it, then saves a summary of what the student struggled with. I started it as a second prompt inside the exam agent and later gave it its own graph.",
    status: "live",
    statusNote:
      "Not part of my demo path. I save session summaries; feeding them into a student-memory model is still only my proposal.",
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
        title: "I built a flow, not one big prompt",
        body: "I modelled the session as a graph with states. The student picks material by voice, then the tutor teaches from retrieved blocks.",
      },
      {
        eyebrow: "WEB",
        title: "I give a heads-up before web search",
        body: "When the notes do not cover something, I have the agent say it is looking it up before it searches, so the pause does not feel like a freeze.",
      },
      {
        eyebrow: "SUMMARY",
        title: "I record what the student struggled with",
        body: "At the end I summarise and store the concepts that gave trouble.",
      },
      {
        eyebrow: "SHARED STACK",
        title: "I share the voice base with the exam agent",
        body: "Turn handling, the cancellable TTS queue and the data channel are shared, so when I fix one I help both.",
      },
    ],
    decisions: [
      {
        ref: "ADR 0018",
        title: "I plan one student memory: misconceptions plus mastery over time",
        status: "proposed",
        why: "I plan to feed the learn summaries into one student model that every agent reads, so a tutor session changes what the next exam asks.",
      },
    ],
    metricsNote:
      "I have not measured this. The learn agent has no eval yet and is not on my demo path, so I make no performance claims here.",
    shots: [
      {
        file: "/shots/learn/session.png",
        title: "A tutoring session",
        caption: "The tutor teaching from a chosen topic, including the web-search heads-up.",
      },
    ],
    lessons: [
      {
        eyebrow: "NOV 2025 → JAN 2026",
        title: "I started it as a second prompt",
        body: "Learn mode was another set of instructions inside my exam agent. Giving it its own graph gave it a proper state machine.",
      },
      {
        eyebrow: "OCT 2026",
        title: "I had never saved a single summary",
        body: "An insert was missing required ids, so no learn summary had ever been persisted. A review found it and I fixed it. Still open: the summary only runs when the graph decides teaching is done, so a student who hangs up gets none.",
      },
      {
        eyebrow: "DEC 2026",
        title: "I had a button that always failed",
        body: "A front-end audit showed me the document page's 'Learn Mode' button opened a page that needs a live session, so it showed an error on every click. It is on my fix list.",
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
      "I use two generators on purpose: a model planner for adaptive practice, a deterministic blueprint for mock exams.",
    summary:
      "In my workspace and voice generator a model ranks and picks questions from the graph, and my code then enforces that 40% of the paper targets the student's weak concepts. My CLAT mock generator builds a full paper of about 120 questions from a fixed blueprint of sections, quotas and whole passages, with no model at all, reproducible from a seed.",
    status: "live",
    statusNote:
      "Both of my generators run. Neither has an eval yet; I list the known gaps below.",
    tags: ["selection", "mastery-aware", "deterministic"],
    stack: ["LangGraph", "Structured outputs", "Neo4j", "Redis", "Postgres"],
    facts: [
      { label: "generators", value: "two: learn and mock" },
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
        eyebrow: "PLANNER",
        title: "The model picks, my code verifies",
        body: "I get question ids back as structured output, then check counts and filters in code before anything is stored.",
      },
      {
        eyebrow: "MASTERY",
        title: "Mastery-aware selection",
        body: "I take 40% of the paper from the student's weak concepts, and I only count concepts they have attempted as weak. A soft preference in the prompt was too soft to verify or demo, so I enforce the quota in code after the model picks.",
      },
      {
        eyebrow: "MOCKS",
        title: "Mocks are deterministic",
        body: "I use a fixed section blueprint and whole passages, so questions stay with their passage, the paper's shape never drifts, and a seed reproduces it.",
      },
      {
        eyebrow: "GROUPING",
        title: "Questions grouped by passage",
        body: "Both of my generators keep a passage's questions together, which my exam screen and correction agent rely on.",
      },
    ],
    decisions: [
      {
        ref: "ADR 0010",
        title: "I built two question-paper generators, not one with a flag",
        why: "A CLAT mock has to replicate the real paper (fixed sections, quotas, whole passages); practice papers are small, topic-focused and adaptive. They share almost no logic, so I knew a flag would tangle both.",
      },
      {
        ref: "ADR 0009",
        title: "I use one schema for curated and uploaded content",
        why: "That way the same selection and mastery code works on my CLAT passages and on a student's own notes.",
      },
    ],
    metricsNote:
      "I have not measured this: neither generator has an eval yet. I list the known gaps below instead of a number.",
    shots: [
      {
        live: "clat-graph",
        title: "The CLAT knowledge graph I curated for the mock papers",
        caption: "Document, chapter, section, passage and concept, with the prerequisite links I keep by hand. Legal Reasoning, one section opened out.",
        source: "python/scripts/clat_legal_reasoning_batch1-9.json, the files the generator loads into Neo4j. Counts are of the curated files, not a query of the production graph.",
      },
      {
        file: "/shots/papers/mock-paper.png",
        title: "A generated CLAT mock",
        caption: "Sections and whole passages in the text-exam runner.",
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
    ],
    lessons: [
      {
        eyebrow: "MAY 2026",
        title: "I built two generators, not one with a flag",
        body: "Adaptive practice and a fixed mock have different shapes, so I gave them separate generators. I wrote the reasoning down as a decision record.",
      },
      {
        eyebrow: "OCT 2026",
        title: "Where my model planner falls short",
        body: "A review showed me it can return fewer questions than asked and that a default filter drops one question category. I have logged both with fixes designed.",
      },
      {
        eyebrow: "THE ARC",
        title: "I plan with a model first, then go deterministic where the shape is fixed",
        body: "It is the same lesson as the exam agent: I put constraints in code. I have proposed a deterministic, explainable selector for voice papers next.",
      },
    ],
    limits: [
      "My planner can return fewer questions than asked, and it runs on gpt-4.1, which retires on the same date as gpt-4.1-mini.",
      "My mock blueprint totals 122 questions, not 120, and mocks do not yet exclude passages a student has already seen.",
      "I have no eval for either generator.",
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
      "My daily current-affairs content: curate, read the real article, write questions, fact-check with a second model, store.",
    summary:
      "My scheduled pipeline pulls stories from news feeds, and a model curates them across categories. A headless-browser crawler fetches each article and extracts the body text; I skip stories that cannot be read and let backups take their place. A writer model turns each story into notes and questions, a different judge model fact-checks them against the source text, and I drop near-duplicates before the stories land in their own Neo4j subgraph and are rendered as image cards.",
    status: "live",
    statusNote:
      "I run it locally on a daily schedule. It is not on my production server yet (no scheduler there), and I am still choosing the judge model.",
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
        title: "I make questions come from the real text",
        body: "I extract the body from the page by paragraph density and run the paywall check on the body, not on the page header. A story that cannot be read is skipped and a backup from the curator's list takes its place; I no longer fall back to a web search on the headline.",
      },
      {
        eyebrow: "JUDGE",
        title: "I have a second model check the first",
        body: "I use a different model from the writer to fact-check each card against the source text, so a card and its checker cannot simply agree with each other. If the judge is unreachable, I hold cards back by default rather than publish them unchecked.",
      },
      {
        eyebrow: "REPAIR IN CODE",
        title: "I fix questions instead of trusting them",
        body: "I normalise the options, store the key as option text, and shuffle the order with a seed. My quality gate drops a card without a usable question.",
      },
      {
        eyebrow: "ISOLATION",
        title: "Its own subgraph",
        body: "I keep scraped stories under separate GK labels, so news content cannot leak into a student's document chat.",
      },
      {
        eyebrow: "AUDIT",
        title: "I can inspect every run",
        body: "I keep the full source text, feed health, judge verdicts and estimated cost for each run, which is how the bad cards were found, by reading.",
      },
    ],
    decisions: [
      {
        ref: "ADR 0021",
        title: "I made it read the article body, back up stories, and fact-check with a judge",
        status: "judge model open",
        why: "Reading twelve stored runs showed that the writer was being fed a search engine's summary of the headline instead of the article, and 4 of 9 recent cards were wrong. I had defined the judge in my first commit and never called it.",
      },
      {
        ref: "ADR 0009",
        title: "I keep GK in its own subgraph",
        why: "Separate labels keep scraped news out of student retrieval while I still share the database.",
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
          "My first judge model spent its whole token budget thinking and failed 9 of 11 calls; the 2 that returned were right. I have to choose a non-thinking judge and recheck the same cards.",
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
          { x: 78.5, y: 53.5, head: "Key facts", text: "My writer model writes these from the fetched article text." },
          { x: 78.5, y: 79.8, head: "Why it matters for CLAT", text: "Ties the story to the constitutional articles and Acts a student would be examined on." },
        ],
        source: "captured on voxam.in.",
      },
      {
        file: "/shots/gk/card.png",
        title: "A rendered card",
        caption: "An image card from my Remotion renderer for the same story, rendered with a shortened list of three facts.",
        width: 560,
        source: "rendered by the VOXAM Remotion renderer.",
      },
    ],
    lessons: [
      {
        eyebrow: "MAY 2026",
        title: "I learned content shape matters",
        body: "One question per story did not match the CLAT GK format, so I added curated multi-question passages separately for mock papers.",
      },
      {
        eyebrow: "OCT 2026",
        title: "My page failed on every first load",
        body: "A missing import crashed the Daily GK page on first load. I fixed it, and moved scrape jobs to the ingestion queue so they cannot delay exam reports.",
      },
      {
        eyebrow: "NOV 2026",
        title: "A hidden login dialog fooled my paywall check",
        body: "My check read the first 1,000 characters of the page, where one publisher puts a hidden 'Subscribe now' dialog. It flagged every article from them as paywalled although the body was on the page, and a search on the headline replaced it.",
      },
    ],
    limits: [
      "I have not chosen the judge model yet; the current one fails closed and could empty a day's cards.",
      "Some feeds are dead, and one publisher's premium teasers pass the length check.",
      "I have not run the whole pipeline end to end on a fresh date since the fix.",
    ],
    commands: {
      heading: "Entry point",
      lines: [{ type: "cmd", text: "cd python && uv run python agents/gk_scraper_agent.py" }],
    },
  },
];
