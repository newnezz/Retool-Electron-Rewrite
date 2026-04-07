import fs from "node:fs";
import path from "node:path";
import { XMLParser } from "fast-xml-parser";

import type { DatNode, ParsedDat } from "./types.js";

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "",
  allowBooleanAttributes: true,
});

function asArray<T>(value: T | T[] | undefined): T[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function parseLogiqx(content: string, sourcePath: string): ParsedDat {
  const parsed = xmlParser.parse(content);
  const datafile = parsed?.datafile ?? {};
  const header = datafile?.header ?? {};
  const games = [...asArray(datafile?.game), ...asArray(datafile?.machine)];

  const nodes: DatNode[] = games.map((entry: Record<string, unknown>) => {
    const romNodes = asArray(entry.rom as Record<string, unknown>);
    const categoryNodes = asArray(entry.category as unknown);
    return {
      fullName: String(entry.name ?? ""),
      description: String(entry.description ?? entry.name ?? ""),
      categories: categoryNodes.map((v) => String(v)),
      roms: romNodes.map((rom) => ({
        name: String((rom as Record<string, unknown>).name ?? ""),
        size: (rom as Record<string, string>).size,
        crc: (rom as Record<string, string>).crc,
        md5: (rom as Record<string, string>).md5,
        sha1: (rom as Record<string, string>).sha1,
        sha256: (rom as Record<string, string>).sha256,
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

function parseClrMamePro(content: string, sourcePath: string): ParsedDat {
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

export function parseDatFile(inputFile: string): ParsedDat {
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
