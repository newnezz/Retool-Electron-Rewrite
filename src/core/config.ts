import fs from "node:fs";
import yaml from "js-yaml";

export interface UserConfig {
  languageOrder: string[];
  regionOrder: string[];
  include: string[];
  exclude: string[];
}

export function defaultUserConfig(): UserConfig {
  return {
    languageOrder: [],
    regionOrder: ["USA"],
    include: [],
    exclude: [],
  };
}

export function loadUserConfig(configPath: string): UserConfig {
  if (!fs.existsSync(configPath)) {
    return defaultUserConfig();
  }
  const raw = fs.readFileSync(configPath, "utf-8");
  const parsed = yaml.load(raw) as Record<string, unknown>;

  return {
    languageOrder: (parsed["language order"] as string[]) ?? [],
    regionOrder: (parsed["region order"] as string[]) ?? ["USA"],
    include: (parsed["include"] as string[]) ?? [],
    exclude: (parsed["exclude"] as string[]) ?? [],
  };
}

export function saveUserConfig(configPath: string, config: UserConfig): void {
  const out = yaml.dump({
    "language order": config.languageOrder,
    "region order": config.regionOrder,
    include: config.include,
    exclude: config.exclude,
  });
  fs.writeFileSync(configPath, out, "utf-8");
}
