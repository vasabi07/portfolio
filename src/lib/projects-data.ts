import type { Project } from "./types";
import { PLATFORM_A } from "./data/platform-a";
import { PLATFORM_B } from "./data/platform-b";
import { PRODUCTION } from "./data/production";
import { TELEPHONY } from "./data/telephony";
import { METHOD } from "./data/method";
import { DIAGRAMS } from "./data/diagrams";

export const PROJECTS: Project[] = [
  ...PLATFORM_A,
  ...PLATFORM_B,
  ...PRODUCTION,
  ...TELEPHONY,
  ...METHOD,
].map((p) => (DIAGRAMS[p.id] ? { ...p, diagrams: DIAGRAMS[p.id] } : p));
