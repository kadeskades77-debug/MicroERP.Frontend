import { describe, expect, it } from "vitest";

import { evaluationOverviewDictionaries } from "../../features/employee-evaluation/evaluationOverviewTranslations";
import { translations } from "./translations";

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
    collectPaths(
      node[key],
      prefix ? `${prefix}.${key}` : key,
      out,
    );
  }
}

function pathsOf(dictionary: DictNode): string[] {
  const out = new Set<string>();
  collectPaths(dictionary, "", out);
  return Array.from(out).sort();
}

describe("EN/AR translation parity", () => {
  it("app-wide translations expose identical key paths in EN and AR", () => {
    expect(pathsOf(translations.ar as DictNode)).toEqual(
      pathsOf(translations.en as DictNode),
    );
  });

  it("evaluation overview dictionaries expose identical key paths in EN and AR", () => {
    expect(
      pathsOf(evaluationOverviewDictionaries.ar as DictNode),
    ).toEqual(
      pathsOf(evaluationOverviewDictionaries.en as DictNode),
    );
  });

  it("every leaf value is a non-empty string", () => {
    const assertLeafStrings = (dictionary: DictNode): void => {
      const walk = (node: DictNode, path: string): void => {
        if (typeof node === "string") {
          expect(node, path).not.toBe("");
          return;
        }
        for (const key of Object.keys(node)) {
          walk(node[key], path ? `${path}.${key}` : key);
        }
      };
      walk(dictionary, "");
    };

    assertLeafStrings(translations.en as DictNode);
    assertLeafStrings(translations.ar as DictNode);
    assertLeafStrings(
      evaluationOverviewDictionaries.en as DictNode,
    );
    assertLeafStrings(
      evaluationOverviewDictionaries.ar as DictNode,
    );
  });
});
