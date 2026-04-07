import { anyRuleMatch } from "./matching.js";
export function filterNodes(nodes, options) {
    const kept = [];
    const removed = [];
    for (const node of nodes) {
        const excluded = anyRuleMatch(node, options.excludes);
        const included = options.includes.length === 0 || anyRuleMatch(node, options.includes);
        const postFilterMatch = options.postFilters.length === 0 || anyRuleMatch(node, options.postFilters);
        if (!excluded && included && postFilterMatch) {
            kept.push(node);
        }
        else {
            removed.push(node);
        }
    }
    return { kept, removed };
}
