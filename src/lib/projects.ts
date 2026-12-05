import type { Group, Project } from "./types";
import { PROJECTS } from "./projects-data";

export * from "./types";
export { PROJECTS };

export const GROUPS: Group[] = [
  {
    id: "platform",
    label: "VOXAM platform",
    blurb:
      "An AI exam and study platform: voice exams, document chat and the pipelines behind them, seven agents and the Next.js app in front of them, on one knowledge graph, one Postgres and one Redis.",
  },
  {
    id: "production",
    label: "Production",
    blurb:
      "How the VOXAM backend runs for real: one server, Docker Compose, HTTPS, and the incidents caught on the way.",
  },
  {
    id: "telephony",
    label: "Telephony",
    blurb: "Twilio voice agents: side experiments to push the latency budget. Neither is running today.",
  },
  {
    id: "method",
    label: "Models and method",
    blurb: "Fine-tuning, and how the agents are tested.",
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.id === slug);
}

export function getNeighbours(slug: string): { prev?: Project; next?: Project } {
  const i = PROJECTS.findIndex((p) => p.id === slug);
  if (i < 0) return {};
  return { prev: PROJECTS[i - 1], next: PROJECTS[i + 1] };
}
