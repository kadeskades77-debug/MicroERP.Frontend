# Shared Components

Import everything from the barrel: `import { PageShell, PageHeader, TableRegion } from "../../../components";`
(adjust the relative depth). Definitions live in `src/components/`, which is the only place
they may be implemented — features consume, never fork.

## Page structure

| Component | Use when | Key props |
|---|---|---|
| `PageShell` | **Every feature page.** Owns the page container (max-width preset, optional page padding) previously hand-rolled as `<Box sx={{ maxWidth: N }}>`. | `width`: `"narrow" 800` / `"form" 900` / `"detail" 1000` / `"list" 1400` (default) / `"full"`; `maxWidth`; `padding`: `"none"` (default, shell padding comes from `AppLayout`) \| `"page"`; `sx` |
| `PageHeader` | Directly inside `PageShell`, as the page's `h1` region: title, subtitle, breadcrumbs, primary actions. | `title` (required), `subtitle`, `breadcrumbs[]`, `actions`, `variant`: `"page"` \| `"section"` |
| `SectionCard` | A titled block of related content inside a page (forms, detail groups, sub-lists). Replaces ad-hoc `Card + Typography` stacks. | `title`, `titleComponent`, `subtitle`, `action`, `noPadding`, `sx` |
| `StatCard` | Dashboard/KPI tile: icon + label + value + optional subtitle. | `icon`, `label`, `value`, `color`, `lightColor`, `subtitle` |

Canonical page skeleton:

```tsx
<PageShell width="list">
  <PageHeader title={t("…")} breadcrumbs={[…]} actions={<Button …/>} />
  <SectionCard title={t("…")}>{/* content */}</SectionCard>
</PageShell>
```

## Data display

| Component | Use when | Key props |
|---|---|---|
| `TableRegion` | **Every page rendering a data table.** Wraps `TableContainer` and supplies the table region semantics (accessible name via `labelId`/`label`), optional pinned-header scrolling, and the shared sticky horizontal scrollbar (see below). | `labelId` (preferred: id of the visible heading), `label`, `stickyMaxHeight`, `stickyHorizontalScrollbar` (default `true`), `sx` |
| `FilterBar` | A row of filter controls above a list/table. Gives the toolbar grouping semantics and end-aligned actions. | `children`, `actions`, `label` (group accessible name), `sx` |
| `SearchField` | The text input inside a `FilterBar` (or anywhere a single search box is needed). Page keeps all filter semantics. | `value`, `onChange(value)`, `placeholder`, `label`, `sx` |
| `StatusBadge` | Any state/level chip (active, success, warning, danger, info, default). | `label`, `variant`, `size` |
| `DetailRow` | Label/value row on detail pages (caption-style uppercase label + value). | `label`, `value`, `sx` |

### Sticky horizontal scrollbar

Wide tables scroll horizontally inside their region. Once the region's own scrollbar has
scrolled out of reach below the fold, `TableRegion` mirrors it as a bar pinned to the
bottom of the viewport (shared implementation: `StickyHorizontalScrollbar`, rendered by
`TableRegion`). `TableRegion` is the only integration point — feature pages consume it
through the normal table composition and must never instantiate `StickyHorizontalScrollbar`
directly. Existing `TableRegion` call sites inherit the behaviour automatically; no
per-page wiring exists or is needed.

```tsx
import { Table, TableBody, TableHead, TableRow, TableCell } from "@mui/material";

import { TableRegion } from "../../../components";

<TableRegion label={t("…")}>
  <Table>
    <TableHead>{/* header cells */}</TableHead>
    <TableBody>{/* rows */}</TableBody>
  </Table>
</TableRegion>
```

`TableRegion` renders the `TableContainer` itself, so the `Table` goes straight inside it —
never wrap a second scroll container around the region.

Verified props (current source):

| Prop | Default | Effect |
|---|---|---|
| `stickyHorizontalScrollbar` | `true` | Pass `false` to opt one region out and keep only its native scrollbar. |
| `stickyMaxHeight` | unset | Bounds the region to that height and pins its header. This makes the region its own vertical scrollport, and the shared proxy is suppressed for it (internal `sticky` state, derived from `stickyMaxHeight !== undefined`). |
| `labelId` / `label` | unset | Accessible name for the region; a named region also receives `tabIndex={0}` so it is keyboard-focusable. With neither, the region semantics are omitted — the sticky bar still works. |

Regular regions (no `stickyMaxHeight`) page-scroll and can own the shared bar: at most one
proxy exists per page, awarded to the eligible region (horizontally overflowing, partly in
the viewport, its bottom below the fold) nearest the viewport bottom. A sticky,
height-constrained region scrolls within itself, so its native bar never leaves the region's
bottom edge and the proxy stays disabled for it.

Verification status: statically reviewed only (TypeScript, focused ESLint, production build,
design-system audit, plus code inspection of RTL/LTR handling, responsive geometry and
multi-region arbitration). Runtime/browser verification of the pinned bar is **pending**;
the static review is not proof of runtime behaviour.

## States

| Component | Use when | Notes |
|---|---|---|
| `PageLoading` | The page's primary query is loading and there is nothing meaningful to render yet. | `role="status"`, `aria-live="polite"`; `message` override |
| `LoadingSkeleton` | Content-shaped placeholder while data loads (table/form variants). | announces politely via `aria-live` |
| `PageError` | The page's primary query failed. | `message`, `action` (e.g. Retry button) |
| `EmptyState` | The query succeeded but there is nothing to show (no rows, no results). | `icon`, `title` (renders as `h2` by default), `titleComponent`, `description`, `action` |
| `AccessDenied` | The current user lacks the permission the route/section requires. | `action` |
| `FormError` | A form-level (not field-level) error, e.g. server rejection. | `message` or `children`; rendered as an alert with `role="alert"` |

Choose the narrowest one that matches reality: `PageError` (query failed) ≠
`FormError` (submission rejected) ≠ `EmptyState` (no data) ≠ `LoadingSkeleton`
(placeholder) ≠ `PageLoading` (whole page waiting).

## Interaction

| Component | Use when | Key props |
|---|---|---|
| `ConfirmDialog` | Destructive or irreversible action needs confirmation (delete, reject, transfer…). | `open`, `title`, `message`, `itemName`, `confirmLabel`, `confirmColor`, `loading`, `onConfirm`, `onClose` |

Never build a bespoke confirm dialog; `ConfirmDialog` owns the title/description
semantics and the loading state.

## Adoption

`npm run ds:audit` reports per-component file counts and page coverage
(`PageShell`, `PageHeader`, `TableRegion`, `FilterBar`/`SearchField`, shared state
components). Missing coverage is **adoption debt**, not a defect — do not mass-migrate
outside a module-migration phase; new pages must start compliant.
