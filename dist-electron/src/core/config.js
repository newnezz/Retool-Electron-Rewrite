import fs from "node:fs";
import yaml from "js-yaml";
export function defaultUserConfig() {
    return {
        languageOrder: [],
        regionOrder: ["USA"],
        include: [],
        exclude: [],
    };
}
export function loadUserConfig(configPath) {
    if (!fs.existsSync(configPath)) {
        return defaultUserConfig();
    }
    const raw = fs.readFileSync(configPath, "utf-8");
    const parsed = yaml.load(raw);
    return {
        languageOrder: parsed["language order"] ?? [],
        regionOrder: parsed["region order"] ?? ["USA"],
        include: parsed["include"] ?? [],
        exclude: parsed["exclude"] ?? [],
    };
}
export function saveUserConfig(configPath, config) {
    const out = yaml.dump({
        "language order": config.languageOrder,
        "region order": config.regionOrder,
        include: config.include,
        exclude: config.exclude,
    });
    fs.writeFileSync(configPath, out, "utf-8");
}
