import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { applyCloneList } from "./cloneList";

describe("applyCloneList", () => {
  it("remaps group from clone list variant", () => {
    const temp = path.join(os.tmpdir(), "retool-clonelist-test.json");
    fs.writeFileSync(
      temp,
      JSON.stringify({
        variants: [
          {
            group: "Target Group",
            titles: [{ searchTerm: "Test Game" }],
          },
        ],
      }),
      "utf-8"
    );

    const nodes = [
      {
        fullName: "Test Game (USA)",
        description: "",
        categories: [],
        roms: [],
        tags: [],
        regions: ["USA"],
        languages: ["English"],
        shortName: "test game",
        groupName: "test game",
      },
    ];
    const out = applyCloneList(nodes, temp);
    expect(out[0]?.groupName).toBe("target group");
  });
});
