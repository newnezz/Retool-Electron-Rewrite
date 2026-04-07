import type { DatNode, FilterOptions } from "./types.js";

export function filterNodes(nodes: DatNode[], options: FilterOptions): {
  kept: DatNode[];
  removed: DatNode[];
} {
  const includeList = options.includeContains.map((v) => v.toLowerCase()).filter(Boolean);
  const excludeList = options.excludeContains.map((v) => v.toLowerCase()).filter(Boolean);

  const kept: DatNode[] = [];
  const removed: DatNode[] = [];

  for (const node of nodes) {
    const name = node.fullName.toLowerCase();
    const excluded = excludeList.some((needle) => name.includes(needle));
    const included = includeList.length === 0 || includeList.some((needle) => name.includes(needle));

    if (!excluded && included) {
      kept.push(node);
    } else {
      removed.push(node);
    }
  }

  return { kept, removed };
}
