import type { Project } from "../types";

export const METHOD: Project[] = [
  // ── 10 PROCTOR FINE-TUNE ──────────────────────────────────────────────
  {
    id: "finetune",
    num: "12",
    mark: "F/",
    group: "method",
    eyebrow: "MODELS · FINE-TUNING",
    title: "Proctor Fine-Tune (LoRA)",
    blurb:
      "I fine-tuned a 14B open-weight model to behave like my exam proctor, tool calls included.",
    summary:
      "I wanted an open-weight backup for the hosted examiner model. I generated synthetic multi-turn tool-calling data covering eight proctor behaviours, trained a LoRA adapter on a bf16 Qwen2.5-14B-Instruct base on a rented A100, served it with vLLM, and scored it with a behavioural eval against the hosted baseline.",
    status: "experiment",
    statusNote:
      "I record this as an experiment, not an adoption. I will add results here after a re-run.",
    tags: ["LoRA", "vLLM", "tool calling"],
    stack: [
      "Qwen2.5-14B-Instruct",
      "LoRA (PEFT)",
      "TRL · SFT",
      "vLLM",
      "A100 80GB (RunPod)",
      "Synthetic data",
    ],
    facts: [
      { label: "data", value: "synthetic, 8 behaviours per question" },
      { label: "method", value: "bf16 LoRA, not QLoRA" },
      { label: "serving", value: "vLLM + Hermes tool parser" },
    ],
    flow: {
      lanes: [
        {
          nodes: [
            { label: "Seed questions", sub: "CLAT and science" },
            { label: "Generator", sub: "combinatorial · no API calls" },
            { label: "Train / eval split", sub: "stratified" },
            { label: "LoRA SFT", sub: "one A100", accent: true },
            { label: "Adapter" },
            { label: "vLLM", sub: "OpenAI-compatible API" },
            { label: "Behavioural eval", sub: "vs the hosted baseline", accent: true },
          ],
        },
      ],
      caption: "// finetuning · generate → train → serve → evaluate",
    },
    how: [
      {
        eyebrow: "DATA",
        title: "I cover eight behaviours per question",
        body: "A bare option, an option with reasoning, 'I don't know', a skip request, a hint request, frustration, a blocked advance to recover from, and a probe cap reached. I give each question three phrasings of each.",
      },
      {
        eyebrow: "TOOLS",
        title: "Tool calling is the point for me",
        body: "I need the model to call advance_to_next_question only after probing, and to read the runner's error message and probe instead of retrying in a loop.",
      },
      {
        eyebrow: "WHY LORA",
        title: "I chose bf16 LoRA, not QLoRA or full SFT",
        body: "Full fine-tuning does not fit one GPU, and 4-bit QLoRA degrades the base the behaviour sits on. bf16 LoRA fits an 80GB card, trains under 1% of the parameters, and merges with no inference overhead.",
      },
      {
        eyebrow: "SERVING",
        title: "Served like production",
        body: "I serve it with vLLM, which exposes an OpenAI-compatible endpoint with a tool-call parser for the model's format, so my agent code does not change.",
      },
      {
        eyebrow: "EVAL",
        title: "I judge behaviour, not loss curves",
        body: "I measure eight behavioural metrics on held-out data, including false-advance rate, correct advance, error recovery, hint refusal, skip compliance and a voice-length limit, and compare with the hosted model.",
      },
    ],
    lessons: [
      {
        eyebrow: "AUG 2026",
        title: "I picked the model the tooling supports",
        body: "I started the plan on a multimodal 12B and switched to Qwen2.5-14B-Instruct for native tool calling, a clean text tokenizer and a vLLM parser for its format.",
      },
      {
        eyebrow: "AUG 2026",
        title: "The version matrix was my real work",
        body: "Serving failed on driver, torch and triton mismatches. I logged the one combination that worked and every failure on the way, so my next run is not a rediscovery.",
      },
      {
        eyebrow: "AUG 2026",
        title: "I label it an experiment",
        body: "My decision record marks it as an experiment, so nobody mistakes a trained adapter for a production model.",
      },
    ],
    commands: {
      heading: "Entry points",
      lines: [
        { type: "cmd", text: "python finetuning/generate_proctor_training_data.py" },
        { type: "cmd", text: "python finetuning/proctor_lora_training.py" },
        { type: "cmd", text: "python evaluate_proctor.py --base-url http://localhost:8000/v1" },
      ],
    },
  },

  // ── 11 TEST & EVAL HARNESSES ──────────────────────────────────────────
  {
    id: "evals",
    num: "13",
    mark: "T/",
    group: "method",
    eyebrow: "ENGINEERING · TESTING",
    title: "Agent Test & Eval Harnesses",
    blurb:
      "How I test my agents: a text-only harness, named behaviour checks, transcript replays and static guards.",
    summary:
      "Voice agents are slow to test by calling them. My harness drives the real LangGraph agent with scripted student turns and no STT, TTS or LiveKit, so I can test behaviour in seconds. On top of it I added named behaviour checks per scenario, replays of real beta transcripts, model-comparison runs, and offline unit tiers with static guards.",
    status: "internal",
    statusNote:
      "My developer tooling. It runs offline except the suites that call a live model.",
    tags: ["pytest", "evals", "replay"],
    stack: [
      "pytest",
      "vitest",
      "LangGraph",
      "Scripted sessions",
      "Transcript replay",
      "LLM judges",
    ],
    facts: [
      { label: "harness", value: "text-only, no audio stack" },
      { label: "checks", value: "asked_why · answer_leaked · bloom_respected" },
      { label: "guards", value: "static tests for past breakages" },
    ],
    flow: {
      lanes: [
        {
          label: "scripted",
          nodes: [
            { label: "Scripted student turns" },
            { label: "Real LangGraph agent", sub: "no STT · TTS · LiveKit", accent: true },
            { label: "Named checks" },
            { label: "Saved report" },
          ],
        },
        {
          label: "regression",
          nodes: [
            { label: "Real beta transcripts" },
            { label: "Replay" },
            { label: "Same checks", sub: "before and after a change", accent: true },
          ],
        },
      ],
      caption: "// harness · behaviour is testable in seconds",
    },
    how: [
      {
        eyebrow: "TEXT HARNESS",
        title: "No audio needed",
        body: "My scripted student turns drive the real agent graph, so I can run a full 10-question session without a live call, on a laptop, with per-turn latency recorded.",
      },
      {
        eyebrow: "CHECKS",
        title: "Named behaviour checks",
        body: "In each scenario I assert specific behaviours: asked why, no answer leaked, Bloom cap respected, advanced, legal probe, transition announced, option detected.",
      },
      {
        eyebrow: "REPLAY",
        title: "I replay what really happened",
        body: "I replay real beta transcripts against new prompts and code, so I check a fix against the cases that actually failed.",
      },
      {
        eyebrow: "COMPARE",
        title: "Model and retrieval comparisons",
        body: "LLM-judged comparisons for the examiner, routing and time-to-first-token probes for chat, and a retrieval A/B. My decisions cite the run.",
      },
      {
        eyebrow: "TIERS",
        title: "I keep offline tiers and static guards",
        body: "My unit tests run offline and integration tests sit behind a flag. I added static guards for breakages that shipped once, so they cannot ship twice.",
      },
    ],
    lessons: [
      {
        eyebrow: "APR 2026",
        title: "A harness that gates nothing is just a report",
        body: "One of my harnesses flagged a regression and I had nothing wired to stop on it.",
      },
      {
        eyebrow: "OCT 2026",
        title: "My evidence has to live in the repo",
        body: "I had gitignored most eval code and reports, so the evidence behind my decisions was missing. I track them now.",
      },
      {
        eyebrow: "ALWAYS",
        title: "I give every decision a record",
        body: "What I tried, what I measured, what I picked and what it cost, with links to the code or run behind it.",
      },
    ],
  },
];
