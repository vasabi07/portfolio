import type { ComponentType } from "react";
import type { LiveProof } from "@/lib/types";
import { ClatGraph } from "./clat-graph";
import { ExamEval } from "./exam-eval";
import { ExamProbe } from "./exam-probe";
import { ExamTimeline } from "./exam-timeline";
import { IngestionGraph } from "./ingestion-graph";
import { IngestionOcr } from "./ingestion-ocr";
import { LatencyBars, LatencyBeforeAfterTable } from "./latency";
import { ComposePs, HttpsHealth } from "./terminal-proof";

// Live proof components, drawn from the same numbers the reports hold.
export const LIVE: Partial<Record<LiveProof, ComponentType>> = {
  "exam-timeline": ExamTimeline,
  "exam-eval": ExamEval,
  "exam-probe": ExamProbe,
  "chat-latency": LatencyBeforeAfterTable,
  "deploy-latency": LatencyBars,
  "deploy-compose": ComposePs,
  "deploy-https": HttpsHealth,
  "ingestion-graph": IngestionGraph,
  "ingestion-ocr": IngestionOcr,
  "clat-graph": ClatGraph,
};
