/* eslint-disable */
const fs = require("fs");
const path = require("path");

const src = fs.readFileSync(
  path.join(__dirname, "..", "src", "app", "i18n", "translations.ts"),
  "utf8",
);

function extractBlock(source, startMarker) {
  const start = source.indexOf(startMarker);
  if (start < 0) throw new Error("marker not found: " + startMarker);
  const open = source.indexOf("{", start);
  let depth = 0;
  for (let j = open; j < source.length; j++) {
    if (source[j] === "{") depth++;
    else if (source[j] === "}") {
      depth--;
      if (depth === 0) return source.slice(open, j + 1);
    }
  }
  throw new Error("unbalanced");
}

function parse(block) {
  block = block
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
  const keys = new Set();
  const stack = [];
  const re =
    /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|([A-Za-z_$][A-Za-z0-9_$]*)\s*:|\{|\}/g;
  let m;
  while ((m = re.exec(block))) {
    if (m[0] === "{") continue;
    if (m[0] === "}") {
      stack.pop();
      continue;
    }
    if (m[1]) {
      const path = stack.concat([m[1]]);
      keys.add(path.join("."));
      let k = re.lastIndex;
      while (k < block.length && /\s/.test(block[k])) k++;
      if (block[k] === "{") stack.push(m[1]);
    }
  }
  return keys;
}

const enAll = parse(extractBlock(src, "  en: {"));
const arIdx = src.indexOf("  ar: {");
const arAll = parse(extractBlock(src.slice(arIdx), "  ar: {"));

const used = new Set();
function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(f.name)) {
      const c = fs.readFileSync(p, "utf8");
      for (const m of c.matchAll(/t\(\s*"((?:recruitment|common)\.[^"]+)"/g))
        used.add(m[1]);
      for (const m of c.matchAll(/"(recruitment\.[^"]+)"/g)) used.add(m[1]);
    }
  }
}
walk(path.join(__dirname, "..", "src", "features", "recruitment"));
for (const sub of [
  "technicalSkills",
  "communication",
  "cultureFit",
  "notRated",
  "selectRating",
  "selectRecommendation",
])
  used.add("recruitment.evaluations." + sub);
for (const k of [
  "common.cancel",
  "common.save",
  "common.home",
  "common.required",
  "common.stringMax",
  "common.accessDenied",
])
  used.add(k);

const missingEn = [...used].filter((k) => !enAll.has(k)).sort();
const missingAr = [...used].filter((k) => !arAll.has(k)).sort();
console.log("USED:", used.size);
console.log("MISSING EN (" + missingEn.length + "):");
console.log(missingEn.join("\n"));
console.log("---");
console.log("MISSING AR (" + missingAr.length + "):");
console.log(missingAr.join("\n"));
