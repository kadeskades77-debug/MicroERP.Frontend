import { describe, expect, it } from "vitest";

import { departmentSummaryDictionaries } from "./departmentSummaryTranslations";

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

describe("Department Summary (DP) dictionary parity", () => {
  it("exposes identical key paths in EN and AR", () => {
    expect(pathsOf(departmentSummaryDictionaries.ar as DictNode)).toEqual(
      pathsOf(departmentSummaryDictionaries.en as DictNode),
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
    walk(departmentSummaryDictionaries.en as DictNode, "");
    walk(departmentSummaryDictionaries.ar as DictNode, "");
  });

  it("covers every user-facing label required by the DP card", () => {
    const requiredKeys = [
      "sectionTitle",
      "sectionSubtitle",
      "departmentLabel",
      "templateIdLabel",
      "evaluatedCountLabel",
      "averageLabel",
      "finalRateLabel",
      "unavailable",
      "loading",
      "errorTitle",
      "emptyTitle",
      "emptyDescription",
    ];
    for (const key of requiredKeys) {
      expect(
        departmentSummaryDictionaries.en[key],
        `en.${key}`,
      ).toBeDefined();
      expect(
        departmentSummaryDictionaries.ar[key],
        `ar.${key}`,
      ).toBeDefined();
    }
  });
});
