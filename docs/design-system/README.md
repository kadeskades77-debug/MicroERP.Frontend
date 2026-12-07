# MicroERP Design System

Developer guide for consuming the MicroERP Design System (DS track, Foundation-01 → DS-08).
Nothing here introduces a framework or a dependency: the system is plain TypeScript tokens,
MUI theming, and a small set of shared React components.

## Architecture

```
Primitive tokens      src/app/theme/tokens.ts  (primitives)
        ↓
Semantic tokens       semantic / status / statusSoft / statusOnSoft / chartTokens
        ↓
Component tokens      componentTokens (button, input, card, table, badge, chip, shell…)
        ↓
MUI theme             src/app/theme/theme.ts   (createAppTheme(direction, mode))
        ↓
Shared components     src/components/*         (PageShell, TableRegion, …)
        ↓
Feature pages         src/features/**/pages/*
```

Feature code consumes **semantic/component tokens, the MUI theme, and shared components**.
It must not re-declare raw colors, radii, spacing, or shadows that already exist as tokens.

## How to consume

1. **Colors** — use theme palette paths in `sx` (`"primary.main"`, `"text.secondary"`,
   `"divider"`, `"success.main"`, …) or import `semantic` / `statusSoft` / `chartTokens`
   from `src/app/theme/tokens.ts`. Never write `#hex` / `rgb()` in feature code.
2. **Typography** — prefer MUI variants (`variant="h3"`, `"body2"`, `"caption"`); when a
   variant does not fit, use `typeScale.<role>.fontSize|fontWeight`, never a raw number.
3. **Spacing** — use `sx` spacing props (`p`, `m`, `gap`, `mt` …), `theme.spacing(n)`, or
   `spacingScale` for explicit pixels. Numeric `sx` values are multipliers on `spacingBase`.
4. **Radius** — use `radius.*` (`xs 4, sm 6, input/button/navActive 8, card 12, lg 16,
   pill 9999`) or `componentTokens.*.radius`. Write the absolute-pixel form when the value
   must match a token exactly: `borderRadius: \`${radius.card}px\``.
5. **Shadows** — `theme.shadows[n]` / the `elevation` ladder. Never a raw `boxShadow` string.
6. **Layout** — every feature page renders `PageShell` → `PageHeader` → content
   (`SectionCard`, `TableRegion`, …). See [components.md](components.md).
7. **Direction** — logical properties only (`ms/me/ps/pe`,
   `insetInlineStart/End`). See [rtl.md](rtl.md).

## Enforcement (DS-08)

Two mechanisms, both zero-dependency:

| Mechanism | Command | Severity | What it covers |
|---|---|---|---|
| ESLint rules (`scripts/eslint-ds-plugin.mjs`) | `npm run lint` | **error** | `ds/no-physical-direction`, `ds/no-raw-box-shadow` |
| Ratchet audit (`scripts/design-system-audit.cjs`) | `npm run ds:check` | **exit 1** | `raw-color`, `numeric-radius`, `physical-spacing`, `raw-font-weight`, `raw-box-shadow`, `page-shell-adoption` |
| Report-only (same audit) | `npm run ds:audit` | none | `raw-font-size`, `raw-spacing`, `physical-position`, `string-radius`, `inline-style` |

### Why this split

* **ESLint errors** are reserved for rules that are deterministic *and* currently at zero
  violations, so lint stays clean while blocking the cheapest regressions (physical
  direction properties, raw shadows).
* **Ratchet rules** still have baseline debt (see `scripts/design-system-baseline.json`).
  They fail only when a file gets *worse* than its recorded count — new code must use
  tokens, existing debt is not force-migrated (DS-08 is not a migration phase).
* **Report-only** categories produce unavoidable false positives in regex/static analysis:
  icon `fontSize`, chart tick geometry, `left/right` chart margins, MUI spacing multipliers,
  `"50%"` circle radii. They are measured and published instead of enforced.
  `raw-font-size` is report-only specifically because text sizes cannot be distinguished
  from icon/chart sizes without an AST — flagged as a future enhancement.

### Commands

```bash
npm run ds:audit                 # full adoption + violation report (Step 9 coverage report)
npm run ds:check                 # CI/pre-push gate: fails on new/increased violations
npm run ds:baseline              # regenerate the ratchet baseline after debt is paid down
node scripts/design-system-audit.cjs --list raw-color     # every occurrence of one rule
```

The report separates **actual violations** (gated debt), **intentional exceptions**
(documented), **adoption debt** (page coverage gaps) and **future enhancements**
(report-only detections).

## Exceptions

Never silence a rule globally. In order of preference:

1. **Line level** — on the offending line (or the line above):

   ```tsx
   // ds-allow raw-color — intentional prepaint flash, see DS-08 docs
   ```

2. **File level** — an entry in `scripts/design-system-exceptions.cjs` with
   `rule`, `scope`, `reason`, `owner`. Scope must be one file, a `prefix/*`
   directory, or a single path segment — never `*`.

3. **Path exceptions** — reserved for the foundation itself (token/theme
   definitions) and data-visualization files (`*Chart.tsx`), declared in
   `PATH_EXCEPTIONS` inside `scripts/design-system-audit.cjs` with reason + owner.

A file-level `eslint-disable` for a Design System rule is not an accepted exception.

## Adoption snapshot (DS-08, 2026-10-04)

Run `npm run ds:audit` for live numbers. At close of DS-08:
704 source files, 149 feature pages, `PageShell` 135/149, `PageHeader` 141/149,
`TableRegion` 75/79 table pages, 23 files importing theme tokens, 59 files using `useTheme`.

## Related documents

- [tokens.md](tokens.md) — the full token catalogue
- [components.md](components.md) — shared components and when to use them
- [rtl.md](rtl.md) — logical properties, RTL/LTR behaviour, intentional exceptions
- [accessibility.md](accessibility.md) — target sizes, focus, labels, live regions
