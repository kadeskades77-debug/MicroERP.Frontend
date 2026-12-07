# Employee Evaluation Overview — Frontend Window 3 — Product Decisions (Authoritative Record)

**Window:** MicroERP Frontend — Window 3 (Employee Evaluation Overview · DT/S/D/TL/Integration)
**Date:** 2026-11-20
**Owner:** Coordinator (documentation only)
**Status of this document:** Record of confirmed product decisions. **A decision does NOT authorize implementation.** All implementation requires a separately authorized implementation window with its own mission, scope, and verification rules.
**Complements:** the FE-W3-GAP consolidated gap-audit report (34 findings, delivered in session, verdict NEEDS WORK) and the Backend Window 3 closeout (PASS WITH LIMITATIONS). **Supersedes:** the three open clarification points raised by the gap audit (A1-02, A3-11, A2-10) — resolved by D1/D2/D3 below.

---

## 1. Authority & rules of use

1. D1–D3 were confirmed by the user on 2026-11-20 and are **authoritative for all downstream Frontend Window 3 work**.
2. Decisions define *what* behavior is required. Design details, file ownership, tests, and sequencing belong to implementation windows and are **not** implied by this record.
3. Backend contracts remain the source of truth for wire shapes: `Result<T>` with HTTP 200, `ensureSuccess` unwrapping, `HR.EmployeeEvaluation.View` / `.Export` policies, P5 (empty list on zero evaluations), P6 (Share rounded independently to 2 dp), PV4 (Overview Top/Low counts 1–5 default 5, independent per chart), KPI-1/2/3 only (KPI-4/coverage excluded from Summary).
4. This window is **documentation and TODO reconciliation only** — no application source code was read-write, no legacy Top/Low file was modified, no tests/builds/git mutations were performed.

---

## 2. The three confirmed decisions

### D1 — Detail Report (DT): full deferral to Backend P14

- Defer the **entire DT implementation** until Backend P14 provides the formal Detail contract.
- **Do not invent DTOs, API endpoints, or request parameters.** No speculative row types, no filter-first staging, no scaffolded detail route/page.

**Gap-audit reconciliation:**
- **A1-01** — status remains **BLOCKED BY APPROVED DECISION** (was already correct; D1 confirms and extends it to the UI shell/filter staging question).
- **A1-02** (NEEDS CLARIFICATION) — **RESOLVED by D1**: defer the entire DT UI with P14. The generic `ClosedPeriodFilters`/SectionCard shell noted in A1-02 stays unused for DT purposes; no filter-first staging will be built.
- DT drops out of the implementation order entirely (see §6). Re-enters scope only after a formal backend Detail contract is issued and a new implementation window is authorized.

### D2 — Top/Low: preserve legacy completely; Overview widget is an independent integration

- Preserve the existing **legacy** Top/Low implementation **completely unchanged**: its `/ranking` API integration, DTOs, hooks, UI, behavior, and existing consumers.
- The **new Overview Top/Low widget** must be an **independent integration** using the currently approved **`/top-low/ranking`** system.
- **Do not delete, replace, redirect, or unify** the old and new ranking systems.
- **Document their differences** — see §3.1.
- Protection of the legacy implementation is a **strict scope constraint** — see §3.2.

**Gap-audit reconciliation:**
- **A3-11** (NEEDS CLARIFICATION) — **RESOLVED by D2**: both ranking systems are intentionally retained side by side. The Reports-page legacy analytics section stays; the dual-source/rounding difference is documented (§3.1) rather than retired. Legacy retirement is out of scope for all Window 3 work.
- **A3-02 / A3-03** (MISSING / PARTIAL) — remain **open work items**, now with a binding constraint: the Overview Top/Low widget must be built as an independent integration of `/top-low/ranking` (own query key/hook/state, per-card count 1–5 default 5 per PV4) and **must not** embed or modify `TopLowReport.tsx` (shared count `:136`, range 1–20) or any legacy file.

### D3 — Distribution: new widget with strict rendering rules

- Create a **new** Distribution widget.
- **Do not reuse** legacy count-only distribution widgets that lack Share (the `dashboard.evaluation.ratingDistribution` statistics widgets on Reports/Dashboard).
- Match buckets by **`FinalRate`**, never by array index.
- Render **all five buckets**, including buckets with **Count = 0**.
- **Do not normalize or recalculate Share** on the frontend — display the backend `Share` as-is at 2 dp (P6); displayed shares may not sum to exactly 100.
- **Do not use silent fallback behavior** such as mapping unknown values to `Poor` (i.e., do not reuse `normalizeFinalRate`'s defaulting for buckets).

**Gap-audit reconciliation:**
- **A2-10** (NEEDS CLARIFICATION) — **RESOLVED by D3**: legacy count-only rating-distribution widgets are left untouched and explicitly **not reused**; Distribution becomes a distinct new Overview widget with backend-computed Share, keyed by `finalRate`.
- **A2-04 / A2-05 / A2-07** remain open work items; D3 reinforces their P5/P6 guards as binding rules, not suggestions.

---

## 3. Top/Low systems — documented differences & legacy protection

### 3.1 Differences between the legacy and approved ranking systems (per D2)

| Aspect | Legacy system (**protected**) | Approved system (**reused by new widget**) |
|---|---|---|
| Endpoint | `GET /employee-evaluations/ranking` | `GET /employee-evaluations/top-low/ranking` |
| API function | `getEmployeeEvaluationRanking` — `api/employeeEvaluationApi.ts:210-217` | `getTopLowRanking` — `topLow/topLowApi.ts:38` |
| Hook / query key | `hooks/useEmployeeEvaluationRanking.ts` / `query-keys.ts:12-19` (`employeeEvaluationKeys.ranking`) | `topLow/hooks.ts` / `topLowQueryKeys.ts:5-9` (`topLowKeys.ranking`) |
| Request shape | shared filter incl. `rankingCount` (`types/employeeEvaluation.types.ts:218`) | `period, year, count, type` + optional `month/quarter/halfYear/departmentId`; **per-type requests** (`type: "Top"` / `"Low"`), count bounds 1–20, default 5 |
| Consumers | Reports analytics section — `EmployeeEvaluationReportsPage.tsx:138-157`; Dashboard — `dashboard/hooks/useDashboardEvaluation.ts:79-97` | Reports TopLow tab — `TopLowReport.tsx:163-172` (host `EmployeeEvaluationReportsPage.tsx:452-524`); **future: Overview widget (independent integration)** |
| Score display | `formatScore` — 1 dp (`dashboard/utils/format.ts:26-31`) | `formatTopLowScore` / export `toFixed(2)` — 2 dp (`topLow/topLowExport.ts:14-16`) |
| Scope note | latest-closed-month scope shared with Dashboard (`EmployeeEvaluationReportsPage.tsx:61`) | filter-driven closed-period scope |
| Overview usage | **Prohibited** — backend technical design decision D1 (`EmployeeEvaluationOverview-Technical-Design.md:89`) | **Required** for Overview Top/Low — PV4 (`:730`): per-card count 1–5, default 5, independent |

### 3.2 Legacy Top/Low protection constraint (strict scope constraint)

**Protected — must remain byte-for-byte unchanged by any Window 3 work:**

- `src/features/employee-evaluation/api/employeeEvaluationApi.ts` — legacy ranking function (`:210-217`) and its statistics siblings
- `src/features/employee-evaluation/hooks/useEmployeeEvaluationRanking.ts`
- `src/features/employee-evaluation/query-keys.ts` — `employeeEvaluationKeys.ranking` (`:12-19`)
- `src/features/employee-evaluation/pages/EmployeeEvaluationReportsPage.tsx` — legacy analytics ranking section (`:138-157`, consumers at `:315-351`)
- `src/features/dashboard/hooks/useDashboardEvaluation.ts` — Dashboard ranking consumers (`:3, :79-97`)
- `src/features/employee-evaluation/topLow/**` — the approved `/top-low/ranking` feature as it exists today (12 files: `topLowApi.ts`, `topLowQueryKeys.ts`, `hooks.ts`, `types.ts`, `TopLowReport.tsx`, `TopLowList.tsx`, `TopLowChart.tsx`, `TopLowEmployeeDialog.tsx`, `topLowExport.ts`, `topLowErrors.ts`, `topLowTranslations.ts`, `INTEGRATION.md`) — the new Overview widget must **reuse** this system additively (own key/hook/state) without modifying these files

**Rules:** no edits, renames, redirects, deletions, "unification" refactors, or behavior changes to the above. New Overview Top/Low work is **additive only** and lives outside the protected set. Any conflict between a future task and this constraint is **blocked** pending a new user decision.

---

## 4. Gap-audit reconciliation summary

- **Resolved by D1–D3 (3):** A1-02 → resolved (defer DT UI with P14); A3-11 → resolved (both ranking systems retained; differences documented §3.1); A2-10 → resolved (legacy count-only widgets untouched, not reused).
- **Unchanged (31):** all remaining findings stand as reported in the FE-W3-GAP consolidated report — 20 MISSING, 7 PARTIAL, 3 IMPLEMENTED (A1-10, A3-01, A3-06), 1 BLOCKED (A1-01, now reinforced by D1). No finding was upgraded, downgraded, or closed by these decisions other than the three clarification points.
- Decision approval is **not** implementation authorization; the audit verdict remains **NEEDS WORK**.

---

## 5. Verified P0 and C status (evidence-based, 2026-11-20)

**No assumption of completion — verified from repository evidence and TODO state:**

### P0 — Shared Test Infrastructure: **IN PROGRESS (partial), NOT complete**
- TODO: `P0` + `P0.0` in_progress; `P0.1`–`P0.4` pending.
- Evidence present: `vitest.config.ts` (untracked), `src/test/{setup,server,render,fixtures,auth}.ts` (untracked), `package.json:11-12` (`test`/`test:watch` scripts), devDependencies `vitest@^5.1.1`, `jsdom`, `@testing-library/*` (`package.json:38-54`), 5 test files (`permissionGate.test.tsx`, `translations.parity.test.ts`, `useLatestClosedEvaluationPeriod.test.tsx`, `EmployeeEvaluationOverviewPage.test.tsx`, `useOverviewCoverage.test.tsx`).
- Evidence absent: no P0 architecture document (P0.1 pending), no P0 final report (P0.4 pending), no repository report file (glob `*P0*.md` → none), all artifacts untracked/uncommitted.
- **Conclusion:** infrastructure has partially landed, but P0 cannot be treated as done. Feature tests for Window 3 (A1-12/A2-09/A3-09) stay gated on P0.4 closure.

### C — Coverage UI: **NOT STARTED (pending)**
- TODO: `[Frontend] C — Coverage UI — pending`.
- Evidence: no Coverage UI component/page file exists anywhere (grep `Coverage` in `src` → only P1 query-layer artifacts: `types/overviewCoverage.types.ts`, `hooks/useOverviewCoverage.ts` (+test), `api/employeeEvaluationReportsApi.ts:getOverviewCoverage`, `report-query-keys.ts:overviewCoverage`). The Overview page does not consume coverage (only its test file mocks the coverage endpoint). No C report file exists (glob → none).
- **Conclusion:** C is correctly pending and untouched.

### P1 — Common Query Layer: **IN PROGRESS (context)**
- Coverage DTO/API/query-key/hook files exist with a hook test (`useOverviewCoverage.test.tsx` describes "P1 query layer"), but `P1.5` (integration review) and `P1.6` (final report) are pending and no P1 report file exists → not complete. Shared files `employeeEvaluationReportsApi.ts` and `report-query-keys.ts` remain **additive-edit-only** for all other windows.

---

## 6. Dependencies & recommended implementation order (reconfirmed)

**Shared Overview filter dependency (gap finding A3-08) is unchanged and remains the first prerequisite:** a single Overview filter context (Year/Period + conditional Month/Quarter/HalfYear + optional Template/Department, draft/apply semantics mirroring `useReportPeriodFilters`) must exist before any Overview widget is built, and **C (Coverage UI) must consume the same state** — coordinate with the C window.

Recommended order (as delivered in the gap audit; unchanged by D1–D3 except DT removal):

1. **Shared Overview filter hook** (A3-08) — prerequisite; coordinate with C
2. **Summary stack** (A1-03→A1-09): API fn → types → query key → hook → filter bar → KPI-1/2/3 + TemplateAverages UI → loading/error/empty states → i18n/a11y
3. **Distribution stack** (A2-01→A2-08): same layers, under **D3 rules** (all 5 buckets incl. Count:0, `FinalRate` keying, backend Share at 2 dp unrenormalized, no silent fallbacks, P5 empty-state)
4. **Overview Top/Low widget** (A3-02/A3-03): **independent** `/top-low/ranking` integration under **D2 constraint** (per-card count 1–5 default 5; additive only; protected files untouched)
5. **Integration polish** (A3-05 `ensureSuccess` standardization, A3-07 query-key roots, A3-10 2-dp Share formatting, A1-11 stale "not yet approved" copy removal)
6. **Feature tests** (A1-12 / A2-09 / A3-09) after P0.4 closure — ownership coordinated with P0
7. ~~DT~~ — **excluded by D1** until Backend P14 issues the formal Detail contract

Each step requires explicit authorization in its own implementation window. **Approval of D1–D3 does not start any of the above.**

---

## 7. Window hygiene confirmation (this document's window)

- Documentation and TODO reconciliation only.
- Application source code: **read-only**; zero source files created, modified, or deleted.
- Legacy Top/Low files (§3.2): **not modified** — confirmed by git status delta (only this `.md` document added).
- No tests, builds, installs, or git mutations performed.
- Sidebar/TODO: unrelated windows (Backend W1–W3, FE-AUDIT, FE-2A–2E, P0, P1, C) preserved; only the Window 3 decision/documentation task was added/closed.
