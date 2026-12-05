import type { Project } from "./types";
import { PLATFORM_A } from "./data/platform-a";
import { PLATFORM_B } from "./data/platform-b";
import { PRODUCTION } from "./data/production";
import { TELEPHONY } from "./data/telephony";
import { METHOD } from "./data/method";
import { DIAGRAMS } from "./data/diagrams";
import { LOOPS } from "./data/loops";
import { WEB } from "./data/web";

export const PROJECTS: Project[] = [
  ...PLATFORM_A,
  ...PLATFORM_B,
  ...WEB,
  ...PRODUCTION,
  ...TELEPHONY,
  ...METHOD,
].map((p) => ({ ...p, diagrams: DIAGRAMS[p.id], loop: LOOPS[p.id] }));
