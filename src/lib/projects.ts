import type { Group, Project } from "./types";
import { PROJECTS } from "./projects-data";

export * from "./types";
export { PROJECTS };

export const GROUPS: Group[] = [
  {
    id: "platform",
    label: "VOXAM platform",
    blurb:
      "My AI exam and study platform: voice exams, document chat and the pipelines behind them, seven agents and the Next.js app in front of them, on one knowledge graph, one Postgres and one Redis.",
  },
  {
    id: "production",
    label: "Production",
    blurb:
      "How I run the VOXAM backend for real: one server, Docker Compose, HTTPS, and the incidents I caught on the way.",
  },
  {
    id: "telephony",
    label: "Telephony",
    blurb: "My Twilio voice agents: side experiments to push the latency budget. Neither is running today.",
  },
  {
    id: "method",
    label: "Models and method",
    blurb: "Fine-tuning, and how I test my agents.",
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
