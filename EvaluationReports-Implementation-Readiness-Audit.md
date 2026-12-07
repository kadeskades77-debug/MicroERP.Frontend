# Evaluation Reports — Implementation Readiness Audit

**Scope:** Employee Evaluation → Evaluation Reports only (read-only; frontend + directly serving backend contracts)
**Preceding report:** `EvaluationReports-Strict-Audit-Report.md` (page behavior audit — findings reused, not redone)
**Verdict:** READINESS AUDIT COMPLETE — implementation NOT started; authorization pending

---

## A. Existing Capabilities (verified with evidence)

### A1. Backend endpoints serving reports

All in `Micro ERP\Micro ERP\Controllers\EmployeeEvaluations\`:

| Endpoint | Request | Response | Permission | Evidence |
|---|---|---|---|---|
| GET `api/employee-evaluations/statistics?year&month` | `int year, int month` (required) | `Result<EmployeeEvaluationStatisticsDto>` | View | `EmployeeEvaluationQueriesController.cs:53–68` |
| GET `api/employee-evaluations/` (paged rows) | `EmployeeEvaluationFilterDto` `[FromQuery]` | `Result<PagedResult<EmployeeEvaluationListDto>>` | View | `:74–87` |
| GET `api/employee-evaluations/ranking` | `EvaluationRankingFilterDto` `[FromQuery]` | `Result<List<EmployeeEvaluationRankingDto>>` | View | `:120–133` |
| GET `api/employee-evaluations/export/excel` | `EmployeeEvaluationExcelFilterDto` | xlsx `byte[]` | Export | `:140–173` |
| GET `api/employee-evaluations/employee/export/excel` | `EmployeeEvaluationHistoryExcelFilterDto` | file + employee name | Export | `:180–226` |
| GET `api/employee-evaluations/employee/monthly/export/excel` | `EmployeeMonthlyEvaluationExcelFilterDto` | file + employee name | Export | `:232–276` |
| GET `api/employee-evaluations/department/{id}/export/excel` | route id + `DepartmentEvaluationExcelFilterDto` | xlsx `byte[]` | Export | `:283–317` |
| GET `api/employee-evaluations/periods/latest-closed` | — | `Result<EvaluationPeriodDto>` | View | `EvaluationPeriodsController.cs:63–74` |
| GET `api/employee-evaluations/periods` | — | `Result<List<EvaluationPeriodDto>>` (all statuses) | View | `:79–90` |

No other report endpoints exist (`EmployeeEvaluationsController.cs` = CRUD only; self-evaluation/templates controllers out of scope).

### A2. Key DTOs (verified)

- `EmployeeEvaluationExcelFilterDto`: `Year, Period, Month?, Quarter?, HalfYear?, DepartmentId?, Status?` (`…ExcelFilterDto.cs:7–19`).
- `EmployeeEvaluationHistoryExcelFilterDto`: `EmployeeId, Year?, Period=Monthly, Quarter?, HalfYear?` — **no Month** (`:8–17`).
- `EmployeeMonthlyEvaluationExcelFilterDto`: `EmployeeId, Year?, Month` (`:7–11`).
- `DepartmentEvaluationExcelFilterDto`: `DepartmentId, Year, Period=Monthly, Month?, Quarter?, Status` — **Status non-nullable, no HalfYear** (`:7–17`).
- `EvaluationRankingFilterDto`: `Type, RankingCount?, DepartmentId?, Year?, Month?, GroupByDepartment` (`EvaluationRankingFilterDto.cs:9–19`, verified).
- `EmployeeEvaluationFilterDto` (only generic row query): `EmployeeId?, EvaluatorId?, TemplateId?, Year?, Month?, Status?, FinalRate?, PageNumber=1, PageSize=20` — **no DepartmentId, no Period/Quarter/HalfYear** (`EmployeeEvaluationFilterDto.cs:7–23`, verified).
- `EmployeeEvaluationRankingDto`: `EmployeeId, EmployeeName, dept ids/names, Year, Month, TemplateName, TotalScore, FinalRate, Status, Type, Rank` (`:9–34`).
- `EvaluationPeriodDto`: `Id, Name, StartDate, EndDate, Status, IsActive` (`:7–12`).

### A3. Server-side filtering, closed periods, pagination

- **Filtering is server-side** on all report endpoints (SQL predicates + in-memory `FilterByReportPeriod`, `EmployeeEvaluationQueries.cs:1475–1540`).
- **Closed period is a client-side convention only.** No report endpoint checks `EvaluationPeriodStatus`. Latest-closed logic exists solely in `EvaluationPeriodService.GetLatestClosedAsync` (`EvaluationPeriodService.cs:739–759`: `Status == Closed` ordered by `StartDate` desc) and is called only by `GET /periods/latest-closed` — not by statistics/ranking/Excel (`EmployeeEvaluationQueries.cs:301–736`, no status references). Open/future periods CAN be sent by any client.
- **Latest-closed automatic selection EXISTS** on the frontend: page resolves it once and feeds `scopeYear/scopeMonth` to statistics + ranking (`EmployeeEvaluationReportsPage.tsx:196–212`).
- **Pagination:** paged list = `PageNumber/PageSize` (max 100) + `TotalCount` (`EmployeeEvaluationQueries.cs:2119–2139`, `:43–70`). Ranking = unbounded in-memory then `Take(RankingCount)` (`:476–487`). **All 4 Excel endpoints return ALL matching records** (`ToListAsync()` with no cap, `:815–817`, `:958–960`, `:1111–1113`).

### A4. Row retrieval for on-screen display

- **JSON row endpoints that exist:** (1) `GET /ranking` — real report rows; (2) `GET /` paged — generic evaluation list (no DepartmentId, no report-period semantics).
- **Excel row data is file-only** — `GetForExcelAsync`/`GetDepartmentForExcelAsync`/etc. are never exposed as JSON (`EmployeeEvaluationExcelExportService.cs:29–238` wraps them into xlsx).
- **No dedicated report row-query endpoint exists** for All Employees, History, or Department tabs (confirmed: no such route in any in-scope controller).

### A5. Frontend data path (page + directly used deps)

- Page hooks/API: `useEmployeeEvaluationStatistics`, `useEmployeeEvaluationRanking`, `useLatestClosedEvaluationPeriod`, `useEmployeeLookup`, `useDepartmentLookup`, and the 4 `export*Excel` API functions via `exportEvaluationReports.ts`.
- `useEmployeeEvaluations(filter)` exists → `getEmployeeEvaluationPaged(filter)` (`useEmployeeEvaluations.ts:7–15`) — **the only existing row-query hook in the feature.**
- Query keys (`query-keys.ts`): list `["employeeEvaluation","list",filter]` (:5–7), statistics `["employeeEvaluation","statistics",year,month]` (:10–11), ranking `["employeeEvaluation","ranking",filter]` (:12–19 — whole filter object, so applied-filter changes auto-refetch), period `evaluationPeriodKeys.latestClosed()` (`useLatestClosedEvaluationPeriod.ts:10`).
- Draft/Applied: all filter state is local `useState` (`EmployeeEvaluationReportsPage.tsx:159–182`) with all consumers in-file (`:280–359`) → implementable locally (prior audit §5, re-verified).
- i18n: **`common.apply` exists** — `"Apply"` / `"تطبيق"` (`src/app/i18n/translations.ts:76`, `:4129`). `evaluationReports.*` keys exist for all current controls but none for Apply.

### A6. Ranking behavior (Top/Low)

Implementation: `EmployeeEvaluationQueries.GetRankingAsync` (`EmployeeEvaluationQueries.cs:301–630`, pure inline LINQ on `IApplicationDbContext`).

- **Top AND Low:** `EvaluationRankingType { Top=1, Low=2 }`, `Enum.IsDefined` gate (`:313–320`), both branches (`:476–487`).
- **Department:** optional `DepartmentId` (validated, `:366–381`; filters `Employee.DepartmentId` `:421–429`); **All Departments = omit the field**. `GroupByDepartment:true` gives per-department Top/Low (`:543–625`) but is **mutually exclusive** with `DepartmentId` (`:383–389`).
- **Count 3/5/7:** `RankingCount` free `int?`, default 1 (`:322–323`), bounds 1–100 (`:325–339`) → **3/5/7 all pass**.
- **Period:** optional `Year`/`Month` on `Period.StartDate`; omitted ⇒ **all periods ranked**; format-only validation (`:341–364`); **no closed check**; no quarter/half-year params (evaluations are one-per-month, `:407–418`).
- **Ties:** `Order[ByDescending|By](TotalScore).ThenBy(EmployeeName)` (`:476–487`) → alphabetical tie-break, strict consecutive `Rank = index+1` (`:534–535`), no shared ranks.
- **Missing scores:** employees without `Submitted|Approved` evaluation are silently excluded (`:394–399`); never ranked last/zeroed.
- **Shared scope with statistics:** identical `Period.StartDate.Year/Month` predicate (`:645–649` vs `:647–649`), neither checks period status — same model, same lack of enforcement.

### A7. Confirmed backend defects relevant to reports

1. **History export period filter is inert (argument swap):** `FilterByReportPeriod(source, period, month, quarter)` (`EmployeeEvaluationQueries.cs:1474–1479`) is called as `(…, filter.Period, filter.Quarter, filter.HalfYear)` (`:966–971`) — `month` receives Quarter, `quarter` receives HalfYear (always null in UI). Net effect: history export returns the **whole year** regardless of period. Correct call pattern exists at `:824–828`.
2. **HalfYear never filters:** `FilterByReportPeriod` returns `source` unchanged for HalfYearly/Yearly (`:1493–1497`); `HalfYear` is used only for the export filename (controller `:336–338`).
3. **Department export `Status` non-nullable:** always applied (`:1106–1109`); omitted ⇒ enum default, not "All". Frontend currently masks this by mapping empty → `Approved` (`EmployeeEvaluationReportsPage.tsx:350`) while the UI shows "All" (`:733`).

---

## B. Missing Capabilities (only what the approved requirements need)

1. **No report row endpoints** for All Employees and Department tabs (and no period/quarter/halfYear/department filters on the generic row query) → on-screen result tables for those tabs cannot be fully served by existing contracts.
2. **No Draft/Applied filter state, no Apply button, no filter-driven result tables, controls at page bottom** → all frontend (page file only for state/Apply/move; tables need data sources).
3. **No server-side closed-period enforcement** on any report input (client-trusted today).
4. **History export period filtering broken** (arg swap) and **HalfYear filtering unsupported** — backend defects if those subdivisions must actually filter.
5. **No i18n gap** — `common.apply` already exists (only an optional nicer `evaluationReports.apply` key).

---

## C. Feasibility Matrix

| # | Requirement | Classification | Evidence / note |
|---|---|---|---|
| A1 | Auto-select latest closed period on open | **EXISTS** | `GET /periods/latest-closed` + page `:196–212` |
| A2 | User selects any other closed period | **EXISTS WITH LIMITATIONS** | `GET /periods` returns all statuses (`EvaluationPeriodsController.cs:79–90`); UI must filter client-side to `Status == Closed`; no server guard |
| A3 | Never offer open/future periods | **EXISTS WITH LIMITATIONS** | enforceable client-side via `EvaluationPeriodDto.Status`; backend does not reject non-closed inputs |
| A4 | Closed rule applied to all tabs incl. Top/Low | **EXISTS WITH LIMITATIONS** | frontend supplies year/month from closed periods to all queries; server never validates |
| A5 | Subdivisions follow actual period model / supported backend | **EXISTS WITH LIMITATIONS** | Excel All: Month/Quarter yes, **HalfYear inert**; Dept: Month/Quarter yes, no HalfYear; History: Quarter broken, HalfYear inert; Ranking: **Month only** — no quarter/half |
| B1 | Tab: All Employees — display result rows | **BACKEND CHANGE REQUIRED** (full parity) / partial via paged list | no dept/period/quarter/halfYear in `EmployeeEvaluationFilterDto.cs:7–23`; paged list could show Year/Month/Status-filtered rows only |
| B2 | Tab: Employee History — display result rows | **EXISTS WITH LIMITATIONS** | paged list supports `EmployeeId + Year (+Month + Status)`; no Period/Quarter/HalfYear filtering |
| B3 | Tab: Employee Monthly — display result rows | **EXISTS** | paged list `EmployeeId + Year + Month (+Status=Approved)` matches monthly semantics |
| B4 | Tab: Department — display result rows | **BACKEND CHANGE REQUIRED** | no `departmentId` in any row contract (Excel-only DTOs) |
| B5 | Tab: Top/Low — display result rows | **EXISTS** | `GET /ranking` returns JSON rows |
| C1 | Top/Low selection | **EXISTS** | enum + branches (`EmployeeEvaluationQueries.cs:313–320`, `:476`, `:558`) |
| C2 | Department incl. All Departments | **EXISTS** | optional `DepartmentId`; All = omitted (`:421–429`); note `GroupByDepartment` mutually exclusive (`:383–389`) |
| C3 | Closed-period selection on Top/Low | **EXISTS WITH LIMITATIONS** | year/month accepted; closed enforced only by frontend convention |
| C4 | Supported period subdivision on Top/Low | **EXISTS WITH LIMITATIONS (monthly)** / **BACKEND CHANGE REQUIRED** for quarter/half/yearly | `EvaluationRankingFilterDto.cs:15–17` has only Year/Month |
| C5 | Configurable count 3/5/7 | **EXISTS** | free `int?` bounded 1–100 (`:322–339`) |
| C6 | No business-logic changes to ranking backend | **EXISTS WITH LIMITATIONS** | core requirements work as-is; subdivision beyond monthly and closed-enforcement would need backend work |
| D1–D6 | Draft Filters + Apply commits → Applied; results AND Excel use Applied; post-Apply edits inert until re-Apply; consistent across tabs | **FRONTEND CHANGE REQUIRED** | all state/consumers in `EmployeeEvaluationReportsPage.tsx` (`:159–182`, `:280–359`); implementable in-file (prior audit §5) |
| E1 | Backend retrieves all matching rows for on-screen display | **EXISTS WITH LIMITATIONS** | ranking unbounded; paged list capped at 100/page + `TotalCount`; **no row endpoint for All/Department tabs** |
| E2 | Excel returns all matching records (no pagination) | **EXISTS** | all 4 Excel endpoints unbounded `ToListAsync()` |
| E3 | Same filters ⇒ identical page/Excel results | **UNVERIFIED — server behavior** | same DTO does not guarantee identical sets: Excel applies hard-coded `Approved` on history/monthly (`:939–943`, `:222`) and status default on department (`:1106–1109`); page row queries would not — must be reconciled by contract choice |
| F | Apply label / report control translations | **EXISTS** | `common.apply` (`translations.ts:76`, `:4129`) |

---

## D. Exact File Impact (future implementation phase)

### Frontend — required
1. `src/features/employee-evaluation/pages/EmployeeEvaluationReportsPage.tsx` — draft/applied state, Apply button, move filters+Excel to top, result tables for tabs backed by existing queries, retarget `handleExport*` to Applied state, wire ranking tab (Top/Low/dept/count controls).

### Frontend — required ONLY if backend row endpoints are added (see E)
2. `src/features/employee-evaluation/api/employeeEvaluationApi.ts` — new row-query functions.
3. `src/features/employee-evaluation/types/employeeEvaluation.types.ts` — new/extended row-query DTO types.
4. `src/features/employee-evaluation/query-keys.ts` — new key entry (existing keys already suffice for current queries).

### Frontend — optional
5. `src/app/i18n/translations.ts` — only if adding `evaluationReports.apply`; unnecessary if reusing `common.apply`.

### Backend — required only for All/Department row display and/or subdivision/defect fixes
6. `Micro ERP\Micro ERP\Controllers\EmployeeEvaluations\EmployeeEvaluationQueriesController.cs` — new row route(s) / extended list binding.
7. `Application\Features\EmployeeEvaluations\Queries\IEmployeeEvaluationQueries.cs` + `EmployeeEvaluationQueries.cs` — row query impl; also the site of fixes: history arg swap (`:966–971`), HalfYear filtering (`:1493–1497`).
8. `Application\Features\EmployeeEvaluations\DTOs\EmployeeEvaluationDto\EmployeeEvaluationFilterDto.cs` — add `DepartmentId`/`Period`/`Quarter`/`HalfYear`, or a new report-row DTO file alongside it.

### Translation/resource files
- None mandatory (`common.apply` exists).

---

## E. Implementation Recommendation (smallest safe plan)

**Phase 1 — frontend-only, no backend dependency (independent, shippable):**
1. Draft/Applied filter state + explicit Apply (reuse `common.apply`) + Excel reads Applied — page file only.
2. Move filters + Excel (+ Apply) to top above analytics — page file only.
3. Top/Low as a real 5th tab using existing `GET /ranking`: Top/Low, department incl. All, closed-period (from closed-period list), month subdivision, count 3/5/7 — all parameters already supported.
4. Employee Monthly tab result rows via existing `useEmployeeEvaluations` (`EmployeeId+Year+Month+Status`) — query keys already include the filter object.
5. Employee History tab result rows via paged list with `EmployeeId+Year` — documented limitation: no period subdivision filtering on-screen.

**Phase 2 — requires backend work first (do not start frontend table work for these tabs until contracts exist):**
6. All Employees rows (needs DepartmentId/Period/Quarter/HalfYear on a row query) and Department rows (needs `departmentId` row query) — backend DTO + query + route first, then frontend api/types/keys/page.
7. Optional backend fixes: history export arg swap, HalfYear filtering, department status "All" semantics — each is a business-behavior change needing approval (defect fixes, not feature work).

**Phase 3 — policy decisions (see F):** server-side closed-period enforcement; tie/unevaluated semantics; ranking subdivisions beyond monthly.

**Independence:** Phase 1 items are mutually independent of backend work and of each other (except Apply/state, which is one edit). Phase 2 items depend on backend contracts. Phase 3 depends on product answers.

---

## F. Open Product Questions (genuinely undecided)

1. **Closed-period enforcement:** must the server *reject* non-closed period inputs, or is frontend-only scoping acceptable? (Today: client-trusted.)
2. **Ranking ties:** is alphabetical tie-break intended, and should tied employees share a rank? (Code: alphabetical, strict consecutive ranks — `EmployeeEvaluationQueries.cs:476–487`, `:534–535`.)
3. **Low list & unevaluated employees:** should employees with no Submitted/Approved evaluation appear (e.g., last), or stay excluded? (Code: silently excluded, `:394–399`.)
4. **Ranking subdivision semantics beyond monthly:** no backend path supports quarter/half-year/yearly ranking — if required, what is the aggregation rule (sum/average of monthly scores)? Requirement says "supported period subdivision" — confirm Top/Low is **monthly-only** to avoid inventing combinations.
5. **Grouped ranking count:** with `groupByDepartment`, `RankingCount` applies **per department** (`:555–567`) — confirm this is the intended meaning of "result count 3/5/7" (or restrict the tab to non-grouped mode).
6. **History export defect:** is fixing the inert period filter (arg swap) in scope of this feature, or a separate defect ticket? Same question for HalfYear never filtering.
7. **On-screen result scope for All/Department tabs:** accept a reduced paged-list approximation, or wait for proper backend row endpoints? (Determines whether Phase 2 is mandatory for "report results displayed" acceptance.)

---

## Scope Compliance Statement

- Read-only throughout; no files modified, no tests/builds/git operations.
- Previous report `EvaluationReports-Strict-Audit-Report.md` preserved untouched.
- Inspected only: the 2 previously permitted page files (re-verification), the report-specific frontend api/types/hooks/query-keys/lookup/period files listed in agent scopes, `src/app/i18n/translations.ts` (key grep only), and the backend controllers/queries/DTOs/period-service symbols listed in agent scopes.
- `OUT OF SCOPE — broader dependency not inspected.`: `EmployeeEvaluation.TotalScore` entity nullability, persistence configurations, Excel export service internals beyond the wrap point, evaluation CRUD/approval flows, dashboard, all other modules.

**STOP — awaiting explicit implementation authorization.**
