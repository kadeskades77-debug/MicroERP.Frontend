# RTL / LTR

MicroERP supports both directions from one code base. Direction comes from app
settings (`useAppSettings().direction`) and is applied in `AppProviders`:

- `createAppTheme(direction, mode)` — theme `direction`, Arabic font stack,
  language-specific typography, SnackBar anchor side;
- Emotion caches — `ltrCache` normally, `rtlCache` (stylis RTL plugin + prefixer)
  when `direction === "rtl"` (`src/app/theme/emotionCache.ts`).

You do not need to (and must not) re-implement any of that in feature code.

## Logical properties

Directional UI spacing and positioning use **logical** CSS properties so the layout
mirrors automatically:

| Use | Instead of |
|---|---|
| `ms` / `marginInlineStart` | `ml` / `marginLeft` |
| `me` / `marginInlineEnd` | `mr` / `marginRight` |
| `ps` / `paddingInlineStart` | `pl` / `paddingLeft` |
| `pe` / `paddingInlineEnd` | `pr` / `paddingRight` |
| `insetInlineStart` | `left` |
| `insetInlineEnd` | `right` |
| `textAlign: "start"` / `"end"` | `textAlign: "left"` / `"right"` |

`marginLeft/marginRight/paddingLeft/paddingRight` are **enforced**:
- ESLint error `ds/no-physical-direction` (`npm run lint`) in props and style objects;
- audit rule `physical-spacing` (gated, baseline 0) — `npm run ds:check`.

## What is deliberately physical

Not every `left`/`right` is an RTL regression. These are intentional and documented:

- **Chart geometry** — Recharts `margin={{ top, right, left, bottom }}`, axis offsets,
  legend positions. These are data-visualization coordinates, not UI spacing.
- **Overlay/fixed positioning that must stay put** — e.g. scroll-restoration offsets,
  `window.scrollTo({ left: 0 })`, absolutely-positioned decorations pinned to a
  container corner for a specific visual effect, and the sticky table-scrollbar proxy
  (physical `left`/`width` measured from its region, so it stays aligned in both
  directions).
- **Direction-aware physical values** — code that *reads* the direction and chooses a
  physical value (e.g. SnackBar `horizontal: direction === "rtl" ? "left" : "right"`),
  or flips an icon: `transform: isRtl ? "scaleX(-1)" : "none"`.
- **Numeric table alignment** — see below.

These are measured by the report-only `physical-position` rule (never gated) so they stay
visible without generating false positives.

## Directional icons

SVG icons are not mirrored by the stylis RTL plugin. When an icon encodes direction:

- flip it explicitly from the theme/setting:
  `<ArrowBack sx={{ transform: isRtl ? "scaleX(-1)" : "none" }} />`, or
- swap the glyph: `const arrow = theme.direction === "rtl" ? "‹" : "›";`

Direction-neutral icons (search, add, delete, close…) are left alone.

## Numeric table alignment exception

Numbers must not "dance" when digits or direction change. Numeric columns use
`fontVariantNumeric: "tabular-nums"` (already applied to the shared table body style in
`theme.ts`, and repeated explicitly where a cell is rendered outside it). Combined with
`textAlign: "end"` for amount columns this keeps figures aligned in **both** LTR and RTL.
`tabular-nums` + `start`/`end` alignment is a documented exception to "no physical-looking
alignment" — it is alignment semantics, not direction-specific spacing.

## Checklist for a new page

1. No `marginLeft/marginRight/paddingLeft/paddingRight` (lint will tell you).
2. Directional spacing only through `ms/me/ps/pe` or logical properties.
3. Directional icons flipped from `theme.direction` / `useAppSettings().direction`.
4. Numeric columns: `tabular-nums` + `textAlign: "start" | "end"`.
5. Anything physically pinned that must *not* mirror — leave physical and add a comment
   saying why (this is a legitimate exception, not a violation).
