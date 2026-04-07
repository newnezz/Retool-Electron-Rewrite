import fs from "node:fs";
import path from "node:path";
import { Worker } from "node:worker_threads";

import { applyCloneList } from "./cloneList.js";
import { filterNodes } from "./filter.js";
import { outputPath, writeFilteredDat } from "./output.js";
import { applyOverrides } from "./overrides.js";
import { parseDatFile } from "./parser.js";
import { apply1g1r } from "./select.js";
import type { PipelineInput, PipelineOutput } from "./types.js";

export async function runRetoolPipeline(payload: PipelineInput): Promise<PipelineOutput> {
  fs.mkdirSync(payload.outputFolder, { recursive: true });

  let keptTitles = 0;
  let removedTitles = 0;
  const outputFiles: string[] = [];

  for (const file of payload.inputFiles) {
    const parsed = parseDatFile(file);
    const withCloneList = applyCloneList(parsed.nodes, payload.selection.cloneListPath);
    const selected = apply1g1r(withCloneList, payload.selection);
    const { kept, removed } = filterNodes(selected, payload.options);
    const overrideKept = applyOverrides(kept, payload.overrides);
    keptTitles += overrideKept.length;
    removedTitles += removed.length + (kept.length - overrideKept.length);

    const outFile = outputPath(payload.outputFolder, file);
    writeFilteredDat(outFile, parsed, overrideKept);
    outputFiles.push(outFile);
  }

  return {
    processedFiles: payload.inputFiles.map((p) => path.resolve(p)),
    outputFiles,
    keptTitles,
    removedTitles,
  };
}

export function runInWorker(payload: PipelineInput): Promise<PipelineOutput> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./worker.ts", import.meta.url), {
      workerData: payload,
      execArgv: [],
    });
    worker.on("message", (msg: unknown) => resolve(msg as PipelineOutput));
    worker.on("error", reject);
    worker.on("exit", (code: number) => {
      if (code !== 0) {
        reject(new Error(`Worker exited with code ${code}`));
      }
    });
  });
}
