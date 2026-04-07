export function filterNodes(nodes, options) {
    const includeList = options.includeContains.map((v) => v.toLowerCase()).filter(Boolean);
    const excludeList = options.excludeContains.map((v) => v.toLowerCase()).filter(Boolean);
    const kept = [];
    const removed = [];
    for (const node of nodes) {
        const name = node.fullName.toLowerCase();
        const excluded = excludeList.some((needle) => name.includes(needle));
        const included = includeList.length === 0 || includeList.some((needle) => name.includes(needle));
        if (!excluded && included) {
            kept.push(node);
        }
        else {
            removed.push(node);
        }
    }
    return { kept, removed };
}
