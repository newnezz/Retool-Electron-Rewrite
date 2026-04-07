import { describe, expect, it } from "vitest";
import { matchRule } from "./matching";

const node = {
  fullName: "Metal Gear Solid (USA) (Rev 1)",
  description: "",
  categories: [],
  roms: [],
  tags: [],
  regions: ["USA"],
  languages: ["English"],
  shortName: "metal gear solid",
  groupName: "metal gear solid",
};

describe("matchRule", () => {
  it("supports contains", () => {
    expect(matchRule(node, { value: "gear", mode: "contains" })).toBe(true);
  });

  it("supports full", () => {
    expect(
      matchRule(node, { value: "Metal Gear Solid (USA) (Rev 1)", mode: "full" })
    ).toBe(true);
  });

  it("supports regex", () => {
    expect(matchRule(node, { value: "/\\(USA\\)/", mode: "regex" })).toBe(true);
  });
});
