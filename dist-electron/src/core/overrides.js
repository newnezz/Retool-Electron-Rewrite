import { anyRuleMatch } from "./matching.js";
export function applyOverrides(nodes, overrides) {
    if (!overrides)
        return nodes;
    const out = [];
    for (const node of nodes) {
        const systemInclude = anyRuleMatch(node, overrides.systemIncludes);
        const systemExclude = anyRuleMatch(node, overrides.systemExcludes);
        const globalInclude = anyRuleMatch(node, overrides.globalIncludes);
        const globalExclude = anyRuleMatch(node, overrides.globalExcludes);
        // Python precedence:
        // system includes > system excludes > global includes > global excludes
        let keep = true;
        if (systemInclude) {
            keep = true;
        }
        else if (systemExclude) {
            keep = false;
        }
        else if (globalInclude) {
            keep = true;
        }
        else if (globalExclude) {
            keep = false;
        }
        if (!keep)
            continue;
        // System post-filters are more specific than global post-filters.
        if (overrides.systemPostFilters.length > 0) {
            if (!anyRuleMatch(node, overrides.systemPostFilters))
                continue;
        }
        else if (overrides.globalPostFilters.length > 0) {
            if (!anyRuleMatch(node, overrides.globalPostFilters))
                continue;
        }
        out.push(node);
    }
    return out;
}
