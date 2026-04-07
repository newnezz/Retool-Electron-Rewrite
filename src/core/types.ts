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
  tags: string[];
  regions: string[];
  languages: string[];
  shortName: string;
  groupName: string;
  cloneOf?: string;
}

export interface ParsedDat {
  format: DatFormat;
  systemName: string;
  sourcePath: string;
  nodes: DatNode[];
}

export type MatchMode = "contains" | "full" | "regex";

export interface MatchRule {
  value: string;
  mode: MatchMode;
}

export interface FilterOptions {
  includes: MatchRule[];
  excludes: MatchRule[];
  postFilters: MatchRule[];
}

export interface SelectionOptions {
  enable1g1r: boolean;
  regionOrder: string[];
  languageOrder: string[];
  cloneListPath?: string;
}

export interface OverrideOptions {
  globalIncludes: MatchRule[];
  globalExcludes: MatchRule[];
  systemIncludes: MatchRule[];
  systemExcludes: MatchRule[];
  systemPostFilters: MatchRule[];
  globalPostFilters: MatchRule[];
}

export interface PipelineInput {
  inputFiles: string[];
  outputFolder: string;
  options: FilterOptions;
  selection: SelectionOptions;
  overrides?: OverrideOptions;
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
