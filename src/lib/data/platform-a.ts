import type { Project } from "../types";

// Sources for every number on these pages are the VOXAM repo docs:
// docs/decisions/ (ADRs), docs/evolution/, docs/topics/*.html and
// docs/ARCHITECTURE.md section 8. Each stat and table names its source.

export const PLATFORM_A: Project[] = [
  // ── 01 VOICE EXAM AGENT ───────────────────────────────────────────────
  {
    id: "exam",
    num: "01",
    mark: "E/",
    group: "platform",
    eyebrow: "VOICE · LANGGRAPH",
    title: "Voice Exam Agent",
    blurb:
      "An AI oral examiner. It asks, listens, probes the reasoning behind an answer, and never gives the answer away.",
    summary:
      "A student takes a spoken exam in the browser. The examiner reads each question, listens to the answer, and asks a follow-up when the reasoning is thin. I kept the control in code: it decides when to move on, how many follow-ups a question gets and what appears on screen, and the model only writes the words. Passages, options and figures show on screen while the voice carries the conversation. After the exam a separate agent writes the report.",
    brief: {
      stats: [
        {
          value: "44% → 81%",
          label: "good follow-up questions after rebuilding what the examiner reads (replayed turns, simulated students)",
          source: "ADR 0034 · voice_exam_agent_eval_report §5c",
        },
        {
          value: "4.5 s → 3.2 s",
          label: "median wait from the student's last word to the examiner's voice, with a bot student",
          source: "ADR 0025",
        },
        {
          value: "$0.149",
          label: "OpenAI cost for five full exams (127 student turns, 46 questions)",
          source: "voice_exam_agent_eval_report §1",
        },
      ],
      diagram: 1,
      proofNote: "transcript, eval table, voice timeline",
      points: [
        {
          title: "Code runs the exam, the model writes the words",
          body: "In February 2026, 14 of 27 turns failed: the model drove the exam and made up tool calls. Moving question order, follow-up caps and advancing into code removed the errors and cut average turn time from 3.85 s to 1.53 s.",
        },
        {
          title: "Follow-ups had to be calibrated with people",
          body: "In the 2 April beta, 8 of 10 questions got no follow-up. Once probing was enforced, follow-ups proved too hard for class 11 and 12 aspirants, so the cap went from up to four a question to at most two.",
        },
        {
          title: "The eval found my own mistakes",
          body: "Under a rubric written first, only 37% of follow-ups were targeted, mostly because of my own prompt templates. It also found 1,070 of 1,121 stored multiple-choice questions with option letters out of step with the answer key.",
        },
      ],
    },
    modes: [
      {
        name: "CLAT exam",
        body: "Legal reasoning passages shown on screen. The examiner may say \"That's right\" or \"Not quite\", then points the student back to the relevant part of the passage without saying what it shows.",
      },
      {
        name: "Workspace exam",
        body: "Built from any document the student uploads. The examiner stays neutral: it never says whether an answer is right or wrong, and asks follow-ups about what is missing.",
      },
    ],
    status: "live",
    statusNote:
      "Ran on the production server from 4 December 2026; the server is now paused to save cost. The rebuilt examiner context on gpt-6-luna is built and measured; I still have to sign off its decision record.",
    tags: ["LiveKit", "Deepgram", "LangGraph"],
    stack: [
      "LiveKit Cloud (WebRTC)",
      "Deepgram Flux (speech to text)",
      "Deepgram Aura-2 (text to speech)",
      "LangGraph",
      "gpt-6-luna (examiner)",
      "Cerebras gpt-oss-120b (backup)",
      "Redis checkpoints",
      "Postgres (Supabase)",
      "Next.js",
    ],
    stats: [
      {
        value: "44% → 81%",
        label:
          "follow-up questions graded good, before and after the examiner context rebuild (replay, then 34 of 42 live on the production server)",
        source: "ADR 0034 · voice_exam_agent_eval_report §5c",
      },
      {
        value: "4.5 s → 3.2 s",
        label:
          "median wait from the student's last word to the examiner's voice (p90 8.0 s → 4.0 s), bot student through LiveKit Cloud",
        source: "ADR 0025",
      },
      {
        value: "1.12 s",
        label:
          "examiner model call, median on the production server (p90 1.58 s, 110 calls); question reads by template take 11 ms",
        source: "voice_exam_agent_eval_report §1, §5c",
      },
      {
        value: "0",
        label:
          "follow-up caps exceeded in five live exams; code forced the move on 6 times and blocked 1 early advance",
        source: "voice_exam_agent_eval_report §1",
      },
      {
        value: "$0.149",
        label: "OpenAI cost for five full exams (127 student turns, 46 questions)",
        source: "voice_exam_agent_eval_report §1",
      },
      {
        value: "3.85 s → 1.53 s",
        label:
          "average turn time after code took over the exam's state; the February 2026 test had failed on 14 of 27 turns from hallucinated tool calls",
        source: "ADR 0002",
      },
    ],
    facts: [
      { label: "modes", value: "CLAT · workspace" },
      { label: "transport", value: "one LiveKit room per session" },
      { label: "control", value: "code-driven state machine" },
    ],
    flow: {
      lanes: [
        {
          label: "one spoken turn",
          nodes: [
            { label: "Student", sub: "speaks" },
            { label: "Deepgram Flux", sub: "decides the turn has ended" },
            { label: "Turn lock", sub: "one turn at a time" },
            { label: "Examiner graph", sub: "gpt-6-luna writes the reply", accent: true },
            { label: "Guardrails", sub: "strip notes, leaks, check line" },
            { label: "Aura TTS queue", sub: "sentence by sentence · barge-in cancels" },
            { label: "Student", sub: "hears" },
          ],
        },
        {
          label: "what the examiner reads each turn",
          nodes: [
            { label: "Base prompt", sub: "decision rules in order + one mode part" },
            { label: "Current question", sub: "options by position · key points · CLAT passage" },
            { label: "This question's messages", sub: "nothing from earlier questions" },
            { label: "[EXAM STATE]", sub: "question n of N · probes used · minutes left" },
            { label: "Hidden check line", sub: "covered · missing · wrong, never spoken", accent: true },
          ],
        },
        {
          label: "control and screen (code)",
          nodes: [
            { label: "Question read", sub: "template, no model call" },
            { label: "Code guards", sub: "probe caps per Bloom level · no advance before a probe · no silent wrong pick", accent: true },
            { label: "Data channel", sub: "card held until the reply is ready" },
            { label: "Browser", sub: "passage · options · figure · LaTeX" },
          ],
        },
        {
          label: "after the reply, off the student's wait",
          nodes: [
            { label: "Bookkeeping", sub: "credits, saves, persona load in threads" },
            { label: "/end-exam", sub: "charges once, queues one report" },
            { label: "Correction worker", sub: "Celery" },
          ],
        },
      ],
      caption: "// exam-agent · code drives the state machine, the model writes the language",
    },
    how: [
      {
        eyebrow: "TURN-TAKING",
        title: "One turn at a time",
        body: "Deepgram Flux signals the end of each turn from the audio itself, so there are no hand-written silence timers. A turn lock stops overlapping speech from starting two model calls, and replies stream to text-to-speech sentence by sentence through a queue that barge-in can cancel.",
      },
      {
        eyebrow: "CODE DECIDES",
        title: "The model talks, code moves the exam",
        body: "Reading a question is a template. Moving on is a tool call that code checks: a cap on follow-ups per Bloom level, no advance before at least one follow-up, skips honoured at once, and on CLAT a wrong pick is never moved on in silence. The model chooses what to ask; code owns the state.",
      },
      {
        eyebrow: "CONTEXT",
        title: "It reads only what it needs",
        body: "Each turn the examiner sees the current question (options lettered by position, the key points, the CLAT passage text), the messages about this question only, and one state line. A year of layered prompts and a running summary were removed in December; the model had been reading earlier answers as if they were about the current question.",
      },
      {
        eyebrow: "COVERAGE CHECK",
        title: "It writes down its judgment first",
        body: "Before speaking, the model writes a hidden line saying which key points are covered, missing or wrong. Code strips it before speech and uses it lightly: a complete answer moves on, and a follow-up that states a missing point or invents passage content is sent back once for a rephrase.",
      },
      {
        eyebrow: "ON SCREEN",
        title: "Passages are read, not spoken",
        body: "Reading a 300 to 500 word passage aloud took 60 to 90 seconds. Now the passage, options and figures render in the browser over the LiveKit data channel, the examiner says one line and waits for 'ready', and voice time goes to probing.",
      },
      {
        eyebrow: "AFTER THE REPLY",
        title: "Bookkeeping never sits in the wait",
        body: "Credit checks, database writes and the student-profile load run in background threads after the reply is out. The voice agent shares the API's event loop, so any blocking call there would stall every live exam's audio.",
      },
    ],
    decisions: [
      {
        ref: "ADR 0002",
        title: "Code drives the exam's state machine; the model only writes language",
        why: "In the February 2026 test 14 of 27 turns failed: phantom tool calls corrupted the history and three were read aloud. I moved question order, caps and advancing into code, which removed the errors and cut average turn time from 3.85 s to 1.53 s.",
      },
      {
        ref: "ADR 0034",
        title: "Examiner sees the current question only, the CLAT passage every turn, no running summary; gpt-6-luna",
        status: "proposed",
        why: "Replayed on the same 118 graded turns: 44% good follow-ups on the old context, 73% after the rebuild on gpt-4.1-mini, 81% on gpt-6-luna, 69% on Cerebras gpt-oss (fastest at 0.83 s but it spoke its own reasoning). luna costs about 0.15 s more per turn and is the model that still exists after gpt-4.1-mini retires on 14 January 2027.",
      },
      {
        ref: "ADR 0033",
        title: "The model writes a hidden coverage check; code makes the action match it",
        status: "proposed",
        why: "A rubric written before grading showed only 37% of follow-ups were targeted, and most bad ones came from my own prompt templates. A scripted quiz was ruled out: the model stays in charge of what to ask, code only enforces its own stated judgment.",
      },
      {
        ref: "ADR 0025",
        title: "Summaries, credits and saves run after the reply, not on the way to it",
        why: "One turn in five waited about 8 s because a summary ran first. Moving it after the reply, plus a lower end-of-turn threshold, took the median wait from 4.5 s to 3.2 s and turns over 5 s from 11 of 28 to 0 of 26.",
      },
      {
        ref: "ADR 0024 · 0026",
        title: "Cleanliness over raw speed when choosing the examiner model",
        why: "Cerebras gpt-oss was twice as fast (0.56 s vs 1.18 s per call) but leaked tool text or reasoning in 2 of 100 replies, which would be spoken to the student. I would rather the student wait half a second than hear a leaked note.",
      },
      {
        ref: "ADR 0006",
        title: "Deepgram Flux for speech to text, Aura for speech; Sarvam for Indian languages",
        why: "Flux gives end-of-turn events from the model, so no hand-rolled silence timers. Per-question keyterms (case names, statutes) took legal clip recognition from 3 of 7 to 6 of 7. Aura's first audio arrives in 300 to 410 ms.",
      },
      {
        ref: "ADR 0007",
        title: "Passages are shown on screen, not read aloud",
        why: "Speaking a passage took 15 to 18 TTS chunks and 60 to 90 s while the student already had it on screen. Voice is for reasoning, not dictation.",
      },
      {
        ref: "ADR 0013",
        title: "Voice agents run inside the API process, for now",
        status: "accepted, revisit",
        why: "Simplest path for one server: no dispatcher, shared clients. The cost is accepted knowingly: an API restart ends live exams and a blocking call stalls everyone's audio, so endpoints with blocking I/O run in a thread pool.",
      },
    ],
    metrics: [
      {
        heading: "Follow-up quality, replayed and live",
        caption:
          "Every graded examiner turn from five live exams was re-run from its saved checkpoint with the same student words. Claude played five students (strong, misconceptions, evasive, hint-seeker, bare letters) and graded each follow-up by reading. Good = aimed at a real gap, or cued by the question's own words, without giving the answer away.",
        headers: ["Setting", "Good follow-ups", "Examiner call, median"],
        rows: [
          { cells: ["Old context (2 Dec), gpt-4.1-mini", "44%", "1.3 s"] },
          { cells: ["Rebuilt context, gpt-4.1-mini", "73%", "1.37 s"] },
          { cells: ["Rebuilt context, Cerebras gpt-oss-120b", "69%", "0.83 s"] },
          { cells: ["Rebuilt context, gpt-6-luna (replay)", "81%", "1.52 s"], best: true },
          { cells: ["Rebuilt context, gpt-6-luna, live on the NYC server", "34 of 42 (81%)", "1.12 s"], best: true },
          { cells: ["Plus a background planner (luna)", "78%", "plan 3.3 s"] },
        ],
        caveat:
          "One student actor and one grader (both Claude, rubric written first). The model is not fully deterministic at temperature 0, so one pass moves by roughly 5 points.",
        source: "ADR 0034 · voice_exam_agent_eval_report §5c",
      },
      {
        heading: "Wait from the student's last word to the examiner's voice",
        caption:
          "A bot student speaking through a real LiveKit Cloud room to the production voice agent, about 27 turns per setting.",
        headers: ["Setting", "Median", "p90", "Turns over 5 s"],
        rows: [
          { cells: ["Before: end-of-turn 0.85, summary inside the turn", "4.5 s", "8.0 s", "11 of 28"] },
          { cells: ["End-of-turn threshold 0.7 only", "3.9 s", "6.3 s", "7 of 27"] },
          { cells: ["0.7 + summary after the reply", "3.2 s", "4.0 s", "0 of 26"], best: true },
        ],
        caveat:
          "Synthetic voice, one exam per setting. The 0.7 threshold is proposed, not default: it needs a test with a real student who pauses mid-thought.",
        source: "ADR 0025",
      },
      {
        heading: "Where a turn's time goes",
        headers: ["Stage", "Time"],
        rows: [
          { cells: ["Flux deciding the student has stopped", "about 1.1 to 1.7 s"] },
          { cells: ["Examiner graph on the server (gpt-6-luna), median", "1.26 s"] },
          { cells: ["Aura first audio", "about 0.4 s"] },
          { cells: ["Question read by template (no model)", "11 ms"] },
          { cells: ["Voice runs on the server, student stops → examiner voice, median", "2.97 s (physics) · 3.77 s (CLAT)"], best: true },
        ],
        source: "ADR 0024 · voice_exam_agent_eval_report §1, §5c",
      },
      {
        heading: "Model comparison for the examiner (27 November)",
        caption: "16 behaviour scenarios and one full 10-question exam per model, scripted student.",
        headers: ["Model", "Call p50", "Problems seen"],
        rows: [
          { cells: ["gpt-4.1-mini", "1.18 s", "no leaked text; praise in 14 of 101 replies"], best: true },
          { cells: ["Cerebras gpt-oss-120b", "0.56 s", "leaked reasoning or tool JSON in 2 of 100"] },
          { cells: ["Cerebras qwen-3.8-27b", "0.68 s", "praise or confirmation in 27 of 101"] },
          { cells: ["gpt-6-luna on the old context", "1.21 s", "advanced on 'I'm ready', skipped question 1"] },
        ],
        caveat:
          "gpt-4.1-mini was chosen here; after the context rebuild (table above) gpt-6-luna overtook it, so the old-context luna result no longer applies.",
        source: "ADR 0024",
      },
    ],
    replays: [
      {
        src: "/videos/workspace-replay.mp4",
        poster: "/videos/workspace-replay-poster.jpg",
        width: 1200,
        height: 820,
        title: "Workspace exam: a follow-up on a short story",
        caption: "Replay of a real exam session: the examiner's lines are word for word from the exam agent; the student's lines are typed stand-ins. Sound off.",
      },
      {
        src: "/videos/clat-replay.mp4",
        poster: "/videos/clat-replay-poster.jpg",
        width: 1200,
        height: 820,
        title: "CLAT exam: passage on screen, two questions",
        caption: "Replay of a real exam session: the examiner's lines are word for word from the exam agent; the student's lines are typed stand-ins. Sound off.",
      },
    ],
    shots: [
      {
        live: "exam-probe",
        title: "A targeted follow-up in a transcript",
        caption: "A misconception answer and the examiner's follow-up that goes at the belief without correcting it.",
        source: "python/evals/exam/results/replay_v5.jsonl (session phys_misconception, turn 13) and python/evals/exam/papers/physics.json. The student is one of five simulated personas.",
      },
      {
        live: "exam-eval",
        title: "Eval report: good follow-ups by setting",
        caption: "The replay table from the voice exam eval report.",
        source: "docs/topics/voice_exam_agent_eval_report.html, section 5c. Good counts targeted and cued follow-ups; leading, redundant and wrong ones count against. Run on 3 December 2026.",
      },
      {
        live: "exam-timeline",
        title: "Voice run timeline",
        caption: "A full CLAT voice run on the server: all 10 data-channel cards arrived 330 to 580 ms before the examiner spoke them, with no order or sync issues.",
        source: "python/evals/exam/results/nyc/voice_clat_a_1203_1450.json, a real LiveKit run on 3 December 2026.",
      },
    ],
    lessons: [
      {
        eyebrow: "NOV 2025",
        title: "The first version examined nobody",
        body: "It read questions and replied 'Answer recorded'. The model navigated by passing question indexes to tools, and nothing ever advanced the index.",
      },
      {
        eyebrow: "FEB 2026",
        title: "The first realistic session broke",
        body: "A scripted 10-question session failed on 14 of 27 turns: hallucinated tool calls corrupted the history, and three were read aloud. I changed the architecture: code drives the state machine and the model only writes language.",
      },
      {
        eyebrow: "APR 2026",
        title: "A real beta found what scripts missed",
        body: "About ten lawyers beta tested the CLAT voice exam. In the 2 April session, 8 of 10 questions got no follow-up. A three-layer fix (prompt, a hard guard in code, recital detection) was verified by replaying the real beta transcripts: 10 of 10 probed.",
      },
      {
        eyebrow: "APR 2026",
        title: "Follow-ups too hard for the students they were for",
        body: "Even the lawyers testing it could not always answer a follow-up at once, and aspirants are in class 11 and 12. With their examples the follow-ups were toned down, the cap went from up to four a question to at most two, and the 15-minute countdown became a count-up timer with a 30-minute limit.",
      },
      {
        eyebrow: "DEC 2026",
        title: "The eval found data bugs worth more than prompt tweaks",
        body: "1,070 of 1,121 stored multiple-choice questions had printed option letters out of order with the key, so the examiner could mark a right answer wrong; question 1 of a workspace exam never reached the screen; and a dropped Deepgram socket was never reopened. All three fixed and re-tested on 3 December.",
      },
      {
        eyebrow: "DEC 2026",
        title: "The bad follow-ups came from my own prompt",
        body: "Under a rubric written before grading, only 37% of follow-ups were targeted. The causes were in the code: a 'You mentioned X, what about Y?' template that handed over the missing point, a rule forcing a follow-up after a complete answer, and stock CLAT examples that assumed facts.",
      },
      {
        eyebrow: "DEC 2026",
        title: "A model that skipped a wrong answer in silence",
        body: "On the server eval gpt-6-luna moved three wrong CLAT picks on without saying 'Not quite'. The advance node now refuses once in that case and tells the model to give feedback and a pointer; the model still chooses the words.",
      },
    ],
    callout: {
      title: "design rule",
      body: "Put constraints in code and language in the model. Every time a rule lived only in the prompt, a real session found the gap.",
    },
    limits: [
      "Guardrails match exact text, so a paraphrased leak can pass. Leading follow-ups on a stuck student's second try still happen.",
      "Spoken option letters were lost in 3 of 6 CLAT voice answers ('C. Royappa' heard as 'See Royappa'); tapping the option is the reliable path.",
      "English only on the live path. Voice agents share the API process, so a restart ends live exams (ADR 0013).",
      "Latency numbers come from a bot student, one exam per setting; behaviour numbers from one actor and one grader.",
      "gpt-4.1-mini retires on 14 January 2027; the examiner model is one environment variable, and this eval is the test to rerun on any replacement.",
    ],
  },

  // ── 02 CHAT AGENT ─────────────────────────────────────────────────────
  {
    id: "chat",
    num: "02",
    mark: "R/",
    group: "platform",
    eyebrow: "RETRIEVAL · AGENTIC",
    title: "Document Chat Agent",
    blurb:
      "Chat over a student's own documents: hybrid search in a knowledge graph, cited answers, and memory across chats.",
    summary:
      "A LangGraph agent answers questions about the student's uploaded documents. For a content question, I run the search in code before the model is called, so most answers need one model call. Search combines vector and keyword results with reciprocal rank fusion inside the student's own blocks, then hands the model whole sections with page numbers for citations. Answers stream to the browser; memory, saving and credits happen after the answer is out.",
    brief: {
      stats: [
        {
          value: "98.6%",
          label: "of 145 labelled questions over 8 documents had the answer page in the top 5 search results",
          source: "ADR 0027 · chat_agent_eval_report §3",
        },
        {
          value: "5.31 s → 1.67 s",
          label: "median time to first word on document questions after moving Neo4j onto the production server (14 paired questions)",
          source: "deployment_notes §7 · chat_agent_eval_notes §1.0c",
        },
        {
          value: "$0.0032",
          label: "OpenAI cost per answered question",
          source: "chat_agent_eval_report §1",
        },
      ],
      diagram: 1,
      proofNote: "cited answers, a comparison, an uncovered question, latency",
      points: [
        {
          title: "Code searches before the model thinks",
          body: "For a content question, code runs the search first and hands the result to the model, so it answers in one call. 147 of 154 eval turns needed a single model call.",
        },
        {
          title: "Search was failing silently",
          body: "A maths symbol caused a syntax error that was swallowed, and one empty search leg emptied the whole result: 10 of 154 turns got no passages. The retrieval fixes took recall@5 from 91.6% to 98.6%.",
        },
        {
          title: "Moving Neo4j cut the latency",
          body: "On the production server, chat was slower than on my laptop. The cause was not the model: Neo4j was in Singapore, 216 ms a round trip, several per search. Moving it onto the server took the median first word from 5.31 s to 1.67 s.",
        },
      ],
    },
    status: "live",
    statusNote:
      "Ran on the production server, now paused to save cost. gpt-4.1-mini is the chat model; the offline eval is the test for its replacement.",
    tags: ["hybrid search", "Neo4j", "LangGraph"],
    stack: [
      "LangGraph",
      "gpt-4.1-mini (MiniMax-M2.5 fallback)",
      "Neo4j (vector + full-text)",
      "RRF fusion",
      "text-embedding-3-small",
      "Text2Cypher (read-only)",
      "FastAPI · SSE",
      "Redis checkpoints",
      "Postgres + pgvector",
      "Next.js",
    ],
    stats: [
      {
        value: "5.31 s → 1.67 s",
        label:
          "median time to first word on document questions after Neo4j moved onto the production server (p90 8.59 s → 2.18 s, 14 paired questions)",
        source: "deployment_notes §7 · chat_agent_eval_notes §1.0c",
      },
      {
        value: "98.6%",
        label: "answer page in the top 5 search results (82.8% ranked first, MRR 0.897), 145 questions over 8 documents",
        source: "ADR 0027 · chat_agent_eval_report §3",
      },
      {
        value: "142 / 145",
        label: "answers with the key facts right, graded by reading; 8 of 9 questions the documents do not cover were declined",
        source: "chat_agent_eval_report §5",
      },
      {
        value: "91.6% → 98.6%",
        label: "recall@5 after the retrieval fixes (5 crashes and 3 empty results down to 0)",
        source: "ADR 0020",
      },
      {
        value: "-24%",
        label: "cost per turn from moving the changing part of the prompt after the history (cached input 25% → 54%)",
        source: "ADR 0029",
      },
      {
        value: "$0.0032",
        label: "OpenAI cost per answered question",
        source: "chat_agent_eval_report §1",
      },
    ],
    facts: [
      { label: "retrieval", value: "vector + keyword, RRF, whole sections" },
      { label: "model calls", value: "one per answer when code searches first" },
      { label: "memory", value: "8 turns + thread memory + recall" },
    ],
    flow: {
      lanes: [
        {
          label: "one turn",
          nodes: [
            { label: "Browser", sub: "Next.js route adds the login token" },
            { label: "/chat/stream", sub: "FastAPI, SSE" },
            { label: "credit_check", sub: "code" },
            { label: "search_first", sub: "code runs the search before the model", accent: true },
            { label: "Agent ⇄ tools", sub: "gpt-4.1-mini picks a tool or answers" },
            { label: "Streamed answer", sub: "tokens + page chips" },
          ],
        },
        {
          label: "search (retrieval.py)",
          nodes: [
            { label: "Embed question", sub: "text-embedding-3-small" },
            { label: "Vector leg", sub: "cosine over the student's blocks, best 15" },
            { label: "Keyword leg", sub: "sanitised full-text, best 15" },
            { label: "RRF in Python", sub: "an empty leg can't empty the result · keep 5", accent: true },
            { label: "Whole sections", sub: "up to 16,000 chars with page numbers" },
          ],
        },
        {
          label: "other tools",
          nodes: [
            { label: "Concept search", sub: "block → concept ← block, for comparisons" },
            { label: "Structure query", sub: "Text2Cypher, read-only transaction" },
            { label: "recall_history", sub: "chat summaries first, then their messages" },
            { label: "Form tools", sub: "exam, upload, voice session" },
          ],
        },
        {
          label: "after the answer, off the wait",
          nodes: [
            { label: "Credit deduction" },
            { label: "Thread memory", sub: "every 2nd turn, model returns a delta, code merges", accent: true },
            { label: "Save + embed", sub: "Postgres, pgvector" },
            { label: "Title", sub: "first turn" },
          ],
        },
      ],
      caption: "// chat-agent · scoped to the student's own documents",
    },
    how: [
      {
        eyebrow: "SEARCH FIRST",
        title: "Code searches before the model thinks",
        body: "For a content question with a document attached, code runs the search with the student's own words and hands the result to the model, so it answers in one call instead of first spending a call deciding to search. 147 of 154 eval turns needed one model call.",
      },
      {
        eyebrow: "HYBRID",
        title: "Vector and keyword, fused",
        body: "The vector leg scores cosine similarity over only the student's blocks; the keyword leg runs a sanitised full-text query. Reciprocal rank fusion in Python merges them, and each hit is replaced by its whole section so an answer is not cut off mid-section.",
      },
      {
        eyebrow: "GRAPH",
        title: "Concepts for comparisons, Cypher for structure",
        body: "'Compare X and Y' walks block → concept ← block edges instead of hoping both topics land in one top-k. 'How many chapters' becomes a Cypher query written by the model, checked for write words and run in a read-only transaction.",
      },
      {
        eyebrow: "GROUNDING",
        title: "Say what the document does not cover",
        body: "The prompt says: state only what the passages support, and if they do not answer, say so in the first sentence. Removing the score cut-off without this rule made the agent answer uncovered questions from weak passages.",
      },
      {
        eyebrow: "MEMORY",
        title: "Three layers of memory",
        body: "The last 8 turns as conversation only; a typed thread memory (goal, facts the student gave, checked answers with who made the claim) where the model returns changes and code merges them so nothing is silently deleted; and a recall tool that finds earlier chats by their summaries, then searches their messages.",
      },
      {
        eyebrow: "STREAMING",
        title: "Streams, then tidies up",
        body: "Tokens stream over SSE through a Next.js route, so the login token never reaches the Python service from the browser. Saving, memory, embeddings and the credit deduction run after the stream closes, and a per-thread lock makes the next message wait for them.",
      },
    ],
    decisions: [
      {
        ref: "ADR 0004",
        title: "Fix the plumbing before swapping models",
        why: "I spent hours on model swaps before profiling found a Neo4j driver rebuilt on every search and a document list fetched twice per turn. Caching both cut factoid time to first byte from 4,664 ms to 1,996 ms with no model change.",
      },
      {
        ref: "ADR 0020",
        title: "Score inside the student's blocks, never drop a leg, ground the answer",
        why: "The old single query crashed on maths symbols in Lucene syntax (5 of 154), returned nothing if either leg was empty, and had a cut-off above the best single-leg score. Fixing all four took recall@5 from 91.6% to 98.6%.",
      },
      {
        ref: "ADR 0027",
        title: "Offline eval with gold page labels, graded by reading, no model as judge",
        why: "A gpt-4.1 judge cost about $4.7, disagreed with reading on 13 answers, and was an OpenAI model grading an OpenAI agent. Gold pages make retrieval metrics free and repeatable; answers are graded by reading.",
      },
      {
        ref: "ADR 0023 · 0031",
        title: "Conversation-only history plus a structured thread memory",
        why: "The old 16-message window held about 3 search turns because tool results filled it. Now 8 turns fit, and details live in typed memory items. One 43-turn chat: 14 of 15 memory probes right, after recording who made each claim.",
      },
      {
        ref: "ADR 0030",
        title: "Recall finds chats by their summary first, then searches their messages",
        why: "Scanning every message took about 6.5 s at 20,000 messages. Searching chat summaries first, then only the chosen chats, took 36 ms with the same 12 of 12 answers right.",
      },
      {
        ref: "ADR 0029",
        title: "Put the changing part of the prompt after the history",
        why: "So OpenAI's prompt cache can cover the tools, the static rules and the history. Cost per turn fell 24%; first-word time did not improve.",
      },
      {
        ref: "ADR 0026",
        title: "gpt-4.1-mini stays the chat model for the demo",
        why: "It routed correctly and did not make an extra rules call on any of five questions, where gpt-6-luna did on every turn. I saw risk and no value in switching models before a demo.",
      },
      {
        ref: "ADR 0009",
        title: "One graph, isolated subgraphs",
        why: "Curated CLAT content, scraped news and uploads share one schema and index. Isolation is by entry point: student queries start at (User)-[:UPLOADED]->(Document), which no curated document has.",
      },
    ],
    metrics: [
      {
        heading: "Latency on the production server, before and after moving Neo4j onto the box",
        caption:
          "Same harness, same 18 questions, same settings. Only the location of the graph database changed.",
        headers: ["Turns that search (14 paired)", "Home + Aura", "Server + Aura Singapore", "Server + Neo4j on the box"],
        rows: [
          { cells: ["First word, median", "4.29 s", "5.31 s", "1.67 s"], best: true },
          { cells: ["First word, p90", "7.58 s", "8.59 s", "2.18 s"], best: true },
          { cells: ["Whole answer, median", "6.89 s", "9.51 s", "5.37 s"] },
          { cells: ["Neo4j round trip, median", "83 ms", "216 ms", "5 ms"] },
          { cells: ["Vector leg with whole blocks, median", "420 ms", "1,312 ms", "60 ms"] },
        ],
        caveat:
          "Neo4j's own work was 20 to 70 ms all along; the time was distance and about 300 KB of results crossing an ocean. What is left of the 5.4 s total is two model calls in general chat and the answer streaming at about 75 tokens a second.",
        source: "deployment_notes §7 · chat_agent_eval_notes §1.0c",
      },
      {
        heading: "Retrieval quality: does search find the right section?",
        caption: "145 answerable questions over 8 documents, gold pages labelled from the source.",
        headers: ["Ranking", "hit@1", "hit@5", "MRR", "nDCG@5"],
        rows: [
          { cells: ["Random order (chance)", "0.129", "0.501", "0.302", "0.277"] },
          { cells: ["Vector only", "0.731", "0.972", "0.835", "0.717"] },
          { cells: ["Keyword only", "0.752", "0.979", "0.844", "0.713"] },
          { cells: ["Hybrid with RRF, as shipped", "0.828", "0.986", "0.897", "0.751"], best: true },
        ],
        caveat:
          "Hybrid beats keyword alone significantly (sign test p = 0.012) but not vector alone (p = 0.14). Small documents make hit@5 easy, which is why the random baseline is shown. Labels by the builder, one grader.",
        source: "ADR 0027 · chat_agent_eval_report §3",
      },
      {
        heading: "The retrieval fixes, measured",
        headers: ["Version", "recall@5", "MRR", "Crashed", "Empty"],
        rows: [
          { cells: ["Production before", "91.6%", "0.837", "5", "3"] },
          { cells: ["+ sanitise the keyword query", "95.1%", "0.872", "0", "3"] },
          { cells: ["+ exact cosine over the student's blocks", "95.8%", "0.875", "0", "3"] },
          { cells: ["+ fuse in Python, no score cut-off", "98.6%", "0.899", "0", "0"], best: true },
        ],
        source: "ADR 0020",
      },
      {
        heading: "Answers and robustness",
        headers: ["Check", "Result"],
        rows: [
          { cells: ["Answers right, one document attached", "142 of 145"], best: true },
          { cells: ["Not-covered questions declined", "8 of 9"] },
          { cells: ["Typos in 30% of long words: hit@1 / hit@5", "0.793 / 0.979"] },
          { cells: ["Searching all 8 documents at once: hit@5", "0.966"] },
          { cells: ["General chat, 21 documents: right block first / top 5", "87.6% / 96.6%"] },
          { cells: ["General chat, 21 documents: answers right", "86 of 89"] },
          { cells: ["Memory in one 43-turn chat", "14 of 15 probes"] },
          { cells: ["Recall across 12 synthetic chats", "12 of 12"] },
        ],
        source: "chat_agent_eval_report · chat_general_eval_report · ADR 0030, 0031",
      },
    ],
    replays: [
      {
        src: "/videos/chat-replay.mp4",
        poster: "/videos/chat-replay-poster.jpg",
        width: 1600,
        height: 1000,
        title: "A question, a cited answer, the page",
        caption: "Replay of a real chat on voxam.in: question and answer word for word; textbook pages blurred apart from headings.",
      },
    ],
    shots: [
      {
        file: "/shots/chat/answer-with-sources.jpg",
        title: "A cited answer",
        caption: "Question: \"What is drift velocity, and how is it related to the current in a conductor?\"",
        notes: [
          { x: 90, y: 14.7, head: "Search runs before the model", text: "Hybrid search on this document (vector and keyword, merged with RRF): 2.31 s, 2 whole sections, about 15,000 characters. gpt-4.1-mini writes the answer from those sections only." },
          { x: 85, y: 36.9, head: "Equations as math", text: "The model writes LaTeX; the chat renders it with KaTeX." },
          { x: 44, y: 40.9, head: "Section 3.5, Drift of electrons", text: "Where the answer comes from. The PDF beside the chat turned to page 5 when the chip was clicked." },
          { x: 58.5, y: 81.8, head: "Page chip", text: "Built from the sources the search returned (p.5-8). Clicking it opens that page in the viewer." },
        ],
        source: "Captured on voxam.in (production), 5 Dec 2026, document: NCERT Physics chapter 3, Current Electricity. Timings and context sizes from the API log for this conversation.",
      },
      {
        file: "/shots/chat/comparison.jpg",
        title: "A comparison question",
        caption: "Question: \"Compare Kirchhoff's junction rule with the loop rule. What does each one conserve?\"",
        notes: [
          { x: 95, y: 23.5, head: "Routed to concept-aware search", text: "A comparison needs every section that teaches the concepts, not just the closest passage, so this turn used search_documents_concept instead of plain search." },
          { x: 88.5, y: 27.6, head: "2 sections, 0.57 s", text: "The concept search returned 2 whole sections, about 13,000 characters, from two different parts of the chapter." },
          { x: 26, y: 52, head: "Section 3.12, Kirchhoff's rules", text: "The first source, opened from its chip: page 17." },
          { x: 66, y: 81.8, head: "Two page ranges", text: "p.17-20 and p.24-26: both came back from one concept search, so the answer draws on both." },
        ],
        source: "Captured on voxam.in (production), 5 Dec 2026, document: NCERT Physics chapter 3, Current Electricity. Timings and context sizes from the API log for this conversation.",
      },
      {
        file: "/shots/chat/not-covered.jpg",
        title: "A question the document does not cover",
        caption: "Question: \"How does nuclear fission release energy in a reactor?\" asked in a chat scoped to the current-electricity chapter.",
        notes: [
          { x: 61, y: 29.7, head: "Outside the document", text: "Nuclear fission is not in this chapter." },
          { x: 62.5, y: 34.8, head: "Says so in the first sentence", text: "The search still ran (0.22 s) and returned 3 blocks from the chapter. The model judged that they do not answer the question and said so first, as the grounding rule in the prompt requires." },
          { x: 93, y: 82, head: "Marked as general knowledge", text: "No page chips, and the answer ends with the line the prompt requires for anything that does not come from the student's documents." },
        ],
        source: "Captured on voxam.in (production), 5 Dec 2026, document: NCERT Physics chapter 3, Current Electricity. Timings and context sizes from the API log for this conversation.",
      },
      {
        live: "chat-latency",
        title: "Latency before and after moving Neo4j",
        caption: "The server latency run from the deployment notes.",
        source: "docs/topics/deployment_notes.html, section 7, and python/scripts/neo4j_latency_bench.py.",
      },
    ],
    lessons: [
      {
        eyebrow: "NOV 2025",
        title: "The first retrieval searched every document",
        body: "The fixed pipeline had no user or document scoping. It was harmless with one developer and a data leak with two users, so I added scoping with auth in December.",
      },
      {
        eyebrow: "MAY 2026",
        title: "Fix the plumbing before swapping models",
        body: "A profiling pass found a Neo4j driver rebuilt on every request and a lookup repeated every turn. Caching them cut factoid time to first byte by 57% on the same model.",
      },
      {
        eyebrow: "NOV 2026",
        title: "Search silently returned nothing",
        body: "A question with 'ρ = m/(ne²τ)' was a Lucene syntax error; the exception was swallowed and the agent was told 'No relevant content found'. If either search leg was empty the whole query returned no rows. 10 of 154 turns got no passages back.",
      },
      {
        eyebrow: "NOV 2026",
        title: "A retired model, failing quietly",
        body: "The summary and title model had been retired by its provider, so summaries never ran and every title read 'New chat'. I redesigned the memory instead of patching it.",
      },
      {
        eyebrow: "DEC 2026",
        title: "The server was slower than the laptop",
        body: "On the New York server chat was about 2 s slower than at home because Neo4j was in Singapore: 216 ms per round trip, several per search. Moving Neo4j onto the box took first word from 5.31 s to 1.67 s.",
      },
    ],
    callout: {
      title: "measure, then decide",
      body: "Model choice, the retrieval mix and the memory design were each settled by a harness run, with the losing options written down.",
    },
    limits: [
      "In general chat a question the documents do not cover is often answered from outside knowledge without a warning (5 of 6 test cases).",
      "The model calls the recall tool for about half the questions that need it (3 of 6); a code-side 'recall first' step is proposed.",
      "Two copies of one chapter take most of the five search slots; uploads are not deduplicated.",
      "The eval corpus is small and labelled by its builder; one grader, one run per question.",
      "No stop button yet; a tab closed mid-answer probably loses that turn's save (read from code, untested).",
    ],
  },

  // ── 03 INGESTION ──────────────────────────────────────────────────────
  {
    id: "ingestion",
    num: "03",
    mark: "I/",
    group: "platform",
    eyebrow: "PIPELINE · DOCUMENTS",
    title: "Document Ingestion Pipeline",
    blurb:
      "PDF in, knowledge graph out: every page read by a vision model, then sections, figures, concepts and questions in Neo4j.",
    summary:
      "The browser uploads straight to object storage through a presigned URL. A Celery worker renders every page and sends it to a vision model (Qwen3-VL-30B), 16 pages at a time, which returns Markdown with headings, LaTeX and figure boxes. The worker rebuilds chapters and sections, crops figures, writes a short context line for each block, embeds it, extracts concepts, generates questions tagged to those concepts, and writes it all to Neo4j. Status lives in Postgres: READY or FAILED, and pages are charged only on success.",
    brief: {
      stats: [
        {
          value: "5 → 11-12 of 12",
          label: "headings recovered on a 26-page physics chapter, old text path against a vision model on every page",
          source: "ADR 0032",
        },
        {
          value: "60 s",
          label: "a 3-page PDF from upload queued to ready on the production server",
          source: "deployment_notes §8",
        },
        {
          value: "$0.0007",
          label: "vision OCR cost per page, about $0.15 for a 214-page book",
          source: "ADR 0032",
        },
      ],
      diagram: 0,
      shot: 0,
      proofNote: "the graph one uploaded chapter became",
      points: [
        {
          title: "Every page goes to a vision model",
          body: "The old text path recovered 5 of 12 headings and attached none of 55 figures on one chapter. Vision got 11 to 12 headings and 12 to 13 figures, so figures are still the weak part.",
        },
        {
          title: "The model was chosen by a bake-off",
          body: "One model dropped headings and figures, one invented an image URL, the fastest dropped a minus sign in an equation. Qwen3-VL-30B got it right at $0.007 for 13 pages.",
        },
        {
          title: "Reading the output found a real bug",
          body: "Shuffled answer options kept their old letters, so 1,070 of 1,121 stored questions disagreed with their own answer key. The exam eval caught it and it was fixed.",
        },
      ],
    },
    status: "live",
    statusNote:
      "Ran on the production server, now paused to save cost; a real PDF went from upload to READY in 60 seconds there.",
    tags: ["vision OCR", "Celery", "Neo4j"],
    stack: [
      "Presigned uploads",
      "Cloudflare R2",
      "Celery (ingestion queue)",
      "Qwen3-VL-30B on DeepInfra",
      "text-embedding-3-small",
      "gpt-4.1-mini",
      "Neo4j",
      "Postgres",
    ],
    stats: [
      {
        value: "5 → 11-12 of 12",
        label: "headings recovered on a 26-page physics chapter, legacy text path vs reading every page with vision",
        source: "ADR 0032",
      },
      {
        value: "0 → 12-13 of 55",
        label: "figures attached to the right section on the same chapter",
        source: "ADR 0032",
      },
      {
        value: "148 → 0",
        label: "running-header and page-number noise lines in the text",
        source: "ADR 0032",
      },
      {
        value: "60 s",
        label: "a 3-page PDF from queued to READY on the production server (OCR 22 s, embeddings and questions 16 s, Neo4j 4.5 s)",
        source: "deployment_notes §8",
      },
      {
        value: "$0.0007",
        label: "vision OCR cost per page (about $0.15 for a 214-page physics book)",
        source: "ADR 0032",
      },
      {
        value: "1,070 / 1,121",
        label: "stored MCQs whose printed letters disagreed with the key after shuffling; found by the exam eval and fixed",
        source: "voice_exam_agent_eval_report §5",
      },
    ],
    facts: [
      { label: "graph", value: "document → chapter → section → block → concept → question" },
      { label: "queue", value: "Celery ingestion, one at a time" },
      { label: "fallback", value: "PyMuPDF text path" },
    ],
    flow: {
      lanes: [
        {
          label: "upload",
          nodes: [
            { label: "Browser" },
            { label: "Presigned URL" },
            { label: "R2", sub: "direct upload" },
            { label: "/ingest", sub: "checks, PENDING row" },
            { label: "Celery worker", sub: "ingestion queue", accent: true },
          ],
        },
        {
          label: "worker",
          nodes: [
            { label: "Render pages" },
            { label: "Vision OCR", sub: "Qwen3-VL-30B · 16 pages in parallel", accent: true },
            { label: "Structure", sub: "chapters · sections from headings" },
            { label: "Figures", sub: "cropped from returned boxes" },
            { label: "Context line", sub: "then embeddings" },
            { label: "Concepts" },
            { label: "Questions", sub: "tagged to concepts, options shuffled" },
          ],
        },
        {
          label: "write and report",
          nodes: [
            { label: "Neo4j", sub: "owned by the student via UPLOADED", accent: true },
            { label: "Postgres", sub: "READY or FAILED · pages charged on success" },
          ],
        },
      ],
      caption: "// ingestion · one path for every page, OCR provider is one setting",
    },
    how: [
      {
        eyebrow: "READ EVERY PAGE",
        title: "One path, no per-page rules",
        body: "Every page goes to a vision model. The alternative, a router that sends prose pages to the text layer and maths pages to vision, turns into dozens of rules ('if it has an equation, if it is a scan, if it is two columns') that each need a test. One path is simpler to run, test and explain.",
      },
      {
        eyebrow: "STRUCTURE",
        title: "Headings come from the page",
        body: "The model returns Markdown with heading levels, LaTeX inside $...$ and figure boxes, so the hierarchy comes from the document instead of an LLM guessing it from flat text. 'Example' and 'Solution' headings fold into their section.",
      },
      {
        eyebrow: "CONTEXT",
        title: "Contextual retrieval",
        body: "Each block gets a short model-written line saying where it sits in the document before it is embedded, which helps chunks that make no sense on their own.",
      },
      {
        eyebrow: "QUESTIONS",
        title: "Questions tagged to concepts",
        body: "Each block produces questions across Bloom levels, tagged with the concepts they test, with options shuffled to remove the bias towards 'A'. The tags feed the student's mastery graph after each exam.",
      },
      {
        eyebrow: "SWAPPABLE",
        title: "The OCR provider is one setting",
        body: "The vision path returns pages in the same shape as Mistral OCR, so everything after OCR is unchanged. Mistral stays the default in code; OCR_PROVIDER=vlm selects the vision model.",
      },
      {
        eyebrow: "HONEST STATUS",
        title: "Fails loudly, charges on success",
        body: "The document ends READY or FAILED in Postgres, and pages are deducted only when it succeeds. Measuring turned up a silent failure (empty context lines when OpenAI returned an error); it now logs the status.",
      },
    ],
    decisions: [
      {
        ref: "ADR 0032",
        title: "Read every page with vision; keep the rule-based hybrid as an untested experiment",
        why: "On a 26-page physics chapter the legacy path recovered 5 of 12 headings, flattened 17 exponents, kept 148 noise lines and attached 0 of 55 figures. Vision got 11 to 12 headings, about 690 LaTeX expressions, 0 noise lines. I did not build the hybrid, so 'full OCR is better' is still untested.",
      },
      {
        ref: "ADR 0019",
        title: "Qwen3-VL-30B for OCR after a bake-off",
        why: "The Mistral key had no quota. olmOCR dropped headings and figures, DeepSeek-OCR invented an image URL, gemma was fastest but dropped a minus sign in an equation. Qwen3-VL-30B got the equation right at $0.007 for 13 pages; the 235B model was no better and slower.",
      },
      {
        ref: "ADR 0009",
        title: "Uploads share one schema with curated content",
        why: "One retrieval and mastery stack serves both. Upload concepts are extracted by a model, but prerequisite links are never auto-generated for uploads, because extraction over arbitrary documents hallucinates them.",
      },
      {
        ref: "ADR 0017",
        title: "Archive, don't delete",
        why: "The legacy pipelines moved to an archive folder with a record of why, so the comparison stays reproducible. A test checks nothing live imports from it.",
      },
    ],
    metrics: [
      {
        heading: "Legacy text path vs reading every page with vision",
        caption: "Chapter 3 of NCERT Class XII Physics (26 pages), scored against the PDF's own text layer. Vision was run twice; ranges cover both runs.",
        headers: ["Measure", "Legacy (PyMuPDF + model-guessed hierarchy)", "Vision on every page"],
        rows: [
          { cells: ["Headings recovered", "5 of 12", "11 to 12 of 12"], best: true },
          { cells: ["Blocks with a tight page range", "6 of 11", "10 to 15 of 14 to 15"] },
          { cells: ["LaTeX expressions", "none", "about 690"] },
          { cells: ["Flattened exponents (10-8)", "17", "7"] },
          { cells: ["Header and page-number noise lines", "148", "0"] },
          { cells: ["Figures attached", "0 of 55", "12 to 13 of 55"] },
          { cells: ["Word recall", "95%", "97%"] },
          { cells: ["OCR time for 26 pages", "a few seconds", "about 60 to 75 s"] },
        ],
        caveat:
          "Output varies run to run (15 blocks on one run, 14 on the other). Whether each formula is exactly right still needs a sample checked against page images.",
        source: "ADR 0032",
      },
      {
        heading: "OCR model bake-off",
        caption: "chapter1.pdf (13 pages, biology) and a 26-page physics chapter with 55 images.",
        headers: ["Option", "What happened", "Verdict"],
        rows: [
          { cells: ["Mistral OCR", "no quota on the key", "blocked"] },
          { cells: ["olmOCR-2", "3 heading lines vs about 21; drops figures", "rejected"] },
          { cells: ["DeepSeek-OCR", "invented an image URL; timeouts", "rejected"] },
          { cells: ["gemma-4-31B", "fastest, but dropped a minus sign in eq. 3.17", "rejected"] },
          { cells: ["Qwen3-VL-235B", "about 67 s per page, same quality", "rejected"] },
          { cells: ["Qwen3-VL-30B", "eq. 3.17 correct; $0.007 / 13 pages", "chosen"], best: true },
        ],
        source: "ADR 0019",
      },
      {
        heading: "A real PDF on the production server",
        headers: ["Stage (3 pages)", "Time"],
        rows: [
          { cells: ["Download from R2, status PROCESSING", "about 5 s"] },
          { cells: ["Vision OCR, 3 pages in parallel, 4 figures cropped", "22 s"] },
          { cells: ["Embeddings, 22 concepts, 36 questions", "16 s"] },
          { cells: ["Written to Neo4j", "4.5 s"] },
          { cells: ["Queued to READY", "60 s"], best: true },
        ],
        caveat:
          "Checked on all three stores afterwards, then cleaned up: the graph went back to exactly 7,252 nodes.",
        source: "deployment_notes §8",
      },
    ],
    shots: [
      {
        live: "ingestion-ocr",
        title: "A physics page, and what the model returned for it",
        caption: "NCERT Class XII Physics, chapter 3, page 5. The vision model (Qwen3-VL-30B) reads the rendered page and returns markdown; this is the text as stored.",
        source: "ContentBlock.text_content in production Neo4j (document ncert_xii_physics_current_electricity, ingested 2 December 2026), first part of the block. Page image captured from the chat's PDF viewer on voxam.in.",
      },
      {
        live: "ingestion-graph",
        title: "The resulting graph",
        caption: "Document, chapter, sections, blocks, concepts and questions in Neo4j.",
        source: "queried from the production Neo4j, 5 December 2026.",
      },
    ],
    lessons: [
      {
        eyebrow: "DEC 2025 → MAY 2026",
        title: "A bake-off before committing",
        body: "The pipeline went through Unstructured, alternative pipelines on two vision models, a local document model and several OCR services, scored on structure, maths, figures and cost.",
      },
      {
        eyebrow: "FEB 2026",
        title: "Inspect the output, not the logs",
        body: "Reading the generated questions showed answer options skewed toward one letter, questions linked to too many concepts and empty model answers on long-form questions. I fixed all three in one pass.",
      },
      {
        eyebrow: "NOV 2026",
        title: "A key with zero quota looked fine",
        body: "The Mistral key passed an auth check because listing models is not metered, while every real call returned 429. The rate-limit header said 0 per minute. The vision path was built in the same sprint.",
      },
      {
        eyebrow: "DEC 2026",
        title: "Shuffled options kept their old letters",
        body: "Ingestion shuffled 'A. ...' options to fix letter bias but left the printed labels, so 1,070 of 1,121 questions showed 'C. V = R/I' next to 'Correct answer: C'. The screen relabelled by position; the examiner and grader did not. I fixed it by relabelling wherever a model reads options.",
      },
    ],
    limits: [
      "One 4,139-line module; splitting it is planned.",
      "No extraction-quality eval beyond the chapter above; Qwen drops printed equation numbers, which caused one wrong chat answer.",
      "Re-ingesting a document leaves stale concepts, because concepts are keyed by a model-chosen name.",
      "Figures are cropped from model-supplied boxes, so some crops are clipped or include text.",
    ],
  },
];
