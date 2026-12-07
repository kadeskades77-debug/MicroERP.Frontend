# EvaluationReports — Strict Audit Report

**Scope:** Employee Evaluation → Evaluation Reports page (read-only audit)
**Verdict:** AUDIT COMPLETE WITH SCOPE LIMITATIONS

---

## 1. Exact Permitted File List

Only these two files were opened:

1. `src/features/employee-evaluation/pages/EmployeeEvaluationReportsPage.tsx` (831 lines) — the page implementation.
2. `src/features/employee-evaluation/utils/exportEvaluationReports.ts` (73 lines) — the page's Excel export helper.

File list was established via two narrowly targeted filename globs (`**/*EvaluationReport*`, `src/features/employee-evaluation/{pages,utils}/*`). No other file was opened.

## 2. Confirmation

No external files were opened or searched. No repository-wide search, no other Employee Evaluation page, no Dashboard, no hooks/services/API/types/components/i18n files, no backend, no Git operations. All import statements were read as names only. Every external dependency encountered is recorded in §10 as `OUT OF SCOPE — external implementation not inspected.`

---

## 3. Agent 1 Findings — Filters and Page Rendering

**Filter fields (per tab, all `useState` in the page file):**

| Tab | State variables (lines) | Controls (lines) |
|---|---|---|
| 0 All Employees | `allYear`…`allStatus` (159–165) | 532, 538, 547, 556, 565, 573, 580 |
| 1 Employee History | `historyEmployeeId`…`historyHalfYear` (167–171) | 604, 611, 618, 627, 636 |
| 2 Employee Monthly | `monthlyEmployeeId`…`monthlyMonth` (173–175) | 659, 666, 672 |
| 3 Department | `deptDepartmentId`…`deptStatus` (177–182) | 693, 700, 706, 715, 724, 732 |

- **Filter state model:** single-state, directly applied. Every `onChange` calls its setter immediately (e.g. `:532`, `:604`, `:666`, `:732`). No draft state, no applied state, no Apply/Reset, no debounce anywhere in the file.
- **Do filter changes affect displayed data?** **No.** Filter state is consumed **only** by the four export handlers (`:280–300`, `:302–320`, `:322–338`, `:340–359`). No query/hook receives any filter value. The only data hooks — `useLatestClosedEvaluationPeriod` (`:196`), `useEmployeeEvaluationStatistics(scopeYear, scopeMonth, …)` (`:210`), `useEmployeeEvaluationRanking(…)` (`:213`, `:223`) — are scoped to the **latest closed evaluation period** derived at `:196–208`, independent of all filter state.
- **Separate applied-filter state:** does not exist.
- **How results render:** analytics block `:390–508` (statistics cards `:404–468`, Top/Low ranking tables via `RankingTable` `:471–507`, component `:758–831`, `RANKING_COUNT = 5` at `:102`). The four tab panels (`:524–746`) contain **only** a description `Typography` + `FilterBar` + export button — **no results table, no totals row, no pagination, no sorting controls exist for any report tab**.
- **Summaries/totals** (`:410–414`, `:439–443`) depend on `statisticsQuery` → `scopeYear/scopeMonth` — **not** on filters.
- **Filter section location:** **bottom of the returned tree**, inside the `Card` at `:510`, below the analytics `Box` (`:390–508`) and the Tabs row (`:511–522`): tab 0 `:529–592`, tab 1 `:601–647`, tab 2 `:656–681`, tab 3 `:690–744`.

**Problems:** (1) filters affect only Excel, misleadingly implying live filtering; (2) no draft/applied split; (3) no on-screen results derived from filters; (4) analytics ignore filters entirely; (5) no results table/pagination/sorting; (6) hidden export default `deptStatus → Approved` (`:350`) contradicts UI "All" (`:733`); (7) stale conditional sub-filters (`allMonth` etc.) survive period changes.

**Minimal recommended changes:** add per-tab applied-filter snapshot committed by an explicit Apply button; read applied state in `handleExport*`; render results from the same applied snapshot (or relabel section "Export filters" if results are out of product scope).

## 4. Agent 2 Findings — Excel Export

- **Where rendered:** Excel button is the **last child of each tab's `FilterBar`**, right-aligned in a `Box` with `marginInlineStart: { xs: 0, sm: "auto" }` — tab 0 `:587–591`, tab 1 `:642–646`, tab 2 `:676–680`, tab 3 `:739–743`. All sit **below** the analytics section (`:390–508`).
- **Trigger chain:** button → local `handleExport*` (`:280`, `:302`, `:322`, `:340`) → util `handleExport*Employees/History/Monthly/Department` (`exportEvaluationReports.ts:41`, `:49`, `:57`, `:66`) → API fn (`:44`, `:52`, `:60`, `:70`) → `triggerDownload(blob, <name>.xlsx)` (`:46`, `:54`, `:63`, `:72`).
- **Filter values passed:** built inside each handler from the **live `useState` values** — e.g. `handleExportAll` reads `allYear`, `allPeriod`, `allMonth`, `allQuarter`, `allHalfYear`, `allDepartmentId`, `allStatus` (`:284–292`); history `:306–312`; monthly `:326–330`; dept `:344–351`.
- **Live vs applied:** there is no applied-filter state; export always uses current live state. Gating: `disabled={exporting || !canExport}` plus required-selection guards (`:643`, `:677`, `:740`); shared `exporting` flag (`:157`).
- **Page path vs export path:** the page derives **no** displayed report rows at all, so parity cannot be compared on-screen. The page's only tables (rankings) use `periodScope` (latest closed period, `:196–232`) while exports use tab filters — **different inputs and different functions**.
- **`exportEvaluationReports.ts`:** performs **no client-side filtering and no column mapping** — it passes the DTO verbatim to API functions and builds download filenames only (`buildPeriodLabel` `:25–39`, `PERIOD_LABELS` `:18–23` filename-only).
- **Pagination:** no pagination in the permitted files; export handlers send no page/pageSize. Whether the API returns all matching rows: `OUT OF SCOPE — external implementation not inspected.`

**Why Excel may differ from page behavior (permitted-file evidence):** (1) stale hidden sub-filters — month/quarter/halfYear included in DTO whenever non-empty without checking active period (`:287–289` vs render guards `:544`/`:553`/`:562`); (2) dept status UI "All" (`:733`) silently exported as `Approved` (`:350`); (3) no shared `build*Filter()` — each handler re-assembles ad hoc; (4) analytics scope ≠ export scope; (5) dept tab has no halfYear control and never sends `halfYear`.

**Minimal recommended changes:** clear sub-filters on period change (or guard DTO fields by active period); fix dept status default; extract one filter-builder per tab shared by export (and any future on-screen rendering).

## 5. Agent 3 Findings — Layout, UX, Cross-Concern

**Layout map:** `PageShell` → `PageHeader` (`:380–388`) → analytics `Box sx={{ mb: 4 }}` (`:390–508`) → reports `Card` (`:510`) containing `Tabs` (`:511–522`) + four conditional panels, each `Box p:3` = description + `FilterBar` + Excel button (`:524–746`). Access-denied early return `:361–377`. No pagination/empty-state for tabs.

**Placement:** filters **and** Excel are at the **bottom** of the page, below the full analytics dashboard; Excel is **inside** the `FilterBar`, mixing an action with query controls (duplicated 4×).

**Move-to-top feasibility:** **yes, low coupling** — filters/Excel live entirely inside per-tab blocks (`:524–746`) and are not referenced by the analytics section (`:390–508`); relocation is pure JSX movement within this file. Coupling points: the `marginInlineStart:auto` alignment must move with the button (`:587` etc.); the four `activeTab === n` conditionals (`:524`, `:596`, `:651`, `:685`) must stay in sync; `FilterBar` itself is external (`:36`) — `OUT OF SCOPE — external implementation not inspected.`

**Apply behavior:** **absent** — no Apply button, no applied state, no Enter-key handling anywhere.

**States visible:** export loading/disabled via `exporting` (`:157`, `:588`, `:643`, `:677`, `:740`) and guards (`:281`, `:303`, `:322`, `:341`); permission disable via `canExport` (`:154`); analytics loading/error/empty via `resolveAnalyticsState` (`:263–278`, applied `:404`, `:478`, `:496`); `AccessDenied` (`:361–377`). **No** loading/empty/error UI for tab panels; export errors only via snackbar (`:296`, `:316`, `:334`, `:355`).

**i18n/RTL:** all UI strings via `t(...)` (`:365`, `:393`, `:527`, `:589`); label-key maps `:66–98`; `language` used only in `RankingTable` (`:759`, `:793–800`); RTL-safe logical property `marginInlineStart` (`:587`, `:642`, `:676`, `:739`); no `dir` attribute, no hardcoded UI text. Hardcoded English exists only in export filenames (`exportEvaluationReports.ts:19–22`, `:46`, `:54`, `:61–63`, `:72`).

**Draft/Applied feasible in-file:** **yes** — all filter state is local `useState` (`:159–182`) and all consumers are the four export handlers (`:280–359`) in the same file; no external hook consumes these values.

**UX issues:** export buried below analytics; no commit step/"what will be exported" cue; tab panels read as empty (filters only); action mixed into `FilterBar`; shared `exporting` disables buttons across tabs; no inline export error state.

---

## 6. Current Filter Behavior

Filters are four per-tab sets of MUI `Select` controls rendered **at the bottom of the page** inside each tab panel's `FilterBar` (`:529`, `:601`, `:656`, `:690`). Changes write directly to single `useState` values (`:159–182`) with **no Apply step**. Those values are read **only** when an Excel export button is clicked (`:284–292`, `:306–312`, `:326–330`, `:344–351`). **No displayed report data derives from filters** — the on-screen statistics and Top/Low rankings are hard-wired to the latest closed evaluation period (`:196–236`).

## 7. Current Excel Behavior

The Excel button sits **inside each `FilterBar`, right-aligned at its end** (`:587–591`, `:642–646`, `:676–680`, `:739–743`) — i.e., also at the bottom of the page, after the filters. Clicking it builds a filter DTO from the **live** filter state, passes it through `exportEvaluationReports.ts` (filename + API call + `triggerDownload`, no client-side filtering), and downloads an `.xlsx`. Export therefore reflects whatever the controls currently hold, including hidden stale sub-filters and the implicit dept `Approved` default.

## 8. Root Cause (permitted-file evidence)

The two behaviors differ because **the page and the export consume different data paths entirely**:

1. **Export path:** filter `useState` (`:159–182`) → export handlers (`:280–359`) → API (`exportEvaluationReports.ts:44/52/60/70`). Changing a control changes this payload — "filters affect Excel."
2. **Display path:** `useLatestClosedEvaluationPeriod` (`:196`) → `periodScope` (`:198`) → statistics/ranking hooks (`:210–232`) → analytics JSX (`:390–508`). Filter state is **never an input** — "filters don't affect the displayed report."
3. There is **no third path**: the four report tab panels (`:524–746`) render no result rows at all, so "the displayed report" that users expect to be filtered does not currently exist in these files.

This is not a wiring bug between two consumers of the same state; it is the absence of any filter-driven display plus an unrelated, fixed-scope analytics section.

## 9. Minimal Proposed Implementation Plan (recommendations only — not implemented)

All steps below are confined to the two permitted files unless noted.

1. **Draft vs Applied state (in-file):** keep existing `all*`/`history*`/`monthly*`/`dept*` variables as *draft*; add one applied snapshot per tab (e.g. `appliedAll`, `appliedHistory`, … or a `Record<tab, filters>` object) initialized to the same defaults (`:159–182`).
2. **Explicit Apply (in-file):** add an Apply `Button` next to the export button in each `FilterBar`; onClick commits draft → applied. Smallest safe change: a single `handleApply(tab)` that copies the draft object. (New label needs an i18n key — see §10.)
3. **Move controls to top (in-file):** relocate each tab's description + `FilterBar` (filters + Apply + Excel) from inside the `Card` panels (`:524–746`) to a section directly after `PageHeader` (`:388`), above the analytics `Box` (`:390`), keeping the `activeTab === n` conditionals. Analytics, Tabs header, and `RankingTable` stay untouched. Carry the `marginInlineStart:auto` alignment with the buttons.
4. **Single filter derivation (in-file):** extract one `build*Filter(applied)` helper per tab, called by both `handleExport*` (`:280–359`) and (if/when added) any on-screen result query — guaranteeing page and Excel read the identical applied snapshot.
5. **Excel reads applied state (in-file):** change the four handlers to read `applied*` instead of live draft (`:284`, `:306`, `:326`, `:344`).
6. **Consistency fixes (in-file, optional but recommended):** clear `month/quarter/halfYear` when `period` changes (`:538`, `:618`, `:706`) or guard DTO spreads by active period (`:287–289`); remove the implicit `Approved` default (`:350`) or default the UI control honestly (`:733`).
7. **"Page results use the same filters":** state unification (steps 1–5) makes page and Excel *share* applied filters, but **rendering actual filtered result rows requires a result query/table that does not exist in these files** — that portion depends on external implementation (§10) and is not authorized by this audit.

**Behavior after Apply (audit question 9):** users editing controls after Apply only change *draft*; the on-screen result and Excel remain on the last applied snapshot until Apply is clicked again — a visible "unsaved changes" cue (draft ≠ applied comparison) is recommended and implementable in-file.

## 10. External Dependencies — Unverified

`OUT OF SCOPE — external implementation not inspected.` for all of the following (names only, as imported):

- **Components:** `FilterBar`, `PageShell`, `PageHeader`, `SectionCard`, `TableRegion`, `AccessDenied`.
- **Hooks/stores:** `useEmployeeLookup`, `useDepartmentLookup`, `useLatestClosedEvaluationPeriod`, `useEmployeeEvaluationStatistics`, `useEmployeeEvaluationRanking`, `useTranslation`, `useSnackbar`, `useAuthStore`, `hasPermission`/`permissions`.
- **API/util:** `exportAllEmployeesExcel`, `exportDepartmentExcel`, `exportEmployeeHistoryExcel`, `exportEmployeeMonthlyExcel`, `triggerDownload`, `isAxiosError`.
- **Types/helpers:** `*ExcelFilterDto`, `EvaluationReportPeriod`, `EmployeeEvaluationStatus`, `EvaluationRankingType`, `formatScore`, `getLocalizedName`, `getFinalRateLabel`.
- **i18n resources:** existence of any `evaluationReports.*` key for a new "Apply" label — new user-facing text cannot be added purely inside the permitted files.
- **Server-side behavior:** actual filtering, column mapping, and full-result pagination of the export endpoints.

## 11. Files Expected to Change in a Future Implementation Phase

1. `src/features/employee-evaluation/pages/EmployeeEvaluationReportsPage.tsx` — **primary, and possibly only:** draft/applied state, Apply button, JSX relocation of filter+export blocks to top, handlers reading applied state, filter-builder extraction, optional consistency fixes.
2. `src/features/employee-evaluation/utils/exportEvaluationReports.ts` — **likely unchanged** (pure filename/blob passthrough, `:41–73`); changes only if export signatures change.
3. **Outside current permission (would require separate authorization):** i18n resource file (new Apply label key); any API/hook/type files if an on-screen filtered-results query is added.

## 12. Final Verdict

**AUDIT COMPLETE WITH SCOPE LIMITATIONS**

- Questions 1–7 and 9 are fully answered from permitted-file evidence: filters and Excel both render at the **bottom** (inside per-tab `FilterBar`s below the analytics section); filters change only the Excel payload because no displayed data consumes them; there is **no** Draft/Applied distinction today; the smallest safe Apply change is an in-file applied-snapshot + Apply button consumed by the four export handlers.
- **Scope limitations:** (a) whether page and Excel can *both* drive from Applied Filters for **on-screen result rows** cannot be fully validated because no result-rendering/query code exists in the permitted files — that portion is `OUT OF SCOPE — external implementation not inspected.`; (b) the Apply label's i18n key lives outside the permitted files; (c) all imported components/hooks/APIs remain unverified by mandate.

**Stop. No implementation performed. Awaiting explicit approval before any changes.**
