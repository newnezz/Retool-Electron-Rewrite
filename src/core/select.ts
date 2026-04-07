import type { DatNode, SelectionOptions } from "./types.js";

const defaultRegionOrder = ["USA", "Europe", "Japan", "World", "Asia"];
const defaultLanguageOrder = ["English", "Japanese", "French", "German", "Spanish", "Italian"];

function rankRegions(node: DatNode, regionOrder: string[]): number {
  if (!node.regions.length) return 999;
  let best = 999;
  for (const region of node.regions) {
    const idx = regionOrder.indexOf(region);
    if (idx >= 0) best = Math.min(best, idx);
  }
  return best;
}

function rankLanguages(node: DatNode, langOrder: string[]): number {
  if (!node.languages.length) return 999;
  let best = 999;
  for (const lang of node.languages) {
    const idx = langOrder.indexOf(lang);
    if (idx >= 0) best = Math.min(best, idx);
  }
  return best;
}

function chooseWinner(candidates: DatNode[], options: SelectionOptions): DatNode {
  const regionOrder = options.regionOrder.length ? options.regionOrder : defaultRegionOrder;
  const languageOrder = options.languageOrder.length ? options.languageOrder : defaultLanguageOrder;

  const sorted = [...candidates].sort((a, b) => {
    const regionDiff = rankRegions(a, regionOrder) - rankRegions(b, regionOrder);
    if (regionDiff !== 0) return regionDiff;
    const langDiff = rankLanguages(a, languageOrder) - rankLanguages(b, languageOrder);
    if (langDiff !== 0) return langDiff;
    const langCountDiff = b.languages.length - a.languages.length;
    if (langCountDiff !== 0) return langCountDiff;
    return a.fullName.localeCompare(b.fullName);
  });

  return sorted[0] as DatNode;
}

export function apply1g1r(nodes: DatNode[], options: SelectionOptions): DatNode[] {
  if (!options.enable1g1r) return nodes;

  const groups = new Map<string, DatNode[]>();
  for (const node of nodes) {
    const key = node.groupName || node.shortName || node.fullName.toLowerCase();
    const current = groups.get(key) ?? [];
    current.push(node);
    groups.set(key, current);
  }

  const winners: DatNode[] = [];
  for (const groupNodes of groups.values()) {
    const winner = chooseWinner(groupNodes, options);
    winners.push(winner);
    for (const node of groupNodes) {
      if (node !== winner) {
        node.cloneOf = winner.fullName;
      }
    }
  }

  return winners;
}
