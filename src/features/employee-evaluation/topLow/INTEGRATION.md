# Top / Low Report — Frontend Integration Contract

Standalone feature implementation for **report 5: Top / Low** of the Employee
Evaluation Reports suite. This folder is fully self-contained: it owns its API
functions, query keys, hooks, localization, and UI. It does **not** edit any
shared file.

## Component

- **Export:** `export default function TopLowReport(props: TopLowReportProps)`
  from `src/features/employee-evaluation/topLow/TopLowReport.tsx`
- **Import:** `import TopLowReport from "../topLow/TopLowReport";` (adjust the
  relative path from the host page).

### Props (exact TS types)

```ts
export interface TopLowPeriodFilter {
  period: EvaluationReportPeriod; // shared enum: 1 Monthly, 2 Quarterly, 3 HalfYearly, 4 Yearly
  year: number;
  month?: number;    // required when period === Monthly
  quarter?: number;  // required when period === Quarterly
  halfYear?: number; // required when period === HalfYearly
}

export interface TopLowReportProps {
  appliedPeriod: TopLowPeriodFilter | null;
  appliedDepartmentId?: number | null; // null/undefined = All Departments
}
```

- Types live in `./types` (`TopLowPeriodFilter`, `TopLowReportProps`,
  `TopLowRankingItem`, `TopLowFilterParams`, `TopLowRankingParams`,
  `TopLowView`, `TopLowExportKind`).
- The host supplies only a **closed** period (validated upstream, e.g. via
  `useClosedPeriodScope`); this component performs no period validation and
  has **no** period/department filter UI.

### Period representation per period type

| period        | required fields        | optional fields sent |
| ------------- | ---------------------- | -------------------- |
| Monthly (1)   | `period`, `year`, `month` | —                  |
| Quarterly (2) | `period`, `year`, `quarter` | —                |
| HalfYearly (3)| `period`, `year`, `halfYear` | —               |
| Yearly (4)    | `period`, `year`       | —                    |

Optional query params are **omitted entirely** when not applicable (no empty
strings). `departmentId` is omitted for All Departments.

### Behavior

- **`appliedPeriod === null`:** no network requests; renders an informative
  localized empty state (`noPeriod`).
- **Prop changes (period/department) and count changes** are part of the
  react-query keys → automatic refetch, no Apply required.
- **Internal state (component lifetime only):** `count` (1–20, default 5) and
  `view` (`"both"` initially, then `"top" | "low"`). Both reset only on
  unmount. The radio group starts with **no radio selected**; selecting Top/Low
  filters the visible list+chart without touching count/period/department and
  closes any open employee Dialog.
- **Loading / empty / error:** skeleton, localized `EmptyState`, and
  `Alert` — error text prefers the backend `message` (HTTP error payload or
  `ApiResult.success === false`), else a generic localized message.
- **Score formatting:** single formatter `formatTopLowScore(value)` =
  `value.toFixed(2)` (backend already rounds to 2 dp; never uses
  `formatScore`/1 dp).
- **Ranking order** is exactly the backend order (Top descending, Low
  ascending; tie-break by name then EmployeeId) — never re-sorted client-side.
- **Charts:** one horizontal recharts `BarChart` per visible list; y-axis
  label `#<rank> <name>` so rank 1 renders at top; score shown on x-axis,
  tooltip, and aria-label; bars are focusable (`tabIndex`/`role="button"`,
  Enter/Space) and open the employee Dialog on click/keyboard.
- **Dialog fields:** employee name, employee number (`employeeId`),
  department (localized), final score (`formatTopLowScore`), rank, and the
  applied period (localized, e.g. `Quarterly Q2 2026`).

## API (owned by this feature — do not reuse shared API modules)

| Function (in `topLowApi.ts`)     | Endpoint                                                 |
| -------------------------------- | -------------------------------------------------------- |
| `getTopLowRanking(params)`       | `GET /employee-evaluations/top-low/ranking`               |
| `getTopLowSingleExcel(params, lang)` | `GET /employee-evaluations/top-low/export/excel`      |
| `getTopLowCombinedExcel(params, lang)` | `GET /employee-evaluations/top-low/export/excel/combined` |

All calls go through the shared `apiClient` (bearer-token interceptor +
`VITE_API_BASE_URL` base URL). Ranking returns
`ApiResult<TopLowRankingItem[]>`; Excel endpoints return a `Blob`
(`responseType: "blob"`).

Query params (numbers as numerics): `type` (1 Top / 2 Low, ranking + single
Excel only), `period`, `year`, `month?`, `quarter?`, `halfYear?`,
`departmentId?`, `count?`, plus `lang` ("en"|"ar") on exports. The combined
endpoint omits `type` (backend builds Top + Low sheets from one filter).

### Query keys

`topLowKeys` in `topLowQueryKeys.ts`:

```ts
topLowKeys.all                // ["employeeEvaluation", "topLow"]
topLowKeys.ranking(params)    // [...all, "ranking", params] — params include
                              // type/period/year/month/quarter/halfYear/
                              // departmentId/count, or null when disabled
```

Hook: `useTopLowRanking(params | null, options?)` in `hooks.ts` — disabled
when `params === null`.

## Excel exports (`topLowExport.ts`)

- `downloadTopLowExcel(kind: "top" | "low" | "combined", params, lang)`
  fetches the blob with **exactly** the on-screen filter (parity guaranteed)
  and downloads via shared `triggerDownload` + `sanitizeFilename`.
- Filenames (ASCII, backend-mirrored label): `Top-Evaluations-<label>.xlsx`,
  `Low-Evaluations-<label>.xlsx`, `Top-Low-Evaluations-<label>.xlsx` where
  `<label>` = `2026-Quarterly-Q2`, `2026-Monthly-3`,
  `2026-HalfYearly-1`, or `2026`.
- Buttons: view=both → Export Top + Export Low + Export Combined; view=top →
  Top only; view=low → Low only. Disabled while exporting; success/failure
  snackbars via `useSnackbar` (`isAxiosError` → show string payload when
  available).
- **Permission:** buttons render only when
  `hasPermission(currentUser?.permissions, permissions.employeeEvaluation.export)`.
  The ranking queries themselves are not permission-gated (the host page gates
  View).

## Localization (isolated — no shared i18n edits)

- `topLowTranslations.ts` exports `topLowDictionaries` (`en`/`ar` nested
  objects) and `useTopLowTranslation()` → `{ t, language }`, reading language
  from `useAppSettings()`. Logic mirrors `src/app/i18n/useTranslation.ts`
  (nested lookup + `{param}` interpolation) against the local dictionary.
- Arabic is RTL: logical CSS only (MUI RTL handled app-wide by the stylis
  plugin); employee names are never translated; department names go through
  shared `getLocalizedName`.

## Provider / context dependencies

- React Query `QueryClientProvider` (host app root)
- `AppSettingsProvider` (language/direction)
- `SnackbarProvider` (export + error snackbars)
- auth store (`useAuthStore`) for export permission
- MUI theme (light/dark via `useTheme()` — no hardcoded colors)

## Files

| File                          | Purpose                                   |
| ----------------------------- | ----------------------------------------- |
| `types.ts`                    | Props/filter/item types                   |
| `topLowQueryKeys.ts`          | Isolated react-query keys                 |
| `topLowApi.ts`                | API functions (apiClient)                 |
| `topLowExport.ts`             | Score formatter, filenames, Excel download |
| `hooks.ts`                    | `useTopLowRanking`                        |
| `topLowTranslations.ts`       | Isolated en/ar dictionary + `t()`         |
| `TopLowReport.tsx`            | Main component (default export)           |
| `TopLowList.tsx`              | Ranked table (Rank/Name/Number/Dept/Score) |
| `TopLowChart.tsx`             | Horizontal bar chart (clickable/keyboard) |
| `TopLowEmployeeDialog.tsx`    | Employee details dialog                   |
| `INTEGRATION.md`              | This document                             |

## Integration ownership

Integration into `EmployeeEvaluationReportsPage.tsx` (rendering
`<TopLowReport appliedPeriod={...} appliedDepartmentId={...} />` inside the
report layout) is owned by **Window 1** and must NOT be done from this
feature. This folder must remain import-compatible but unreferenced until
that window wires it in.

## Backend contract (already implemented — do not invent other shapes)

- `GET api/employee-evaluations/top-low/ranking` →
  `Result<List<TopLowRankingItemDto>>` (permission `HR.EmployeeEvaluation.View`)
- `GET api/employee-evaluations/top-low/export/excel` (permission
  `HR.EmployeeEvaluation.Export`)
- `GET api/employee-evaluations/top-low/export/excel/combined` (permission
  `HR.EmployeeEvaluation.Export`)
- `TopLowRankingItemDto`: `{ employeeId, employeeName, departmentId,
  departmentName, departmentNameAr, score, rank, type }`
- Enums: `EvaluationRankingType` (Top=1, Low=2), `EvaluationReportPeriod`
  (Monthly=1, Quarterly=2, HalfYearly=3, Yearly=4) — imported read-only from
  the shared `types/employeeEvaluation.types`.
