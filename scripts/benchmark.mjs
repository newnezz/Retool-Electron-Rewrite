import { performance } from "node:perf_hooks";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { runRetoolPipeline } from "../dist-electron/src/core/engine.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  const input = path.resolve(__dirname, "../../tests/source/systems/Microsoft - Xbox - Datfile.dat");
  const output = path.resolve(__dirname, "../benchmark-output");
  const start = performance.now();
  const result = await runRetoolPipeline({
    inputFiles: [input],
    outputFolder: output,
    options: { includes: [], excludes: [], postFilters: [] },
    selection: {
      enable1g1r: true,
      regionOrder: [],
      languageOrder: [],
      cloneListPath: undefined,
    },
  });
  const elapsedMs = performance.now() - start;
  console.log(
    JSON.stringify(
      {
        elapsedMs: Number(elapsedMs.toFixed(2)),
        keptTitles: result.keptTitles,
        removedTitles: result.removedTitles,
        outputFiles: result.outputFiles.length,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
