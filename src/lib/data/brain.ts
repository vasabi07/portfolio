import type { Project } from "../types";

// Not built enough for a full page. The wording follows the "Being built"
// section of voxam.in; nothing more is claimed.
export const BRAIN: Project[] = [
  {
    id: "brain",
    num: "00",
    mark: "B/",
    group: "platform",
    eyebrow: "MEMORY · ACROSS SESSIONS",
    title: "The Brain (student memory)",
    blurb: "Cross-session memory: the examiner that remembers you.",
    summary:
      "Every answer a student gives updates a private map of what they know. Today it already steers which questions they get. Next, it will plan their revision for them.",
    status: "in progress",
    statusNote: "Being built.",
    tags: ["mastery graph", "Neo4j"],
    stack: [],
    facts: [],
    flow: { lanes: [] },
    how: [],
    lessons: [],
    stub: true,
  },
];
