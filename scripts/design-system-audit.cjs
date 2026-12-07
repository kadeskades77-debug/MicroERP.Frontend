/* eslint-disable */
/**
 * DS-08 — Design System adoption audit.
 *
 * Measures Design System adoption and raw-literal drift across `src/`.
 * Zero dependencies (Node built-ins only) — same convention as
 * `scripts/check-recruitment-keys.cjs`.
 *
 * Usage:
 *   node scripts/design-system-audit.cjs                 # report
 *   node scripts/design-system-audit.cjs --check         # gate vs baseline (exit 1 on regression)
 *   node scripts/design-system-audit.cjs --list <rule>   # show every occurrence
 *   node scripts/design-system-audit.cjs --update-baseline
 *
 * Files:
 *   scripts/design-system-baseline.json      ratchet baseline (per rule, per file counts)
 *   scripts/design-system-exceptions.cjs     narrow documented file/rule exceptions
 *
 * Inline exception (narrowest form), on the offending line or the line above:
 *   // ds-allow <rule> — reason
 * e.g.
 *   // ds-allow raw-color — intentional prepaint overlay, see DS-08 docs
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "src");
const BASELINE_PATH = path.join(__dirname, "design-system-baseline.json");
const EXCEPTIONS_PATH = path.join(__dirname, "design-system-exceptions.cjs");

/* ------------------------------------------------------------------ */
/* Rule sets                                                           */
/* ------------------------------------------------------------------ */

/**
 * GATED rules — regressions (new file, or higher count than baseline) fail
 * `--check`. Chosen because each is deterministic and low false-positive:
 *
 *   raw-color           raw #hex / rgb() / rgba() in feature code
 *   numeric-radius      uncontrolled numeric borderRadius (DS-02 radius contract)
 *   physical-spacing    marginLeft/marginRight/paddingLeft/paddingRight (RTL drift)
 *   raw-font-weight     numeric fontWeight that bypasses typeScale
 *   raw-box-shadow      raw boxShadow string that bypasses theme.shadows
 *   page-shell-adoption feature page rendering without PageShell
 *
 * `raw-font-size` was moved to report-only on purpose: regex detection cannot
 * distinguish text sizes from icon sizes and chart tick sizes, which DS-08
 * Step 6 explicitly forbids flagging. See docs/design-system/README.md.
 */
const GATED_RULES = [
  "raw-color",
  "numeric-radius",
  "physical-spacing",
  "raw-font-weight",
  "raw-box-shadow",
  "page-shell-adoption",
];

/**
 * REPORT-ONLY rules — measured and printed, never gated, because automatic
 * classification is ambiguous (legitimate geometry / MUI spacing multipliers /
 * icon sizes / data-shaped objects). See docs/design-system/README.md.
 */
const REPORT_ONLY_RULES = [
  "raw-font-size",
  "raw-spacing",
  "physical-position",
  "string-radius",
  "inline-style",
];

const ALL_RULES = [...GATED_RULES, ...REPORT_ONLY_RULES];

/**
 * Path-scoped exceptions. Narrow by rule + path, always documented with a
 * reason and an owner. Never a whole-repo disable.
 */
const PATH_EXCEPTIONS = [
  {
    rule: "raw-color",
    pattern: /^src[\\/]app[\\/]theme[\\/](tokens|theme)\.ts$/,
    reason:
      "Token and theme definitions are the single source of raw color values (Foundation-01/DS-01).",
    owner: "Design System (theme)",
  },
  {
    rule: "raw-color",
    pattern: /[\\/]components[\\/].*Chart\.tsx$/,
    reason:
      "Chart series/axis configuration; chart palette lives in chartTokens and is consumed here.",
    owner: "Design System (charts)",
  },
  {
    rule: "raw-font-size",
    pattern: /[\\/]components[\\/].*Chart\.tsx$/,
    reason: "Chart tick/label sizes are data-visualization geometry (DS-08 Step 6 exemption).",
    owner: "Design System (charts)",
  },
  {
    rule: "raw-font-weight",
    pattern: /[\\/]components[\\/].*Chart\.tsx$/,
    reason: "Chart tick/label weights are data-visualization geometry (DS-08 Step 6 exemption).",
    owner: "Design System (charts)",
  },
];

/* ------------------------------------------------------------------ */
/* File discovery                                                      */
/* ------------------------------------------------------------------ */

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function rel(p) {
  return path.relative(ROOT, p).split(path.sep).join("/");
}

const SOURCE_FILES = walk(SRC)
  .filter((f) => /\.(ts|tsx)$/.test(f))
  .filter((f) => !f.endsWith(".d.ts"))
  .filter((f) => {
    const r = rel(f);
    // Foundation files define tokens; they are excluded from detection but
    // still counted for adoption metrics.
    return r !== "src/app/theme/tokens.ts" && r !== "src/app/theme/theme.ts";
  });

/* ------------------------------------------------------------------ */
/* Comment stripping (keeps line numbers stable)                       */
/* ------------------------------------------------------------------ */

function stripComments(src) {
  let out = "";
  let i = 0;
  let state = "code";
  while (i < src.length) {
    const c = src[i];
    const n = src[i + 1];
    if (state === "code") {
      if (c === "/" && n === "/") { state = "line"; out += "  "; i += 2; continue; }
      if (c === "/" && n === "*") { state = "block"; out += "  "; i += 2; continue; }
      if (c === "'") { state = "sq"; out += c; i++; continue; }
      if (c === '"') { state = "dq"; out += c; i++; continue; }
      if (c === "`") { state = "tpl"; out += c; i++; continue; }
      out += c; i++; continue;
    }
    if (state === "line") {
      if (c === "\n") { state = "code"; out += c; } else out += " ";
      i++; continue;
    }
    if (state === "block") {
      if (c === "*" && n === "/") { state = "code"; out += "  "; i += 2; continue; }
      out += c === "\n" ? c : " ";
      i++; continue;
    }
    // string states (sq / dq / tpl)
    if (c === "\\") { out += c + (n === undefined ? "" : n); i += 2; continue; }
    const close = state === "sq" ? "'" : state === "dq" ? '"' : "`";
    if (c === close) { state = "code"; out += c; i++; continue; }
    out += c; i++; continue;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Detectors                                                           */
/* ------------------------------------------------------------------ */

const ALLOW_RE = /ds-allow\s+([a-z-]+|all)/;

function allowedAt(originalLines, lineNo) {
  // lineNo is 1-based; check the line itself and the line above.
  const reasons = [];
  for (const idx of [lineNo - 1, lineNo - 2]) {
    const line = originalLines[idx];
    if (!line) continue;
    const m = line.match(ALLOW_RE);
    if (m) reasons.push(m[1]);
  }
  return reasons;
}

/**
 * Each detector returns matched substrings for a single line.
 * `decide` may drop a match after inspection of the captured text.
 */
const DETECTORS = [
  {
    rule: "raw-color",
    regex: /(?<![A-Za-z0-9_-])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})(?![0-9a-fA-F])|\brgba?\s*\(/gi,
  },
  {
    rule: "numeric-radius",
    regex: /\bborderRadius\s*[:=]\s*(\d+(?:\.\d+)?)/g,
    decide: (m) => Number(m[1]) !== 0,
  },
  {
    rule: "physical-spacing",
    regex: /\b(?:marginLeft|marginRight|paddingLeft|paddingRight)\s*[:=]|\b(?:ml|mr|pl|pr)\s*:\s*/g,
  },
  {
    rule: "raw-font-size",
    regex: /\bfontSize\s*[:=]\s*(?:\d+(?:\.\d+)?|"\d+(?:\.\d+)?px")/g,
  },
  {
    rule: "raw-font-weight",
    regex: /\bfontWeight\s*[:=]\s*\d+/g,
  },
  {
    rule: "raw-box-shadow",
    regex: /\bboxShadow\s*:\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`)/g,
    decide: (m) => {
      const v = m[1].slice(1, -1).trim();
      if (v === "none") return false;       // literal "none" is fine
      if (v.includes("$")) return false;    // template interpolation => token-backed
      return true;
    },
  },
  {
    rule: "raw-spacing",
    regex: /\b(?:padding|margin|gap|rowGap|columnGap|paddingTop|paddingBottom|paddingLeft|paddingRight|paddingX|paddingY|marginTop|marginBottom|marginLeft|marginRight|marginX|marginY)\s*[:=]\s*(?:\d+(?:\.\d+)?|"\d+(?:\.\d+)?px")/g,
    /**
     * MUI's `sx` spacing keys are MULTIPLIERS on theme.spacing (verified in
     * @mui/system: spacingKeys + cssGrid gap transformer), so `gap: 1` /
     * `p: 3` are token-consistent and are NOT raw spacing. Only px-string
     * values, or numeric values inside a `style={{ ... }}` block (no MUI
     * transform), are genuinely raw. Everything else stays unmeasured on
     * purpose — ambiguous without an AST (documented as a future enh.)
     */
    decide: (m, ctx) => {
      const v = m[0].slice(m[0].search(/[:=]\s*/) + 1).trim();
      if (/^["'`]/.test(v)) return /px/i.test(v);
      return Boolean(ctx && ctx.spacing === "style");
    },
  },
  {
    rule: "physical-position",
    regex: /\b(?:left|right)\s*:\s*(?=-?\d|["'`])/g,
  },
  {
    rule: "string-radius",
    regex: /\bborderRadius\s*:\s*(?:"[^"]*"|'[^']*'|`[^`]*`)/g,
    decide: (m) => {
      if (/["']50%["']/.test(m[0])) return false; // circle geometry — intentional
      const v = m[0].slice(m[0].indexOf(":") + 1).trim();
      if (v.includes("radius.") || v.includes("theme.") || v.includes("${")) return false;
      return true;
    },
  },
  {
    rule: "inline-style",
    regex: /style\s*=\s*\{\{/g,
  },
];

/* ------------------------------------------------------------------ */
/* Measurement                                                         */
/* ------------------------------------------------------------------ */

/**
 * Scan one source file and classify every detector hit:
 *   kind "violation" — gated against the baseline
 *   kind "inline"    — silenced by `// ds-allow <rule>` on the line above
 *   kind "path"      — covered by a documented PATH_EXCEPTIONS entry
 */
function scanFile(file) {
  const r = rel(file);
  const original = fs.readFileSync(file, "utf8");
  const originalLines = original.split("\n");
  const code = stripComments(original);
  const hits = [];

  const codeLines = code.split("\n");
  // Tracks whether the current brace block is an `sx={{ ... }}` (MUI
  // transforms apply) or a `style={{ ... }}` (raw CSS). Used only by the
  // report-only raw-spacing detector.
  let spacingCtx = null;

  for (let i = 0; i < codeLines.length; i++) {
    const line = codeLines[i];
    if (!line.trim()) continue;
    const lineNo = i + 1;

    if (/style\s*=\s*\{\{/.test(line)) spacingCtx = "style";
    else if (/\bsx\s*=\s*\{/.test(line)) spacingCtx = "sx";

    for (const det of DETECTORS) {
      det.regex.lastIndex = 0;
      let m;
      while ((m = det.regex.exec(line)) !== null) {
        if (det.decide && !det.decide(m, { spacing: spacingCtx })) continue;

        // Inline `ds-allow` — narrowest exception, documented on the line.
        const allows = allowedAt(originalLines, lineNo);
        const inlineHit = allows.find((a) => a === "all" || a === det.rule);
        if (inlineHit) {
          hits.push({
            rule: det.rule,
            line: lineNo,
            kind: "inline",
            text: line.trim(),
            reason: (originalLines[lineNo - 1] || "").trim().slice(0, 160),
          });
          continue;
        }

        // Path-scoped documented exception.
        const pathHit = PATH_EXCEPTIONS.find(
          (e) => e.rule === det.rule && e.pattern.test(r),
        );
        if (pathHit) {
          hits.push({
            rule: det.rule,
            line: lineNo,
            kind: "path",
            text: line.trim(),
            reason: pathHit.reason,
            owner: pathHit.owner,
          });
          continue;
        }

        hits.push({ rule: det.rule, line: lineNo, kind: "violation", text: line.trim() });
      }
    }

    // Close the sx/style context when the block ends (matches on this line
    // were already evaluated against the correct context).
    if (line.includes("}}")) spacingCtx = null;
  }

  return { file: r, code, hits };
}

function measure() {
  const violations = Object.fromEntries(ALL_RULES.map((r) => [r, {}]));
  const exceptions = Object.fromEntries(ALL_RULES.map((r) => [r, {}]));
  const exceptionDetail = [];

  const tokenImportFiles = [];
  const useThemeFiles = [];

  for (const file of SOURCE_FILES) {
    const scan = scanFile(file);

    if (/from\s+"[^"]*theme\/(tokens|theme)"/.test(scan.code)) tokenImportFiles.push(scan.file);
    if (/\buseTheme\s*\(/.test(scan.code)) useThemeFiles.push(scan.file);

    for (const hit of scan.hits) {
      if (hit.kind === "violation") {
        pushCount(violations[hit.rule], scan.file);
      } else {
        pushCount(exceptions[hit.rule], scan.file);
        exceptionDetail.push({ ...hit, file: scan.file });
      }
    }
  }

  /* PageShell adoption ratchet: every feature page must use PageShell.
   * Pages recorded in the baseline are known adoption debt; any NEW page
   * without PageShell fails `--check`. */
  for (const file of SOURCE_FILES) {
    const r = rel(file);
    if (!/[\\/]pages[\\/][A-Za-z0-9]+.*Page\.tsx$/.test(r)) continue;
    const code = stripComments(fs.readFileSync(file, "utf8"));
    if (!/<PageShell[\s/>]/.test(code)) pushCount(violations["page-shell-adoption"], r);
  }

  return { violations, exceptions, exceptionDetail, tokenImportFiles, useThemeFiles };
}

function pushCount(map, file) {
  map[file] = (map[file] || 0) + 1;
}

/* ------------------------------------------------------------------ */
/* Adoption metrics                                                    */
/* ------------------------------------------------------------------ */

const SHARED_COMPONENTS = [
  "PageShell",
  "PageHeader",
  "SectionCard",
  "StatCard",
  "TableRegion",
  "FilterBar",
  "SearchField",
  "StatusBadge",
  "EmptyState",
  "LoadingSkeleton",
  "PageLoading",
  "PageError",
  "FormError",
  "ConfirmDialog",
  "DetailRow",
  "AccessDenied",
];

function measureAdoption() {
  const pages = SOURCE_FILES.filter((f) =>
    /[\\/]pages[\\/][A-Za-z0-9]+.*Page\.tsx$/.test(f),
  );

  const usage = Object.fromEntries(SHARED_COMPONENTS.map((c) => [c, 0]));
  const usageFiles = Object.fromEntries(SHARED_COMPONENTS.map((c) => [c, []]));

  for (const file of SOURCE_FILES) {
    const r = rel(file);
    if (/^src[\\/]components[\\/]/.test(r)) continue; // definitions, not adoption
    const code = stripComments(fs.readFileSync(file, "utf8"));
    for (const c of SHARED_COMPONENTS) {
      if (new RegExp(`<${c}[\\s/>]`).test(code)) {
        usage[c] += 1;
        usageFiles[c].push(r);
      }
    }
  }

  const pageCoverage = {};
  for (const c of ["PageShell", "PageHeader", "TableRegion", "FilterBar", "SearchField"]) {
    const adopted = [];
    const missing = [];
    for (const p of pages) {
      const r = rel(p);
      const code = stripComments(fs.readFileSync(p, "utf8"));
      const has = new RegExp(`<${c}[\\s/>]`).test(code);
      (has ? adopted : missing).push(r);
    }
    pageCoverage[c] = { total: pages.length, adopted, missing };
  }

  // Table pages: pages rendering an MUI <Table> — TableRegion adoption there.
  const tablePages = pages.filter((p) =>
    /<Table[\s/>]/.test(stripComments(fs.readFileSync(p, "utf8"))),
  );
  const tableRegionAdopted = tablePages.filter((p) =>
    /<TableRegion[\s/>]/.test(stripComments(fs.readFileSync(p, "utf8"))),
  );

  // Shared state-component adoption across pages: does each page use at least
  // one shared loading/empty/error state component?
  const STATE_COMPONENTS = [
    "PageLoading",
    "PageError",
    "EmptyState",
    "LoadingSkeleton",
    "AccessDenied",
  ];
  const pagesWithState = pages.filter((p) => {
    const code = stripComments(fs.readFileSync(p, "utf8"));
    return STATE_COMPONENTS.some((c) => new RegExp(`<${c}[\\s/>]`).test(code));
  });

  return {
    pageCount: pages.length,
    pageFiles: pages.map(rel),
    pageCoverage,
    tablePages: tablePages.map(rel),
    tableRegionAdopted: tableRegionAdopted.map(rel),
    tableMissingTableRegion: tablePages
      .filter((p) => !tableRegionAdopted.includes(p))
      .map(rel),
    tableWithFilterBar: tablePages
      .filter((p) => /<FilterBar[\s/>]/.test(stripComments(fs.readFileSync(p, "utf8"))))
      .map(rel),
    tableWithSearchField: tablePages
      .filter((p) => /<SearchField[\s/>]/.test(stripComments(fs.readFileSync(p, "utf8"))))
      .map(rel),
    pagesWithState: pagesWithState.map(rel),
    usage,
    usageFiles,
  };
}

/* ------------------------------------------------------------------ */
/* Reporting helpers                                                   */
/* ------------------------------------------------------------------ */

function sumCounts(map) {
  return Object.values(map).reduce((a, b) => a + b, 0);
}

function pct(a, b) {
  if (b === 0) return "n/a";
  return `${((a / b) * 100).toFixed(1)}%`;
}

function loadBaseline() {
  if (!fs.existsSync(BASELINE_PATH)) return null;
  return JSON.parse(fs.readFileSync(BASELINE_PATH, "utf8"));
}

function loadFileExceptions() {
  if (!fs.existsSync(EXCEPTIONS_PATH)) return [];
  return require(EXCEPTIONS_PATH);
}

function applyFileExceptions(violations, exceptions, exceptionDetail, entries) {
  for (const e of entries) {
    const rule = e.rule;
    if (!violations[rule]) continue;
    const files = Object.keys(violations[rule]);
    for (const f of files) {
      if (!matchFile(f, e.scope)) continue;
      const n = violations[rule][f];
      delete violations[rule][f];
      exceptions[rule][f] = (exceptions[rule][f] || 0) + n;
      exceptionDetail.push({
        rule,
        file: f,
        line: 0,
        kind: "file",
        reason: e.reason,
        owner: e.owner,
      });
    }
  }
}

function matchFile(file, scope) {
  // scope: exact path, "prefix/*", or a bare substring match on path segments.
  if (scope.endsWith("/*")) return file.startsWith(scope.slice(0, -1));
  if (scope.includes("/") || scope.includes(".")) return file === scope;
  return file.split("/").includes(scope);
}

/* ------------------------------------------------------------------ */
/* Modes                                                               */
/* ------------------------------------------------------------------ */

function runReport() {
  const { violations, exceptions, exceptionDetail, tokenImportFiles, useThemeFiles } = measure();
  const adoption = measureAdoption();
  const baseline = loadBaseline();
  const fileExceptions = loadFileExceptions();
  applyFileExceptions(violations, exceptions, exceptionDetail, fileExceptions);

  const lines = [];
  const out = (s = "") => lines.push(s);

  out("MicroERP Design System Adoption Audit (DS-08)");
  out("=".repeat(60));
  out(`Scanned source files : ${SOURCE_FILES.length}`);
  out(`Feature page files    : ${adoption.pageCount}`);
  out(`Token/theme imports   : ${tokenImportFiles.length} files`);
  out(`useTheme() usage      : ${useThemeFiles.length} files`);
  out("");

  out("## Adoption — page coverage");
  for (const [name, cov] of Object.entries(adoption.pageCoverage)) {
    out(
      `  ${name.padEnd(12)} ${String(cov.adopted.length).padStart(4)}/${String(cov.total).padEnd(4)} (${pct(cov.adopted.length, cov.total)})`.padEnd(0) +
        (cov.missing.length ? `  debt: ${cov.missing.length}` : ""),
    );
    if (cov.missing.length && cov.missing.length <= 15) {
      for (const m of cov.missing) out(`      - ${m}`);
    }
  }
  out("");
  out(`  TableRegion (of pages rendering <Table>): ${adoption.tableRegionAdopted.length}/${adoption.tablePages.length}`);
  for (const m of adoption.tableMissingTableRegion) out(`      - missing TableRegion: ${m}`);
  out(`  FilterBar among table pages             : ${adoption.tableWithFilterBar.length}/${adoption.tablePages.length}`);
  out(`  SearchField among table pages           : ${adoption.tableWithSearchField.length}/${adoption.tablePages.length}`);
  out(`  Pages using >=1 shared state component  : ${adoption.pagesWithState.length}/${adoption.pageCount}`);
  for (const p of adoption.pageFiles) {
    if (!adoption.pagesWithState.includes(p)) out(`      - no shared state component: ${p}`);
  }
  out("");

  out("## Adoption — shared component usage (files)");
  for (const c of SHARED_COMPONENTS) {
    out(`  ${c.padEnd(16)} ${adoption.usage[c]}`);
  }
  out("");

  const comparison = baseline ? compareToBaseline(violations, baseline) : null;

  out("## GATED violations (ratchet vs baseline)");
  out(`  ${"rule".padEnd(21)} ${"count".padStart(6)} ${"files".padStart(6)} ${"baseline".padStart(9)}  status`);
  for (const rule of GATED_RULES) {
    const files = violations[rule];
    const count = sumCounts(files);
    const fileCount = Object.keys(files).length;
    const base = baseline ? sumCounts(baseline.violations[rule] || {}) : "-";
    let status = "ok";
    if (comparison) {
      if (comparison.regressed.some((r) => r.rule === rule)) status = "REGRESSED";
      else if (typeof base === "number" && count < base) status = "improved";
    }
    out(`  ${rule.padEnd(21)} ${String(count).padStart(6)} ${String(fileCount).padStart(6)} ${String(base).padStart(9)}  ${status}`);
  }
  out("");

  out("## REPORT-ONLY findings (measured, not gated)");
  for (const rule of REPORT_ONLY_RULES) {
    const files = violations[rule];
    out(`  ${rule.padEnd(21)} ${String(sumCounts(files)).padStart(6)} occurrences in ${Object.keys(files).length} files`);
  }
  out("");

  const totalExceptions = Object.values(exceptions).reduce((a, m) => a + sumCounts(m), 0);
  out(`## Documented exceptions: ${totalExceptions} occurrences`);
  const byReason = new Map();
  for (const d of exceptionDetail) {
    const key = `${d.kind}: ${d.reason}`;
    byReason.set(key, (byReason.get(key) || 0) + 1);
  }
  for (const [key, n] of [...byReason.entries()].sort((a, b) => b[1] - a[1])) {
    out(`  ${String(n).padStart(4)} × ${key.slice(0, 140)}`);
  }
  out("");

  if (baseline) {
    out("## Baseline comparison");
    if (!comparison.regressed.length) out("  no regressions");
    for (const r of comparison.regressed) out(`  REGRESSION ${r.rule} ${r.file}: ${r.base} -> ${r.count}`);
    for (const i of comparison.improved) out(`  improved ${i.rule} ${i.file}: ${i.base} -> ${i.count} (re-run --update-baseline)`);
  } else {
    out("## Baseline: none — run with --update-baseline to create one");
  }

  // Top offenders per gated rule (adoption debt visibility, not violations of process)
  out("");
  out("## Top files by gated occurrences (adoption debt)");
  for (const rule of GATED_RULES) {
    const entries = Object.entries(violations[rule]).sort((a, b) => b[1] - a[1]).slice(0, 5);
    if (!entries.length) continue;
    out(`  ${rule}:`);
    for (const [f, n] of entries) out(`    ${String(n).padStart(4)}  ${f}`);
  }

  out("");
  out("## Classification (DS-08 Step 9)");
  out(`  actual violations (gated debt) : ${GATED_RULES.reduce((a, r) => a + sumCounts(violations[r]), 0)} occurrences`);
  out(`  intentional exceptions          : ${totalExceptions} occurrences (${exceptionDetail.length ? "documented above" : "none"})`);
  const shellMissing = adoption.pageCoverage.PageShell.missing.length;
  const shellExcepted = sumCounts(exceptions["page-shell-adoption"] || {});
  out(
    `  adoption debt (page coverage)   : PageShell ${shellMissing}` +
      (shellExcepted ? ` (${shellMissing - shellExcepted} gated + ${shellExcepted} excepted)` : "") +
      `, PageHeader ${adoption.pageCoverage.PageHeader.missing.length}, TableRegion ${adoption.tableMissingTableRegion.length} of ${adoption.tablePages.length} table pages`,
  );
  out(`  report-only / future detection  : ${REPORT_ONLY_RULES.reduce((a, r) => a + sumCounts(violations[r]), 0)} ambiguous occurrences (AST-based rules, icon/chart context)`);

  console.log(lines.join("\n"));
  return { violations, exceptions, adoption, baseline };
}

function compareToBaseline(violations, baseline) {
  const regressed = [];
  const improved = [];
  for (const rule of GATED_RULES) {
    const current = violations[rule] || {};
    const base = (baseline.violations && baseline.violations[rule]) || {};
    for (const [file, count] of Object.entries(current)) {
      const b = base[file] || 0;
      if (count > b) regressed.push({ rule, file, base: b, count });
    }
    for (const [file, b] of Object.entries(base)) {
      const c = current[file] || 0;
      if (c < b) improved.push({ rule, file, base: b, count: c });
    }
  }
  return { regressed, improved };
}

function runCheck() {
  const { violations, exceptions, exceptionDetail } = measure();
  const fileExceptions = loadFileExceptions();
  applyFileExceptions(violations, exceptions, exceptionDetail, fileExceptions);

  const baseline = loadBaseline();
  if (!baseline) {
    console.error("DS audit: no baseline found. Run with --update-baseline first.");
    process.exit(2);
  }

  const { regressed } = compareToBaseline(violations, baseline);
  if (regressed.length) {
    console.error("DS audit FAILED — new/increased Design System violations vs baseline:");
    for (const r of regressed) {
      console.error(`  [${r.rule}] ${r.file}: ${r.base} -> ${r.count}`);
    }
    console.error("");
    console.error("Fix the drift (use tokens / shared components), or add a narrow");
    console.error("documented exception in scripts/design-system-exceptions.cjs / `// ds-allow <rule>`.");
    process.exit(1);
  }

  const total = GATED_RULES.reduce((a, r) => a + sumCounts(violations[r]), 0);
  console.log(`DS audit OK — no regressions vs baseline (${total} gated occurrences are baseline debt).`);
}

function updateBaseline() {
  const { violations, exceptions, exceptionDetail } = measure();
  const fileExceptions = loadFileExceptions();
  applyFileExceptions(violations, exceptions, exceptionDetail, fileExceptions);

  const gated = {};
  for (const rule of GATED_RULES) gated[rule] = sortObject(violations[rule]);

  const payload = {
    note: "DS-08 ratchet baseline. Counts may only decrease. Regenerate with: node scripts/design-system-audit.cjs --update-baseline",
    generated: new Date().toISOString().slice(0, 10),
    violations: gated,
  };
  fs.writeFileSync(BASELINE_PATH, JSON.stringify(payload, null, 2) + "\n", "utf8");
  console.log(
    `Baseline written: ${rel(BASELINE_PATH)} (${GATED_RULES.reduce((a, r) => a + sumCounts(violations[r]), 0)} gated occurrences).`,
  );
}

function sortObject(obj) {
  return Object.fromEntries(Object.entries(obj).sort((a, b) => a[0].localeCompare(b[0])));
}

/* ------------------------------------------------------------------ */

function runList(rule) {
  if (!ALL_RULES.includes(rule)) {
    console.error(`Unknown rule "${rule}". Rules: ${ALL_RULES.join(", ")}`);
    process.exit(2);
  }

  if (rule === "page-shell-adoption") {
    console.log("# pages without PageShell [page-shell-adoption]");
    for (const file of SOURCE_FILES) {
      const r = rel(file);
      if (!/[\\/]pages[\\/][A-Za-z0-9]+.*Page\.tsx$/.test(r)) continue;
      const code = stripComments(fs.readFileSync(file, "utf8"));
      if (!/<PageShell[\s/>]/.test(code)) console.log(`  ${r}`);
    }
    return;
  }

  const fileExceptions = loadFileExceptions();
  console.log(`# violations [${rule}]`);
  let total = 0;
  for (const file of SOURCE_FILES) {
    const scan = scanFile(file);
    const hits = scan.hits.filter((h) => h.rule === rule && h.kind === "violation");
    if (!hits.length) continue;
    // Apply documented file-level exceptions (same as the report does).
    const remaining = hits.filter(
      (h) => !fileExceptions.some((e) => e.rule === rule && matchFile(scan.file, e.scope)),
    );
    if (!remaining.length) continue;
    console.log(`\n${scan.file} (${remaining.length})`);
    for (const h of remaining) {
      total++;
      console.log(`  ${h.line}: ${h.text.slice(0, 160)}`);
    }
  }
  console.log(`\ntotal: ${total}`);
}

const args = process.argv.slice(2);
const listIdx = args.indexOf("--list");
if (args.includes("--update-baseline")) updateBaseline();
else if (args.includes("--check")) runCheck();
else if (listIdx >= 0) runList(args[listIdx + 1]);
else runReport();
