# Accessibility

These rules are already implemented by the theme and shared components — this document
says what to rely on and what feature code must still do.

## 44px target size

`targetSizes.touch = 44` (with `pointer: 32`, `minGap: 8`).

- **`MuiButtonBase` override** — every control derived from ButtonBase (Button, IconButton,
  ListItemButton, MenuItem, Tab, Checkbox, Radio, Switch, PaginationItem …) gets an
  invisible `::after` hit area of `max(100%, 44px)` centred with `inset/margin: auto`.
  Visual density is unchanged; compact table actions still look compact but stay
  comfortably tappable, identically in LTR and RTL.
- **`MuiCheckbox` / `MuiRadio`** — `minWidth/minHeight: 44`.
- Shell controls (TopBar, Sidebar) and the login submit button import
  `targetSizes.touch` explicitly instead of hard-coding `44`.

Feature code: do not shrink interactive controls below these values, and do not
hand-roll hit-area hacks — extend the theme override instead (foundation change, not a
page change).

## Focus ring

`focusRing = { width: 2, offset: 2, color: { light: indigo.600, dark: white } }`,
applied globally (`:focus-visible` outline and MUI `focusVisible` state) and reused by
`src/app/layouts/shellLayout.ts`.

- Never remove outlines (`outline: "none"`) in feature code.
- Custom interactive elements must be real focusable elements (`button`, `a`, `input`)
  rather than clickable `div`s, so the ring appears for free.

## Labels & accessible names

| Element | Requirement |
|---|---|
| Search input | `SearchField` `label` (falls back to `placeholder`) |
| Filter toolbar | `FilterBar` `label` — exposes the toolbar as a named `group` |
| Data table | `TableRegion` `labelId` (preferred: id of the visible heading) or `label` — names the region |
| Page heading | `PageHeader` renders the page `h1`; `EmptyState` titles default to `h2` so heading order stays valid (`titleComponent` to override when nested) |
| Icon-only buttons | always pass an accessible name (`aria-label` or `Tooltip` + label) |
| Landmarks | app shell supplies skip-to-content link, `header`/`nav`/`main` — do not duplicate them per page |

## Dialog descriptions

Destructive/confirm dialogs must describe **what will happen** and, where relevant, name
the object:

- use `ConfirmDialog` — it wires `DialogTitle` + `DialogContentText` and owns the
  loading/disabled state;
- pass `itemName` so the confirmation names the entity being changed;
- long-form dialogs (`ProfilePhotoEditorDialog`, feature dialogs) must keep a
  `DialogContentText`/`id`-linked description (`aria-describedby`).

## Error semantics

| Situation | Component | Semantics |
|---|---|---|
| Page/query failed | `PageError` | alert with optional recovery `action` |
| Form submission rejected | `FormError` | `role="alert"` alert at form level |
| Field invalid | MUI `FormHelperText` with `error` | `aria-describedby` linkage from the field |
| Permission denied | `AccessDenied` | rendered as an `EmptyState` (heading + description) |
| Transient success/failure | Snackbar provider | polite announcement, direction-aware anchor |

Never signal state by colour alone: pair `status` colours with an icon or text
(`StatusBadge` variants already do).

## Live regions

- `PageLoading` and `LoadingSkeleton` render `aria-live="polite"` (plus `role="status"`
  on `PageLoading`) so loading state is announced without stealing focus.
- `AppLayout` keeps a visually-hidden `aria-live="polite" aria-atomic="true"` span for
  route-change announcements, and a skip-to-content link that becomes visible on focus.
- New async UI that changes content in place (infinite scroll, live filters) should add
  a polite announcement of its own — reuse these patterns rather than `aria-busy` alone.

## Reduced motion

The theme disables transitions/animations under `@media (prefers-reduced-motion: reduce)`
for the shell, drawers, menus and tooltips; charts and animated pages check it explicitly:

```tsx
const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
// → pass to recharts animationDuration={reduceMotion ? 0 : …} / isAnimationActive
```

Any new animation (chart, skeleton pulse, custom transition) must honour the same query.

## Definition of done (per page)

1. One `h1` (from `PageHeader`), headings in order.
2. All interactive controls reachable by keyboard, visible focus, ≥44px hit area.
3. Tables named via `TableRegion`; filters named via `FilterBar`/`SearchField`.
4. Loading/empty/error states from the shared state components (they already carry the
   right roles).
5. Errors announced (`role="alert"` / live region), not just coloured.
6. Animations respect `prefers-reduced-motion`.
