import { parentPort, workerData } from "node:worker_threads";
import { runRetoolPipeline } from "./engine.js";
async function main() {
    const result = await runRetoolPipeline(workerData);
    parentPort?.postMessage(result);
}
void main();
