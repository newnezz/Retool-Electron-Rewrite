import { anyRuleMatch } from "./matching.js";
import type { DatNode, FilterOptions } from "./types.js";

export function filterNodes(nodes: DatNode[], options: FilterOptions): {
  kept: DatNode[];
  removed: DatNode[];
} {
  const kept: DatNode[] = [];
  const removed: DatNode[] = [];

  for (const node of nodes) {
    const excluded = anyRuleMatch(node, options.excludes);
    const included = options.includes.length === 0 || anyRuleMatch(node, options.includes);
    const postFilterMatch =
      options.postFilters.length === 0 || anyRuleMatch(node, options.postFilters);

    if (!excluded && included && postFilterMatch) {
      kept.push(node);
    } else {
      removed.push(node);
    }
  }

  return { kept, removed };
}
