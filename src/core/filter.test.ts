import { describe, expect, it } from "vitest";
import { filterNodes } from "./filter";

describe("filterNodes", () => {
  it("applies include and exclude contains filters", () => {
    const { kept, removed } = filterNodes(
      [
        {
          fullName: "Alpha Game (USA)",
          description: "",
          categories: [],
          roms: [],
          tags: [],
          regions: ["USA"],
          languages: ["English"],
          shortName: "alpha game",
          groupName: "alpha game",
        },
        {
          fullName: "Beta Game (Japan)",
          description: "",
          categories: [],
          roms: [],
          tags: [],
          regions: ["Japan"],
          languages: ["Japanese"],
          shortName: "beta game",
          groupName: "beta game",
        },
      ],
      {
        includes: [{ value: "game", mode: "contains" }],
        excludes: [{ value: "beta", mode: "contains" }],
        postFilters: [],
      }
    );
    expect(kept).toHaveLength(1);
    expect(removed).toHaveLength(1);
    expect(kept[0]?.fullName).toContain("Alpha");
  });
});
