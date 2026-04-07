import { describe, expect, it } from "vitest";
import { applyOverrides } from "./overrides";

const makeNode = (fullName: string) => ({
  fullName,
  description: "",
  categories: [],
  roms: [],
  tags: [],
  regions: ["USA"],
  languages: ["English"],
  shortName: fullName.toLowerCase(),
  groupName: fullName.toLowerCase(),
});

describe("applyOverrides precedence", () => {
  it("applies system include over system/global excludes", () => {
    const out = applyOverrides(
      [makeNode("Alpha (USA)")],
      {
        globalIncludes: [],
        globalExcludes: [{ value: "Alpha", mode: "contains" }],
        systemIncludes: [{ value: "Alpha", mode: "contains" }],
        systemExcludes: [{ value: "Alpha", mode: "contains" }],
        systemPostFilters: [],
        globalPostFilters: [],
      }
    );
    expect(out).toHaveLength(1);
  });
});
