import { describe, expect, it } from "vitest";
import { apply1g1r } from "./select";

describe("apply1g1r", () => {
  it("keeps one winner per group by region/language order", () => {
    const nodes = [
      {
        fullName: "Game (USA) (En)",
        description: "",
        categories: [],
        roms: [],
        tags: [],
        regions: ["USA"],
        languages: ["English"],
        shortName: "game",
        groupName: "game",
      },
      {
        fullName: "Game (Japan) (Ja)",
        description: "",
        categories: [],
        roms: [],
        tags: [],
        regions: ["Japan"],
        languages: ["Japanese"],
        shortName: "game",
        groupName: "game",
      },
    ];

    const out = apply1g1r(nodes, {
      enable1g1r: true,
      regionOrder: ["Japan", "USA"],
      languageOrder: ["Japanese", "English"],
      cloneListPath: undefined,
    });

    expect(out).toHaveLength(1);
    expect(out[0]?.fullName).toContain("Japan");
  });
});
