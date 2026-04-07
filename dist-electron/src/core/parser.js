import fs from "node:fs";
import path from "node:path";
import { XMLParser } from "fast-xml-parser";
const xmlParser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "",
    allowBooleanAttributes: true,
});
function asArray(value) {
    if (!value)
        return [];
    return Array.isArray(value) ? value : [value];
}
const knownRegions = [
    "World",
    "USA",
    "Europe",
    "Japan",
    "Asia",
    "Australia",
    "Germany",
    "France",
    "Italy",
    "Spain",
    "Portugal",
    "Korea",
    "China",
    "Taiwan",
    "Hong Kong",
    "Scandinavia",
];
const langMap = {
    En: "English",
    Ja: "Japanese",
    Fr: "French",
    De: "German",
    Es: "Spanish",
    It: "Italian",
    Pt: "Portuguese",
    Ko: "Korean",
    Zh: "Chinese",
};
function getTags(name) {
    return Array.from(name.matchAll(/\(([^)]+)\)|\[([^\]]+)\]/g))
        .map((m) => m[1] ?? m[2] ?? "")
        .filter(Boolean);
}
function getRegions(tags) {
    const joined = tags.join(",");
    return knownRegions.filter((r) => joined.includes(r));
}
function getLanguages(tags) {
    const langs = new Set();
    for (const tag of tags) {
        for (const part of tag.split(/[,+]/)) {
            const token = part.trim();
            if (langMap[token])
                langs.add(langMap[token]);
        }
    }
    return Array.from(langs);
}
function stripTags(name) {
    return name.replace(/\s*(\([^)]+\)|\[[^\]]+\])\s*/g, " ").replace(/\s+/g, " ").trim();
}
function normalizeDiscName(baseName) {
    return baseName
        .replace(/\bDisc\b/gi, "disc")
        .replace(/\bDisk\b/gi, "disc")
        .toLowerCase()
        .trim();
}
function parseLogiqx(content, sourcePath) {
    const parsed = xmlParser.parse(content);
    const datafile = parsed?.datafile ?? {};
    const header = datafile?.header ?? {};
    const games = [...asArray(datafile?.game), ...asArray(datafile?.machine)];
    const nodes = games.map((entry) => {
        const romNodes = asArray(entry.rom);
        const categoryNodes = asArray(entry.category);
        return {
            fullName: String(entry.name ?? ""),
            description: String(entry.description ?? entry.name ?? ""),
            categories: categoryNodes.map((v) => String(v)),
            tags: getTags(String(entry.name ?? "")),
            regions: getRegions(getTags(String(entry.name ?? ""))),
            languages: getLanguages(getTags(String(entry.name ?? ""))),
            shortName: normalizeDiscName(stripTags(String(entry.name ?? ""))),
            groupName: stripTags(String(entry.name ?? "")).toLowerCase(),
            roms: romNodes.map((rom) => ({
                name: String(rom.name ?? ""),
                size: rom.size,
                crc: rom.crc,
                md5: rom.md5,
                sha1: rom.sha1,
                sha256: rom.sha256,
            })),
        };
    });
    return {
        format: "logiqx",
        systemName: String(header.name ?? path.basename(sourcePath, ".dat")),
        sourcePath,
        nodes,
    };
}
function parseClrMamePro(content, sourcePath) {
    const lines = content.split(/\r?\n/);
    const nameLine = lines.find((line) => /^\s*name\s+/.test(line));
    const systemName = nameLine ? nameLine.replace(/^\s*name\s+/, "").replace(/"/g, "").trim() : path.basename(sourcePath, ".dat");
    return {
        format: "clrmamepro",
        systemName,
        sourcePath,
        nodes: [],
    };
}
export function parseDatFile(inputFile) {
    const content = fs.readFileSync(inputFile, "utf-8");
    const firstLine = content.split(/\r?\n/, 1)[0] ?? "";
    if (firstLine.includes("<?xml") || content.includes("<datafile")) {
        return parseLogiqx(content, inputFile);
    }
    if (firstLine.toLowerCase().includes("clrmamepro")) {
        return parseClrMamePro(content, inputFile);
    }
    return {
        format: "unknown",
        systemName: path.basename(inputFile, ".dat"),
        sourcePath: inputFile,
        nodes: [],
    };
}
