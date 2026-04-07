import { describe, expect, it } from "vitest";
import { filterNodes } from "./filter";

describe("filterNodes", () => {
  it("applies include and exclude contains filters", () => {
    const { kept, removed } = filterNodes(
      [
        { fullName: "Alpha Game (USA)", description: "", categories: [], roms: [] },
        { fullName: "Beta Game (Japan)", description: "", categories: [], roms: [] },
      ],
      {
        includeContains: ["game"],
        excludeContains: ["beta"],
      }
    );
    expect(kept).toHaveLength(1);
    expect(removed).toHaveLength(1);
    expect(kept[0]?.fullName).toContain("Alpha");
  });
});
