# Design Tokens

Source of truth: `src/app/theme/tokens.ts` → consumed by `src/app/theme/theme.ts`.
Import tokens directly only when a value cannot be expressed through the MUI theme
(for example a literal in a chart config); otherwise use the `sx`/theme path.

```ts
import { semantic, statusSoft, chartTokens, typeScale, spacingScale, radius, elevation, focusRing, targetSizes, componentTokens }
  from "../../app/theme/tokens";
```

## Colors

### Primitives (`primitives`)
Named ramps only — never referenced by feature code: `white`, `indigo` (50/100/600/700/800),
`slate` (50–950), `green` (50/600/950), `emerald.500`, `amber` (50/500/600/950),
`red` (50/600/950), `sky` (50/500/950), `violet.500`, `pink.500`, `darkElevated`.

### Semantic colors (`semantic`)

| Group | Keys | Use |
|---|---|---|
| `brand` | `primary`, `hover`, `active`, `soft`, `softHover` | primary actions, links, brand accents (`primary.main` in `sx`) |
| `status` | `success`, `warning`, `error`, `info` | semantic text/icons, chart accents |
| `statusSoft` | `light.*`, `dark.*` | tinted status backgrounds |
| `statusOnSoft` | `light.*`, `dark.*` | readable foreground on a `statusSoft` surface |

### Surfaces (`semantic.surface` / `semantic.text` / `semantic.border`)
Mode-specific (`light` / `dark`) sets:

- surfaces: `canvas`, `card`, `elevated`, `input`, `sidebar`, `header`, `tableHeader`
- text: `primary`, `secondary`, `muted`, `disabled`
- borders: `subtle`, `default`, `strong`

In `sx` prefer the equivalent MUI palette paths — `background.default`, `background.paper`,
`text.primary`, `text.secondary`, `divider` — which are wired from the same tokens.

### Chart colors (`chartTokens.palette`)
Six-colour categorical palette (indigo, sky, emerald, amber, violet, pink) for series.
Chart/grid/axis colours inside `*Chart.tsx` files are documented exceptions to the
raw-colour rule (data-visualization context).

## Typography

| Token group | Contents |
|---|---|
| `typeScale` | `displayHero 32/700`, `pageTitle 24/700`, `section 18/600`, `cardTitle 16/600`, `kpi 28/700`, `bodyLarge 16/400`, `body 14/500`, `label 12/600`, `caption 12/400`, `table 13/400`, `badge 11/600` |
| `fontFamilies` | `latin` (Inter stack), `arabic` (IBM Plex Sans Arabic + Inter stack); `resolveFontFamily(direction)` picks one |
| `bodyFontSizePx` | `14` — single source for `typeScale.body` and `theme.typography.fontSize` (MUI requires a number) |
| MUI variants | `h1…h6`, `subtitle*`, `body1/2`, `caption`, `overline`, `button` are mapped from `typeScale` in `theme.ts` |

Use a variant first; reach for `typeScale` only when overriding part of one.
Raw `fontSize:` / `fontWeight:` literals in feature code are measured by the audit
(`raw-font-weight` is gated, `raw-font-size` is report-only because of icon/chart sizes).

## Spacing

| Token | Value (px) |
|---|---|
| `spacingBase` | 8 (also `theme.spacing`) |
| `spacingScale.xs` | 4 |
| `spacingScale.sm` | 8 |
| `spacingScale.md` | 12 |
| `spacingScale.lg` | 16 |
| `spacingScale.xl` | 24 |
| `spacingScale.xxl` | 32 |

`theme.spacing(n) = n × 8`, so numeric `sx` spacing props (`p: 2`, `gap: 1.5`) are
token-consistent multipliers. Use `spacingScale` only when an explicit pixel string is
required (responsive breakpoints, non-sx contexts).

## Radius (DS-02 radius contract)

| Token | px | Consumers |
|---|---|---|
| `radius.xs` | 4 | thin progress tracks |
| `radius.sm` | 6 | chips, tooltips |
| `radius.input` / `radius.button` / `radius.navActive` | 8 | fields, buttons, sidebar active item |
| `radius.card` | 12 | cards, dialogs, section surfaces |
| `radius.lg` | 16 | shared form-level error alerts |
| `radius.pill` | 9999 | badges, avatars, pills |
| `shapeRadius` | 8 | `theme.shape.borderRadius` — the numeric `sx` multiplier and MUI default |

Two rendering paths exist and must not be confused:

- **absolute pixels** — `style`, `style={{}}`, string `sx` (`\`${radius.card}px\``) render as written;
- **multiplier units** — a *numeric* `sx` radius is multiplied by `shapeRadius` (0.5→4, 1→8, 1.5→12, 2→16 …).

Prefer the absolute-pixel token form for anything that must match a semantic radius.
Numeric `borderRadius` values are measured by the audit (`numeric-radius`, gated).

## Elevation

`elevation.light` / `elevation.dark` — 25-step shadow ladders mirrored by
`theme.shadows`. Use `theme.shadows[n]` in `sx`; raw `boxShadow` strings are an
ESLint error (`ds/no-raw-box-shadow`).

## Focus ring

`focusRing = { width: 2, offset: 2, color: { light: indigo.600, dark: white } }`
— applied globally in `theme.ts` (`:focus-visible` + `focusVisible` state). Do not
hand-roll `outline` styles.

## Target sizes

`targetSizes = { touch: 44, pointer: 32, minGap: 8 }`
— enforced on interactive MUI components by theme overrides; see
[accessibility.md](accessibility.md).

## Component tokens

`componentTokens` groups values that belong to one component family:

| Key | Notable values |
|---|---|
| `button` | `radius`, `fontWeight: 600`, `height: { dense: 32, standard: 40 }` |
| `input` | `radius`, `height: { dense: 32, standard: 40 }` |
| `card` / `dialog` | `radius: 12`, `card.borderWidth: 1` |
| `table` | `headerHeight: 44`, `rowHeight: 52`, header 12/600, body 13/400 |
| `badge` | 11/600, `radius: pill` |
| `chip` | `radius: 6` (default MuiChip silhouette) |
| `navigation` | `activeRadius`, `expandedWidth: 240`, `collapsedWidth: 64`, `expandedWidthUltraWide: 260` |
| `shell` | `headerHeight: 64`, `mobileHeaderHeight: 56` (re-exported by `src/app/layouts/shellLayout.ts`) |
| `tooltip` | 12px, `radius: sm`, mode-specific background/colour |
