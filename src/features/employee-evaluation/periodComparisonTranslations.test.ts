import { describe, expect, it } from "vitest";

import { periodComparisonDictionaries } from "./periodComparisonTranslations";

type DictNode = string | { [key: string]: DictNode };

function collectPaths(
  node: DictNode,
  prefix: string,
  out: Set<string>,
): void {
  if (typeof node === "string") {
    out.add(prefix);
    return;
  }
  for (const key of Object.keys(node)) {
    collectPaths(node[key], prefix ? `${prefix}.${key}` : key, out);
  }
}

function pathsOf(dictionary: DictNode): string[] {
  const out = new Set<string>();
  collectPaths(dictionary, "", out);
  return Array.from(out).sort();
}

describe("Period Comparison (PC) dictionary parity", () => {
  it("exposes identical key paths in EN and AR", () => {
    expect(pathsOf(periodComparisonDictionaries.ar as DictNode)).toEqual(
      pathsOf(periodComparisonDictionaries.en as DictNode),
    );
  });

  it("every leaf value is a non-empty string", () => {
    const walk = (node: DictNode, path: string): void => {
      if (typeof node === "string") {
        expect(node, path).not.toBe("");
        return;
      }
      for (const key of Object.keys(node)) {
        walk(node[key], path ? `${path}.${key}` : key);
      }
    };
    walk(periodComparisonDictionaries.en as DictNode, "");
    walk(periodComparisonDictionaries.ar as DictNode, "");
  });

  it("covers every user-facing label required by the PC card", () => {
    const requiredKeys = [
      "sectionTitle",
      "sectionSubtitle",
      "currentPeriodLabel",
      "previousPeriodLabel",
      "noPreviousTitle",
      "noPreviousDescription",
      "fallbackCountNote",
      "templateLabel",
      "currentAverageLabel",
      "currentCountLabel",
      "prevAverageLabel",
      "prevCountLabel",
      "deltaPointsLabel",
      "deltaPercentLabel",
      "deletedBadge",
      "unavailable",
      "deltaSignNote",
      "loading",
      "errorTitle",
      "emptyTitle",
      "emptyDescription",
    ];
    for (const key of requiredKeys) {
      expect(
        periodComparisonDictionaries.en[key],
        `en.${key}`,
      ).toBeDefined();
      expect(
        periodComparisonDictionaries.ar[key],
        `ar.${key}`,
      ).toBeDefined();
    }
  });
});
