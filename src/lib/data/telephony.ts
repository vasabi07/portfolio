import type { Project } from "../types";

export const TELEPHONY: Project[] = [
  // ── 08 INBOUND PHONE AGENT ────────────────────────────────────────────
  {
    id: "phone",
    num: "09",
    mark: "P/",
    group: "telephony",
    eyebrow: "VOICE · TELEPHONY",
    title: "Inbound Phone Agent",
    blurb:
      "A phone line that answers product questions and books consultations over Twilio.",
    summary:
      "A Twilio number hits a signed TwiML webhook, then streams audio over a JWT-secured WebSocket. The agent streams model tokens into TTS sentence by sentence, bridges tool gaps with short phrases, checks availability and books on Cal.com, and confirms by SMS. It was built as a side project to push the tightest latency budget in the stack.",
    status: "paused",
    statusNote:
      "Paused in May 2026 when the cloud trial ended. The webhook still points at an old tunnel and needs a fresh deployment.",
    tags: ["Twilio", "streaming", "tool-calling"],
    stack: [
      "Twilio Media Streams",
      "WebSocket + JWT",
      "LangGraph",
      "Streaming STT",
      "Streaming TTS",
      "Cal.com API",
      "SMS",
    ],
    facts: [
      { label: "auth", value: "signed webhook · JWT media stream" },
      { label: "tools", value: "availability · booking · hang-up" },
      { label: "confirmation", value: "SMS" },
    ],
    flow: {
      lanes: [
        {
          label: "audio path",
          nodes: [
            { label: "Caller", sub: "PSTN" },
            { label: "Twilio", sub: "TwiML webhook · signature check" },
            { label: "Media WebSocket", sub: "JWT" },
            { label: "Streaming STT" },
            { label: "Agent", sub: "LangGraph · tool calling", accent: true },
            { label: "TTS", sub: "sentence and comma chunks" },
            { label: "Caller", sub: "hears" },
          ],
        },
        {
          label: "tools",
          nodes: [
            { label: "Bridging phrase", sub: "plays while a tool runs" },
            { label: "Cal.com", sub: "availability" },
            { label: "Booking", sub: "name spelled back" },
            { label: "SMS", sub: "confirmation" },
            { label: "Hang up", sub: "programmatic" },
          ],
        },
      ],
      caption: "// phone-agent · TTS starts before the reply is finished",
    },
    how: [
      {
        eyebrow: "STREAMING",
        title: "Speak before the model finishes",
        body: "Tokens stream into TTS sentence by sentence, and comma by comma on long answers, so the first audio starts before the reply is written.",
      },
      {
        eyebrow: "BRIDGING",
        title: "No dead air on tool calls",
        body: "A short bridging phrase plays while availability is fetched, so the caller never sits in silence.",
      },
      {
        eyebrow: "BOOKING",
        title: "A real booking, confirmed",
        body: "Cal.com availability and booking, the caller's name spelled back to check it, an SMS confirmation, and a programmatic hang-up.",
      },
      {
        eyebrow: "INTERRUPTIONS",
        title: "Told apart by prosody",
        body: "Short backchannels ('mm-hm') are distinguished from real interruptions using prosody, so the agent does not stop talking for every sound.",
      },
      {
        eyebrow: "SECURITY",
        title: "Verified at both ends",
        body: "Twilio request signatures are validated on the webhook and the media WebSocket URL carries a JWT.",
      },
      {
        eyebrow: "PROMPT LAYOUT",
        title: "Layout as a cost lever",
        body: "Static instructions come first and dynamic values (date, caller) go last, so most input tokens are cache hits. The same change was later applied to the exam agent.",
      },
    ],
    lessons: [
      {
        eyebrow: "MAY 2026",
        title: "Fast and wrong is worse than slow",
        body: "A 14-check comparison harness (availability, slot, name spell-back, booking) rejected faster models that failed bookings or invented product facts.",
      },
      {
        eyebrow: "APR 2026",
        title: "Perceived latency is a design problem",
        body: "Bridging phrases, comma chunking and leading with the answer cut dead air without needing a faster model.",
      },
      {
        eyebrow: "MAY 2026",
        title: "Where the server is matters",
        body: "Calls from a VM in India to a US-hosted model were slow, so the model decision was deferred until a re-test from a US-region server.",
      },
    ],
    demo: {
      note: "Demo recording pending: needs a fresh deployment, then one booked call.",
    },
  },

  // ── 09 OUTBOUND COLD-CALL AGENT ───────────────────────────────────────
  {
    id: "outbound",
    num: "10",
    mark: "O/",
    group: "telephony",
    eyebrow: "VOICE · TELEPHONY",
    title: "Outbound Cold-Call Agent",
    blurb:
      "A campaign dialer with a scripted call agent and a pre-warmed handoff to a human.",
    summary:
      "A campaign runner dials a lead list one by one. An agent follows a scripted flow (confirm identity, intro variants, qualify, handle objections, book a demo, log callbacks). Answering-machine detection filters voicemail, and when interest shows up a human is dialled into a conference, muted, so the handoff has no wait. Outcomes go to Google Sheets and an optional webhook.",
    status: "prototype",
    statusNote:
      "A prototype built to show the handoff pattern. Not run as a real campaign.",
    tags: ["Twilio", "conference handoff", "campaigns"],
    stack: [
      "Twilio Media Streams",
      "Answering-machine detection",
      "Conference calls",
      "LangGraph",
      "FastAPI",
      "Cal.com API",
      "Google Sheets",
    ],
    facts: [
      { label: "campaign", value: "async sequential dialer" },
      { label: "handoff", value: "pre-warmed conference" },
      { label: "logging", value: "Sheets row + webhook" },
    ],
    flow: {
      lanes: [
        {
          label: "campaign",
          nodes: [
            { label: "Lead list" },
            { label: "Campaign runner", sub: "asyncio · delay · pause · cancel" },
            { label: "Twilio outbound call" },
            { label: "Answering machine?", sub: "detection callback" },
            { label: "Media WebSocket" },
            { label: "Call agent", sub: "script + tools", accent: true },
          ],
        },
        {
          label: "handoff to a human",
          nodes: [
            { label: "Interest signal" },
            { label: "Pre-warm", sub: "dial the human, muted", accent: true },
            { label: "Confirmed" },
            { label: "Transition line" },
            { label: "Move lead in", sub: "unmute the human" },
          ],
        },
      ],
      caption: "// outbound · the human is already waiting when the lead arrives",
    },
    how: [
      {
        eyebrow: "CAMPAIGN",
        title: "A small async dialer",
        body: "Sequential dialling with a configurable delay, pause and cancel, and progress and outcomes through the API. Plain asyncio, no Celery or Redis.",
      },
      {
        eyebrow: "SCRIPT",
        title: "Scripted, not robotic",
        body: "Identity confirmation first, six intro variants, objection handling and callback logging, all loaded from a script file the agent follows.",
      },
      {
        eyebrow: "VOICEMAIL",
        title: "Answering-machine detection",
        body: "Twilio's answering-machine detection reports to a callback, so the dialer can tell a person from a voicemail.",
      },
      {
        eyebrow: "HANDOFF",
        title: "Zero-wait handoff to a human",
        body: "On interest signals the human is dialled into a conference, muted. On confirmation the agent speaks a transition line, the lead moves into the conference and the human unmutes.",
      },
      {
        eyebrow: "BOOKING",
        title: "Demo booking",
        body: "Cal.com availability and booking with an SMS confirmation.",
      },
      {
        eyebrow: "LOGGING",
        title: "Every call is recorded",
        body: "A Google Sheets row per call and an optional post-call webhook with structured JSON.",
      },
    ],
    lessons: [
      {
        eyebrow: "REUSE",
        title: "Built on the inbound agent's patterns",
        body: "Token-level streaming, sentence-by-sentence TTS, bridging phrases, prosody-based interruption handling and per-turn pipeline metrics carried over from the inbound agent.",
      },
      {
        eyebrow: "NEXT",
        title: "Prove it with a recorded call",
        body: "The remaining step is one recorded test call end to end, ideally with the handoff, before this page claims more.",
      },
    ],
    demo: {
      note: "Demo recording pending: a test call with a human handoff.",
    },
  },
];
