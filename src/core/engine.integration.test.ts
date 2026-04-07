import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { runRetoolPipeline } from "./engine";

describe("runRetoolPipeline integration", () => {
  it("processes a real DAT fixture and writes output DAT", async () => {
    const sourceDat = path.resolve(
      process.cwd(),
      "../tests/source/systems/Microsoft - Xbox - Datfile.dat"
    );
    const output = fs.mkdtempSync(path.join(os.tmpdir(), "retool-electron-"));
    const result = await runRetoolPipeline({
      inputFiles: [sourceDat],
      outputFolder: output,
      options: { includes: [], excludes: [], postFilters: [] },
      selection: { enable1g1r: true, regionOrder: [], languageOrder: [], cloneListPath: undefined },
    });

    expect(result.processedFiles).toHaveLength(1);
    expect(result.outputFiles).toHaveLength(1);
    expect(fs.existsSync(result.outputFiles[0] as string)).toBe(true);
    expect(result.keptTitles).toBeGreaterThan(0);
  });
});
