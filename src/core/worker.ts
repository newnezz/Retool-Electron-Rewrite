import { parentPort, workerData } from "node:worker_threads";
import { runRetoolPipeline } from "./engine.js";
import type { PipelineInput } from "./types.js";

async function main() {
  const result = await runRetoolPipeline(workerData as PipelineInput);
  parentPort?.postMessage(result);
}

void main();
