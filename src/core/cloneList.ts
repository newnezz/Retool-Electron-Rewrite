import fs from "node:fs";

import type { DatNode } from "./types.js";

interface CloneListFilter {
  conditions?: {
    matchRegions?: string[];
    matchLanguages?: string[];
    matchString?: string;
  };
  results?: {
    group?: string;
  };
}

interface CloneListTitle {
  searchTerm: string;
  filters?: CloneListFilter[];
}

interface CloneListVariant {
  group: string;
  titles: CloneListTitle[];
}

interface CloneListFile {
  variants?: CloneListVariant[];
}

function tryRegex(pattern: string, value: string): boolean {
  try {
    return new RegExp(pattern, "i").test(value);
  } catch {
    return false;
  }
}

function filterMatch(node: DatNode, f: CloneListFilter): boolean {
  const c = f.conditions;
  if (!c) return true;

  if (c.matchRegions?.length) {
    if (!c.matchRegions.some((r) => node.regions.includes(r))) return false;
  }
  if (c.matchLanguages?.length) {
    if (!c.matchLanguages.some((l) => node.languages.includes(l))) return false;
  }
  if (c.matchString) {
    if (!tryRegex(c.matchString, node.fullName)) return false;
  }
  return true;
}

export function applyCloneList(nodes: DatNode[], cloneListPath?: string): DatNode[] {
  if (!cloneListPath || !fs.existsSync(cloneListPath)) return nodes;
  let parsed: CloneListFile;
  try {
    parsed = JSON.parse(fs.readFileSync(cloneListPath, "utf-8")) as CloneListFile;
  } catch {
    return nodes;
  }

  const variants = parsed.variants ?? [];
  const out = [...nodes];

  for (const node of out) {
    for (const variant of variants) {
      for (const title of variant.titles ?? []) {
        if (!node.fullName.includes(title.searchTerm)) continue;

        if (!title.filters || title.filters.length === 0) {
          node.groupName = variant.group.toLowerCase();
          continue;
        }

        for (const f of title.filters) {
          if (filterMatch(node, f)) {
            node.groupName = (f.results?.group ?? variant.group).toLowerCase();
            break;
          }
        }
      }
    }
  }

  return out;
}
