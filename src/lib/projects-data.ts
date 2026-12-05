import type { Project } from "./types";
import { PLATFORM_A } from "./data/platform-a";
import { PLATFORM_B } from "./data/platform-b";
import { PRODUCTION } from "./data/production";
import { TELEPHONY } from "./data/telephony";
import { METHOD } from "./data/method";
import { DIAGRAMS } from "./data/diagrams";
import { LOOPS } from "./data/loops";
import { WEB } from "./data/web";
import { BRAIN } from "./data/brain";

// The unfinished pieces sit at the end of the VOXAM list. Numbers follow the order.
const UNFINISHED = ["learn"];
const platform = [...PLATFORM_A, ...PLATFORM_B, ...WEB];

export const PROJECTS: Project[] = [
  ...platform.filter((p) => !UNFINISHED.includes(p.id)),
  ...platform.filter((p) => UNFINISHED.includes(p.id)),
  ...BRAIN,
  ...PRODUCTION,
  ...TELEPHONY,
  ...METHOD,
].map((p, i) => ({
  ...p,
  num: String(i + 1).padStart(2, "0"),
  diagrams: DIAGRAMS[p.id],
  loop: LOOPS[p.id],
}));
