import type { Project } from "../types";

export const METHOD: Project[] = [
  // ── 10 PROCTOR FINE-TUNE ──────────────────────────────────────────────
  {
    id: "finetune",
    num: "11",
    mark: "F/",
    group: "method",
    eyebrow: "MODELS · FINE-TUNING",
    title: "Proctor Fine-Tune (LoRA)",
    blurb:
      "A 14B open-weight model fine-tuned to behave like the exam proctor, tool calls included.",
    summary:
      "The goal was an open-weight backup for the hosted examiner model. Synthetic multi-turn tool-calling data covers eight proctor behaviours. A LoRA adapter is trained on a bf16 Qwen2.5-14B-Instruct base on a rented A100, served with vLLM, and scored with a behavioural eval against the hosted baseline.",
    status: "experiment",
    statusNote:
      "Recorded as an experiment, not an adoption. Results are added to this page after a re-run.",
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
        title: "Eight behaviours per question",
        body: "A bare option, an option with reasoning, 'I don't know', a skip request, a hint request, frustration, a blocked advance to recover from, and a probe cap reached. Each question gets three phrasings of each.",
      },
      {
        eyebrow: "TOOLS",
        title: "Tool calling is the point",
        body: "The model must call advance_to_next_question only after probing, and must read the runner's error message and probe instead of retrying in a loop.",
      },
      {
        eyebrow: "WHY LORA",
        title: "bf16 LoRA, not QLoRA or full SFT",
        body: "Full fine-tuning does not fit one GPU. 4-bit QLoRA degrades the base the behaviour sits on. bf16 LoRA fits an 80GB card, trains under 1% of the parameters, and merges with no inference overhead.",
      },
      {
        eyebrow: "SERVING",
        title: "Served like production",
        body: "vLLM exposes an OpenAI-compatible endpoint with a tool-call parser for the model's format, so the agent code does not change.",
      },
      {
        eyebrow: "EVAL",
        title: "Behaviour, not loss curves",
        body: "Eight behavioural metrics on held-out data, including false-advance rate, correct advance, error recovery, hint refusal, skip compliance and a voice-length limit, compared with the hosted model.",
      },
    ],
    lessons: [
      {
        eyebrow: "AUG 2026",
        title: "Pick the model the tooling supports",
        body: "The plan started on a multimodal 12B. It switched to Qwen2.5-14B-Instruct for native tool calling, a clean text tokenizer and a vLLM parser for its format.",
      },
      {
        eyebrow: "AUG 2026",
        title: "The version matrix was the real work",
        body: "Serving failed on driver, torch and triton mismatches. The log keeps the one combination that worked and every failure on the way, so the next run is not a rediscovery.",
      },
      {
        eyebrow: "AUG 2026",
        title: "Label it an experiment",
        body: "The decision record marks it as an experiment so nobody mistakes a trained adapter for a production model.",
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
    demo: {
      note: "Write-up pending: results from a re-run, with the base model next to the adapter.",
    },
  },

  // ── 11 TEST & EVAL HARNESSES ──────────────────────────────────────────
  {
    id: "evals",
    num: "12",
    mark: "T/",
    group: "method",
    eyebrow: "ENGINEERING · TESTING",
    title: "Agent Test & Eval Harnesses",
    blurb:
      "How the agents are tested: a text-only harness, named behaviour checks, transcript replays and static guards.",
    summary:
      "Voice agents are slow to test by calling them. The harness drives the real LangGraph agent with scripted student turns and no STT, TTS or LiveKit, so behaviour is testable in seconds. On top of it sit named behaviour checks per scenario, replays of real beta transcripts, model-comparison runs, and offline unit tiers with static guards.",
    status: "internal",
    statusNote:
      "Developer tooling. Runs offline except the suites that call a live model.",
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
        body: "Scripted student turns drive the real agent graph, so a full 10-question session runs without a live call, on a laptop, with per-turn latency recorded.",
      },
      {
        eyebrow: "CHECKS",
        title: "Named behaviour checks",
        body: "Each scenario asserts specific behaviours: asked why, no answer leaked, Bloom cap respected, advanced, legal probe, transition announced, option detected.",
      },
      {
        eyebrow: "REPLAY",
        title: "Replay what really happened",
        body: "Real beta transcripts are replayed against new prompts and code, so a fix is checked against the cases that actually failed.",
      },
      {
        eyebrow: "COMPARE",
        title: "Model and retrieval comparisons",
        body: "LLM-judged comparisons for the examiner, routing and time-to-first-token probes for chat, and a retrieval A/B. Decisions cite the run.",
      },
      {
        eyebrow: "TIERS",
        title: "Offline tiers and static guards",
        body: "Unit tests run offline. Integration tests sit behind a flag. Static guards cover breakages that shipped once, so they cannot ship twice.",
      },
    ],
    lessons: [
      {
        eyebrow: "APR 2026",
        title: "A harness that gates nothing is just a report",
        body: "One harness flagged a regression and nothing was wired to stop on it.",
      },
      {
        eyebrow: "OCT 2026",
        title: "Evidence has to live in the repo",
        body: "Most eval code and reports were gitignored, so the evidence behind decisions was missing. They are tracked now.",
      },
      {
        eyebrow: "ALWAYS",
        title: "Every decision has a record",
        body: "Options tried, what was measured, what was picked and what it cost, with links to the code or run behind it.",
      },
    ],
    demo: {
      note: "Screen recording pending: one scripted session end to end with its report.",
    },
  },
];
