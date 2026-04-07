import type { DatNode, MatchRule } from "./types.js";

function isRegexPattern(value: string): boolean {
  return value.startsWith("/");
}

function compileRegex(value: string): RegExp | null {
  const raw =
    value.startsWith("/") && value.endsWith("/") ? value.slice(1, -1) : value.startsWith("/") ? value.slice(1) : value;
  try {
    return new RegExp(raw, "i");
  } catch {
    return null;
  }
}

export function matchRule(node: DatNode, rule: MatchRule): boolean {
  const target = node.fullName;
  if (!rule.value) return false;

  if (rule.mode === "regex" || isRegexPattern(rule.value)) {
    const regex = compileRegex(rule.value);
    return regex ? regex.test(target) : false;
  }

  if (rule.mode === "full" || rule.value.startsWith("|")) {
    const full = rule.value.startsWith("|") ? rule.value.slice(1) : rule.value;
    return target === full;
  }

  return target.toLowerCase().includes(rule.value.toLowerCase());
}

export function anyRuleMatch(node: DatNode, rules: MatchRule[]): boolean {
  return rules.some((rule) => matchRule(node, rule));
}
