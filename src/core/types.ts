export type DatFormat = "logiqx" | "clrmamepro" | "unknown";

export interface DatRom {
  name: string;
  size?: string;
  crc?: string;
  md5?: string;
  sha1?: string;
  sha256?: string;
}

export interface DatNode {
  fullName: string;
  description: string;
  categories: string[];
  roms: DatRom[];
}

export interface ParsedDat {
  format: DatFormat;
  systemName: string;
  sourcePath: string;
  nodes: DatNode[];
}

export interface FilterOptions {
  includeContains: string[];
  excludeContains: string[];
}

export interface PipelineInput {
  inputFiles: string[];
  outputFolder: string;
  options: FilterOptions;
}

export interface PipelineOutput {
  processedFiles: string[];
  outputFiles: string[];
  keptTitles: number;
  removedTitles: number;
}

export interface UpdateTask {
  name: string;
  downloadRoot: string;
  localDir: string;
}

export interface UpdateResult {
  checked: number;
  downloaded: number;
  failed: number;
}
