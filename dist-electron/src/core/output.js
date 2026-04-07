import fs from "node:fs";
import path from "node:path";
function escapeXml(input) {
    return input
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&apos;");
}
export function writeFilteredDat(outFile, parsedDat, nodes) {
    const lines = [];
    lines.push('<?xml version="1.0"?>');
    lines.push("<datafile>");
    lines.push("  <header>");
    lines.push(`    <name>${escapeXml(parsedDat.systemName)} (Retool Electron)</name>`);
    lines.push("  </header>");
    for (const node of nodes) {
        lines.push(`  <game name="${escapeXml(node.fullName)}">`);
        lines.push(`    <description>${escapeXml(node.description)}</description>`);
        for (const category of node.categories) {
            lines.push(`    <category>${escapeXml(category)}</category>`);
        }
        for (const rom of node.roms) {
            const attrs = [`name="${escapeXml(rom.name)}"`];
            if (rom.size)
                attrs.push(`size="${escapeXml(String(rom.size))}"`);
            if (rom.crc)
                attrs.push(`crc="${escapeXml(String(rom.crc))}"`);
            if (rom.md5)
                attrs.push(`md5="${escapeXml(String(rom.md5))}"`);
            if (rom.sha1)
                attrs.push(`sha1="${escapeXml(String(rom.sha1))}"`);
            if (rom.sha256)
                attrs.push(`sha256="${escapeXml(String(rom.sha256))}"`);
            lines.push(`    <rom ${attrs.join(" ")} />`);
        }
        lines.push("  </game>");
    }
    lines.push("</datafile>");
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, `${lines.join("\n")}\n`, "utf-8");
}
export function outputPath(outputFolder, sourcePath) {
    const base = path.basename(sourcePath, ".dat");
    return path.join(outputFolder, `${base} (-x).dat`);
}
