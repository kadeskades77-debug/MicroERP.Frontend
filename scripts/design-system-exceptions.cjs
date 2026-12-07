/* eslint-disable */
/**
 * DS-08 — Design System audit exceptions.
 *
 * Each entry documents ONE narrow exception. Nothing here disables a rule
 * globally: `scope` must resolve to a specific file (`src/.../File.tsx`),
 * a directory prefix (`src/features/payroll/*`), or a single path segment
 * (`components`). Every entry requires `rule`, `scope`, `reason`, `owner`.
 *
 * Narrower alternatives, in order of preference:
 *   1. line-level:  // ds-allow <rule> — reason   (on the offending line)
 *   2. file-level:  an entry in this list
 *
 * Do NOT add blanket entries to make the audit green — fix the drift instead.
 * Full guidance: docs/design-system/README.md (DS-08).
 */

module.exports = [
  {
    rule: "page-shell-adoption",
    scope: "src/features/auth/pages/LoginPage.tsx",
    reason:
      "Full-bleed authentication screen: PageShell would inject app chrome (header/sidebar spacing) into a centred single-card layout.",
    owner: "Auth feature",
  },
  // Everything else currently failing a gated rule is adoption DEBT recorded
  // in scripts/design-system-baseline.json, not an exception. Add entries here
  // only for values that are deliberately retained forever — each needs
  // rule + narrow scope + reason + owner.
];
