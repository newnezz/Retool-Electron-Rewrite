import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { parseDatFile } from "./parser";

describe("parseDatFile", () => {
  it("parses LogiqX DAT game nodes", () => {
    const dat = `<?xml version="1.0"?>
<datafile>
  <header><name>Sony - PlayStation</name></header>
  <game name="Game One (USA)">
    <description>Game One (USA)</description>
    <rom name="game.bin" size="1" crc="abc" />
  </game>
</datafile>`;
    const file = path.join(os.tmpdir(), "sample-logiqx.dat");
    fs.writeFileSync(file, dat, "utf-8");

    const parsed = parseDatFile(file);
    expect(parsed.format).toBe("logiqx");
    expect(parsed.systemName).toContain("Sony - PlayStation");
    expect(parsed.nodes[0]?.fullName).toBe("Game One (USA)");
    expect(parsed.nodes[0]?.regions).toContain("USA");
    expect(parsed.nodes[0]?.shortName).toBe("game one");
  });

  it("detects CLRMAMEPro DAT", () => {
    const dat = `clrmamepro (\nname "Sega - Master System"\n)`;
    const file = path.join(os.tmpdir(), "sample-clr.dat");
    fs.writeFileSync(file, dat, "utf-8");
    const parsed = parseDatFile(file);
    expect(parsed.format).toBe("clrmamepro");
    expect(parsed.systemName).toContain("Sega - Master System");
  });
});
