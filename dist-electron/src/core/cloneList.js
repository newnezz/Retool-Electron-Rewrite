import fs from "node:fs";
function tryRegex(pattern, value) {
    try {
        return new RegExp(pattern, "i").test(value);
    }
    catch {
        return false;
    }
}
function filterMatch(node, f) {
    const c = f.conditions;
    if (!c)
        return true;
    if (c.matchRegions?.length) {
        if (!c.matchRegions.some((r) => node.regions.includes(r)))
            return false;
    }
    if (c.matchLanguages?.length) {
        if (!c.matchLanguages.some((l) => node.languages.includes(l)))
            return false;
    }
    if (c.matchString) {
        if (!tryRegex(c.matchString, node.fullName))
            return false;
    }
    return true;
}
export function applyCloneList(nodes, cloneListPath) {
    if (!cloneListPath || !fs.existsSync(cloneListPath))
        return nodes;
    let parsed;
    try {
        parsed = JSON.parse(fs.readFileSync(cloneListPath, "utf-8"));
    }
    catch {
        return nodes;
    }
    const variants = parsed.variants ?? [];
    const out = [...nodes];
    for (const node of out) {
        for (const variant of variants) {
            for (const title of variant.titles ?? []) {
                if (!node.fullName.includes(title.searchTerm))
                    continue;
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
