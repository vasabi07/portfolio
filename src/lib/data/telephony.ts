import type { Project } from "../types";

export const TELEPHONY: Project[] = [
  // ── 08 INBOUND PHONE AGENT ────────────────────────────────────────────
  {
    id: "phone",
    num: "10",
    mark: "P/",
    group: "telephony",
    eyebrow: "VOICE · TELEPHONY",
    title: "Inbound Phone Agent",
    blurb:
      "A phone line that answers product questions and books consultations over Twilio.",
    summary:
      "A Twilio number hits a signed TwiML webhook, then streams audio over a JWT-secured WebSocket. I stream model tokens into TTS sentence by sentence, bridge tool gaps with short phrases, check availability and book on Cal.com, and confirm by SMS. I built it as a side project to push the tightest latency budget in the stack.",
    status: "experiment",
    statusNote:
      "A working experiment of mine, not running today: I paused it in May 2026 when the cloud trial ended. The webhook still points at an old tunnel, so there is no number to call.",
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
        title: "I speak before the model finishes",
        body: "I stream tokens into TTS sentence by sentence, and comma by comma on long answers, so the first audio starts before the reply is written.",
      },
      {
        eyebrow: "BRIDGING",
        title: "I leave no dead air on tool calls",
        body: "I play a short bridging phrase while availability is fetched, so the caller never sits in silence.",
      },
      {
        eyebrow: "BOOKING",
        title: "A real booking, confirmed",
        body: "I check availability and book on Cal.com, spell the caller's name back to check it, send an SMS confirmation, and hang up from code.",
      },
      {
        eyebrow: "INTERRUPTIONS",
        title: "I tell them apart by prosody",
        body: "I use prosody to tell short backchannels ('mm-hm') from real interruptions, so the agent does not stop talking for every sound.",
      },
      {
        eyebrow: "SECURITY",
        title: "I verify both ends",
        body: "I validate Twilio request signatures on the webhook, and the media WebSocket URL carries a JWT.",
      },
      {
        eyebrow: "PROMPT LAYOUT",
        title: "I use prompt layout as a cost lever",
        body: "I put static instructions first and dynamic values (date, caller) last, so most input tokens are cache hits. I later applied the same change to the exam agent.",
      },
    ],
    lessons: [
      {
        eyebrow: "MAY 2026",
        title: "Fast and wrong is worse than slow",
        body: "My 14-check comparison harness (availability, slot, name spell-back, booking) rejected faster models that failed bookings or invented product facts.",
      },
      {
        eyebrow: "APR 2026",
        title: "I treat perceived latency as a design problem",
        body: "Bridging phrases, comma chunking and leading with the answer cut dead air without my needing a faster model.",
      },
      {
        eyebrow: "MAY 2026",
        title: "Where my server is matters",
        body: "My calls from a VM in India to a US-hosted model were slow, so I deferred the model decision until a re-test from a US-region server.",
      },
    ],
  },

  // ── 09 OUTBOUND COLD-CALL AGENT ───────────────────────────────────────
  {
    id: "outbound",
    num: "11",
    mark: "O/",
    group: "telephony",
    eyebrow: "VOICE · TELEPHONY",
    title: "Outbound Cold-Call Agent",
    blurb:
      "A campaign dialer with a scripted call agent and a pre-warmed handoff to a human.",
    summary:
      "My campaign runner dials a lead list one by one. The agent follows a scripted flow (confirm identity, intro variants, qualify, handle objections, book a demo, log callbacks). Answering-machine detection filters voicemail, and when interest shows up I dial a human into a conference, muted, so the handoff has no wait. Outcomes go to Google Sheets and an optional webhook.",
    status: "experiment",
    statusNote:
      "An experiment I built to show the handoff pattern. I have not run it as a real campaign, it is not running today, and I have no recorded call yet.",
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
        title: "I wrote a small async dialer",
        body: "I dial sequentially with a configurable delay, pause and cancel, and expose progress and outcomes through the API. Plain asyncio, no Celery or Redis.",
      },
      {
        eyebrow: "SCRIPT",
        title: "Scripted, not robotic",
        body: "I confirm identity first, then six intro variants, objection handling and callback logging, all loaded from a script file the agent follows.",
      },
      {
        eyebrow: "VOICEMAIL",
        title: "Answering-machine detection",
        body: "I send Twilio's answering-machine detection to a callback, so the dialer can tell a person from a voicemail.",
      },
      {
        eyebrow: "HANDOFF",
        title: "Zero-wait handoff to a human",
        body: "On interest signals I dial the human into a conference, muted. On confirmation the agent speaks a transition line, the lead moves into the conference and the human unmutes.",
      },
      {
        eyebrow: "BOOKING",
        title: "Demo booking",
        body: "Cal.com availability and booking with an SMS confirmation.",
      },
      {
        eyebrow: "LOGGING",
        title: "I record every call",
        body: "I write a Google Sheets row per call and can send a post-call webhook with structured JSON.",
      },
    ],
    lessons: [
      {
        eyebrow: "REUSE",
        title: "I built on my inbound agent's patterns",
        body: "I carried over token-level streaming, sentence-by-sentence TTS, bridging phrases, prosody-based interruption handling and per-turn pipeline metrics from the inbound agent.",
      },
      {
        eyebrow: "NEXT",
        title: "I still need to prove it with a recorded call",
        body: "My remaining step is one recorded test call end to end, ideally with the handoff, before I claim more here.",
      },
    ],
  },
];
