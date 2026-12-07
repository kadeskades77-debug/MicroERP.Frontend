import { describe, expect, it } from "vitest";

import { trendDictionaries } from "./trendTranslations";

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

describe("Frontend Trend (FT) dictionary parity", () => {
  it("exposes identical key paths in EN and AR", () => {
    expect(pathsOf(trendDictionaries.ar as DictNode)).toEqual(
      pathsOf(trendDictionaries.en as DictNode),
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
    walk(trendDictionaries.en as DictNode, "");
    walk(trendDictionaries.ar as DictNode, "");
  });

  it("covers every user-facing label required by the Trend card", () => {
    const requiredKeys = [
      "sectionTitle",
      "sectionSubtitle",
      "loading",
      "errorTitle",
      "forbiddenTitle",
      "emptyTitle",
      "emptyDescription",
      "templateFallback",
      "averageLabel",
      "countLabel",
      "periodLabel",
      "templateLabel",
      "scoreUnavailable",
      "chartAria",
      "tableCaption",
    ];
    for (const key of requiredKeys) {
      expect(
        (trendDictionaries.en as { trend: Record<string, string> }).trend[key],
        `en.trend.${key}`,
      ).toBeDefined();
      expect(
        (trendDictionaries.ar as { trend: Record<string, string> }).trend[key],
        `ar.trend.${key}`,
      ).toBeDefined();
    }
  });

  it("keeps the {id} interpolation slot in both locales", () => {
    expect(
      (trendDictionaries.en as { trend: Record<string, string> }).trend
        .templateFallback,
    ).toContain("{id}");
    expect(
      (trendDictionaries.ar as { trend: Record<string, string> }).trend
        .templateFallback,
    ).toContain("{id}");
  });
});
