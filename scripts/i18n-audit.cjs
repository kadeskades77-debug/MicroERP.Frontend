/* eslint-disable */
// Read-only i18n audit: finds used translation keys missing from en/ar,
// en/ar dictionary drift, and raw dotted keys passed as JSX text props.
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const src = fs.readFileSync(
  path.join(root, "src", "app", "i18n", "translations.ts"),
  "utf8",
);

function loadTranslations() {
  const start = src.indexOf("const translations");
  if (start < 0) throw new Error("translations const not found");
  const open = src.indexOf("{", start);
  let depth = 0;
  let close = -1;
  for (let i = open; i < src.length; i++) {
    const ch = src[i];
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) {
        close = i;
        break;
      }
    }
  }
  if (close < 0) throw new Error("unbalanced braces");
  const objSrc = src.slice(open, close + 1).replace(/\s+as\s+const/, "");
  // eslint-disable-next-line no-new-func
  return new Function("return (" + objSrc + ")")();
}

function flatten(obj, prefix, out) {
  for (const [k, v] of Object.entries(obj)) {
    const p = prefix ? prefix + "." + k : k;
    if (v && typeof v === "object") flatten(v, p, out);
    else out.set(p, String(v));
  }
  return out;
}

const dict = loadTranslations();
const en = flatten(dict.en, "", new Map());
const ar = flatten(dict.ar, "", new Map());

const used = new Map(); // key -> Set(files)
const dynamic = []; // { file, line, expr }
const rawProps = []; // { file, line, prop, value }

function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(f.name) && !/\.d\.ts$/.test(f.name))
      scan(p);
  }
}

function rel(p) {
  return path.relative(root, p).split(path.sep).join("/");
}

function scan(file) {
  const text = fs.readFileSync(file, "utf8");
  const lines = text.split("\n");
  // t("key") / t('key') / t(`key`) static
  for (const m of text.matchAll(
    /\bt\(\s*(["'`])((?:\\.|(?!\1)[^\\])*)\1\s*[,)]/g,
  )) {
    const key = m[2];
    if (!key.includes("${")) {
      if (!used.has(key)) used.set(key, new Set());
      used.get(key).add(rel(file));
    }
  }
  // t(`...${...}`) dynamic
  for (const m of text.matchAll(/\bt\(\s*`([^`]*)\$\{/g)) {
    dynamic.push({ file: rel(file), expr: m[1] + "${...}" });
  }
  // JSX props that may receive raw keys: <Prop title="a.b" />
  const propRe =
    /\b(title|subtitle|label|heading|placeholder|description|emptyTitle|emptyDescription|tooltip|ariaLabel|dialogTitle|sectionTitle|columnName|header)\s*=\s*(["'])((?:\\.|(?!\2)[^\\])*)\2/g;
  for (const m of text.matchAll(propRe)) {
    const value = m[3];
    if (
      /^[a-z][a-zA-Z0-9]*(\.[a-zA-Z0-9_$]+)+$/.test(value) &&
      !/^(https?|localhost)/.test(value)
    ) {
      const line = text.slice(0, m.index).split("\n").length;
      rawProps.push({ file: rel(file), line, prop: m[1], value });
    }
  }
}

walk(path.join(root, "src"));

const missingEn = [...used.keys()].filter((k) => !en.has(k)).sort();
const missingAr = [...used.keys()].filter((k) => !ar.has(k)).sort();
const enNotAr = [...en.keys()].filter((k) => !ar.has(k)).sort();
const arNotEn = [...ar.keys()].filter((k) => !en.has(k)).sort();

const report = {
  stats: {
    enKeys: en.size,
    arKeys: ar.size,
    usedKeys: used.size,
    dynamicCalls: dynamic.length,
    rawProps: rawProps.length,
  },
  missingEn: missingEn.map((k) => ({
    key: k,
    files: [...used.get(k)],
    ar: ar.get(k) ?? null,
  })),
  missingAr: missingAr.map((k) => ({
    key: k,
    files: [...used.get(k)],
    en: en.get(k) ?? null,
  })),
  enNotAr: enNotAr.map((k) => ({ key: k, en: en.get(k) })),
  arNotEn: arNotEn.map((k) => ({ key: k, ar: ar.get(k) })),
  dynamic: dynamic,
  rawProps: rawProps,
};

fs.writeFileSync(
  path.join(root, "scripts", "i18n-audit-report.json"),
  JSON.stringify(report, null, 2),
);
console.log("stats:", JSON.stringify(report.stats));
console.log("missingEn:", missingEn.length);
console.log("missingAr:", missingAr.length);
console.log("enNotAr:", enNotAr.length);
console.log("arNotEn:", arNotEn.length);
console.log("dynamic:", dynamic.length);
console.log("rawProps:", rawProps.length);
