# Employee Loans — Remaining Scope Baseline (Phase 0 Read-Only Audit)

- **Date:** 2026-11-10 (baseline audit written earlier on 2026-11-10; decision closure recorded same date, 2026-11-10)
- **Phase:** Phase 0 — READ-ONLY baseline audit. No implementation authorized by this document.
- **Scope:** Six outstanding approved items — F-030, F-031, F-033, F-040, F-049, F-021 (documentation half only).
- **Status of this report:** Complete. Awaiting separate implementation authorization.
- **Revision — Phase 0 decision closure (2026-11-10):** All six questions (Q1–Q6) are now **RESOLVED** with approved decisions; see §9. This closure update documents decisions only — it does **not** authorize implementation (§11). The original Phase 0 baseline audit content is preserved; original audit snapshots (§2 preflight counts, §11 final-verification paragraph) remain intact as historical snapshots, annotated as such. Distinguish throughout: *original audit* = Phase 0 baseline audit (earlier, 2026-11-10); *closure update* = Phase 0 decision closure (this revision, 2026-11-10).

---

## 1. Executive Summary

All six outstanding items were audited against live source. **Every one is currently NOT IMPLEMENTED** — none is partially implemented, none is blocked by external state, and no item was closed or modified during this audit. Source mtimes and git state match the prior recovery audit exactly; both repos remain dirty (BE 189 / FE 472 porcelain, 0 staged) with HEADs unchanged.

| Item | Scope | Status | Touches |
|---|---|---|---|
| F-030 | Endpoint status-code alignment (201/404/401-body) | **NOT IMPLEMENTED** | `EmployeeLoansController.cs` (+ possibly service not-found signaling) |
| F-031 | Envelope drift: non-generic `Result` omits `data` | **NOT IMPLEMENTED** | `employeeLoanApi.ts` (3 sites) |
| F-033 | Loan-list search debounce (~300ms) | **NOT IMPLEMENTED** | `EmployeeLoanListPage.tsx` |
| F-040 | `Cancel` missing explicit `[FromBody]` | **NOT IMPLEMENTED** | `EmployeeLoansController.cs` (1 line) |
| F-049 | List pagination/search/status synced to URL query params | **NOT IMPLEMENTED** | `EmployeeLoanListPage.tsx` |
| F-021 (doc half) | Document compound `PayrollLoan.Create` + `HR.Employee.View` requirement | **NOT IMPLEMENTED** — no documentation exists anywhere in either repo | New doc file — target path now APPROVED per Q1 (§9): `EmployeeLoans-Permissions-Requirements.md` at the frontend root; file NOT yet created, creation NOT authorized in this task |

Key structural findings:

- **F-030 and F-040 share one file** (`EmployeeLoansController.cs`); **F-033 and F-049 share one file** (`EmployeeLoanListPage.tsx`) and interact (the debounced value must drive both the query key and the URL param). Each pair must be implemented sequentially in-file.
- F-030 has one genuine design gap: `UpdateAsync` returns a uniform `Result.Failure("Employee loan not found.")` (`EmployeeLoanService.cs:496-497`), indistinguishable from other failures at the controller — a not-found signaling mechanism must be chosen before the 404 change can be implemented (see §9, Q2 — **RESOLVED: Option B, structured failure**).
- There is **no HTTP-level test infrastructure anywhere in the backend** (zero `WebApplicationFactory`/`TestServer` usage). The 49 loan tests are service-level and assert no status codes. F-030/F-040 therefore have no automated regression safety net today (see §8; verification vehicle **RESOLVED: Q6 Option B — HTTP integration test harness via `WebApplicationFactory`**, authorized for the implementation plan only; harness not built, tests not added/run).
- Established, repo-native patterns exist for both frontend items: the 300ms inline debounce in `EmployeeListPage.tsx:67-88` (F-033) and the `useSearchParams` sync pattern in recruitment list pages (F-049). No new shared hooks or app-wide refactors are required (G8 constraint honored).
- F-031's harmlessness today is confirmed: `EmployeeLoanDetailPage.tsx` reads only `result.success` / `result.message` on suspend/resume/cancel (L165-177, L190-201, L214-226), never `.data`.

**Decision closure (2026-11-10):** All six open questions from §9 (Q1–Q6) are now **RESOLVED** with approved decisions (full decision text in §9). Documentation closure for this report is current. The Wave 1 readiness review is a **separate Agent 3 deliverable and has not yet been issued**. **Implementation remains NOT AUTHORIZED** — approval of Q1–Q6 is decision closure only, not implementation authorization (§11).

---

## 2. Repository / Working-Tree Context

| | Backend | Frontend |
|---|---|---|
| Path | `C:\Users\Hashem\source\repos\Micro ERP` | `C:\Users\Hashem\source\repos\MicroERP.Frontend` |
| HEAD | `bf3d604` | `393ef22` |
| Porcelain | 189 (0 staged) | 472 (0 staged) |

- Both HEADs and both dirty counts are **identical to the prior recovery audit** — this audit made no git state changes and observed no concurrent drift.
- **Historical snapshot note (decision closure, 2026-11-10):** the HEADs and porcelain counts in the table above are the original Phase 0 audit preflight snapshot, preserved as historical. No git command was run during the decision-closure update; these values are not re-measured here.
- Key file mtimes: `EmployeeLoansController.cs` 2026-09-23; `employeeLoanApi.ts` 2026-10-11; `EmployeeLoanListPage.tsx` 2026-11-07 01:33; `employeeLoanSchema.ts` 2026-11-07 23:23; `package.json` 2026-10-04.
- No source file, TODO, or existing report was modified. This file is the only write of Phase 0.
- Dependencies (frontend, `package.json`): `react-router-dom ^7.18.3`, `@tanstack/react-query ^5.102.8`, `axios ^1.20.0`, `zod ^4.5.4`. No lodash/debounce library present — debounce must be hand-rolled (repo convention anyway).

---

## 3. Findings Matrix — Current vs. Target Behavior

### 3.1 F-030 — Endpoint status-code matrix (`EmployeeLoansController.cs`)

Current behavior verified by direct source read. **Target codes are only those documented in the original audit (L325) and decision A6 — no endpoint below is asserted to need change beyond those.**

| # | Endpoint | Action | Success | Failure | Auth-path anomaly | Documented target change |
|---|---|---|---|---|---|---|
| 1 | `GET /api/EmployeeLoans` | `GetAll` (:47-62) | 200 `Ok(result)` | 400 `BadRequest(result)` (service failure, `EmployeeLoanService.cs:708,714`) | — | None |
| 2 | `GET /api/EmployeeLoans/{id}` | `GetById` (:64-77) | 200 `Ok(result)` | **404 `NotFound(result)`** | — | None (already 404, with `Result` envelope) |
| 3 | `POST /api/EmployeeLoans` | `Create` (:79-97) | **200 `Ok(result)`** | 400 `BadRequest(result)` | — | **→ 201 Created** (AUDIT L325; PHASE0:125 "201/404 alignment") — *target per approved Q3: `CreatedAtAction(nameof(GetById), ...)` with created loan ID and response body; `Data.Id` population + route binding to be verified before implementation (§9.1)* |
| 4 | `PUT /api/EmployeeLoans/{id}` | `Update` (:99-118) | 200 `Ok(result)` | **400 `BadRequest(result)` for ALL failures — including "Employee loan not found." (`EmployeeLoanService.cs:496-497`)** | — | **→ 404 when not found** (AUDIT L325) — *target per approved Q2 (Option B: structured failure; no message-string inspection, no broad shared `Result` change; mechanism verification §9.1)* |
| 5 | `POST /{id}/suspend` | `Suspend` (:120-149) | 200 `Ok(result)` | 400 `BadRequest(result)` | **401 WITH body: `Unauthorized(Result.Failure("User ID was not found."))`** (:131-136) | **→ align 401 body shape with Cancel** (AUDIT L325 asymmetry) — *target per approved Q3: Cancel gains a body like Suspend (Suspend unchanged)* |
| 6 | `POST /{id}/resume` | `Resume` (:151-168) | 200 `Ok(result)` | 400 `BadRequest(result)` | No userId pre-check; no 401 path in controller | None documented |
| 7 | `POST /{id}/cancel` | `Cancel` (:170-197) | 200 `Ok(result)` | 400 `BadRequest(result)` | **401 EMPTY: bare `Unauthorized()`** (:187-190) | **→ give Cancel a body-bearing 401 (or make Suspend empty — direction per A6)** — *direction resolved per approved Q3: Cancel returns a response body like Suspend, rather than a bare empty 401* |
| 8 | `GET /{loanId}/installments` | `GetInstallments` (:199-222) | 200 `Ok(result)` | 400 `BadRequest(result)` (loan missing → `Result.Failure`) | — | None documented |
| 9 | `GET installments/{id}` | `GetInstallmentById` (:233-247) | 200 `Ok(result)` | **404 `NotFound(result)`** (:244-246) | — | None documented (already 404) |

Supporting facts:

- Class-level: `[ApiController]` + `[Route("api/[controller]")]` + `[Authorize]` (:14-17).
- `ExceptionMiddleware` (`Micro ERP\Middleware\ExceptionMiddleware.cs`, wired at `Program.cs:543`): `NotFoundException`→404, `ValidationException`/`BusinessException`→400, unhandled→500; all write `{"message": "<text>"}` — a **different envelope than `Result`** (`{success, message}`). The FE error path (`getApiErrorMessage`) reads `payload.message` and works with both shapes.
- Loan service paths use `Result.Failure` returns, not the exception types — so the middleware's 404/400 handlers are not currently exercised by loan flows.
- No test in `Tests\` asserts any HTTP status code for loans (grep for `StatusCode|NotFound|BadRequest|Created` under `*EmployeeLoan*` files returns only service-level assertions).
- **"No current FE break"** (AUDIT L325) still holds: axios treats all 2xx identically (Create 200→201 is invisible to FE), and 4xx still rejects → `getApiErrorMessage` fallback → catch-based handling unaffected.

### 3.2 F-031 — Envelope drift

| Fact | Evidence |
|---|---|
| Non-generic `Result` = `{Success, Message}` only — **no `data` property** | `Application\Common\Models\Result.cs` |
| Generic `Result<T>` adds `Data` (+ `RequiresConfirmation`, which FE never types) | `Application\Common\Models\ResultT.cs` |
| FE suspend/resume/cancel typed `ApiResult<null>` with **required** `data: T \| null` | `employeeLoanApi.ts:101,111,121` (`Promise<ApiResult<null>>` + `apiClient.post<ApiResult<null>>`) |
| Shared FE type declares `data` non-optional | `src\services\api\types.ts:1-5` (`ApiResult<T> { success; message; data: T \| null }`) |
| Consumers never read `.data` on these three calls today → harmless | `EmployeeLoanDetailPage.tsx:165-177,190-201,214-226` (only `result.success`, `result.message`) |
| No shared response-envelope normalizer exists | `apiClient.ts` has only a **request** interceptor (auth header); error helper `getApiErrorMessage` (`apiError.ts`) is error-path only |
| Documented fix options | PHASE0:126 — type as `ApiResult<undefined>` / make `data?` optional (on the three loan sites) — *option now chosen: **Q4 = Option A (local result type)**; shared `ApiResult` untouched (§9)* |

### 3.3 F-033 — Search debounce

| Fact | Evidence |
|---|---|
| Loan list search fires per keystroke, no debounce | `EmployeeLoanListPage.tsx:145-146` — `SearchField` `onChange` → `setSearchText(value)` immediately; state at :65 |
| `SearchField` is a dumb controlled input (page owns semantics) | `src\components\SearchField.tsx` (`onChange(event.target.value)`) |
| Query key includes `search` → new request per keystroke | `useEmployeeLoans.ts` via `employeeLoanKeys.list({search,...})` (`query-keys.ts:37-45`) |
| **Established repo pattern to mirror:** 300ms inline `useEffect` + `setTimeout` ref | `EmployeeListPage.tsx:67-88` (identical pattern also in `TicketListPage.tsx:83+`, `ServerSearchAutocomplete.tsx:46-77`) — *300ms confirmed by approved Q5 rule 1 (§9)* |
| No shared debounce hook exists anywhere (grep `useDebounce` → 0 hits) | repo-wide search |
| Loan scope is genuinely partial: sibling `PayrollAdjustmentListPage.tsx` also has no debounce (:66, :242-243) | confirms AUDIT's "app-wide" characterization; **G8 = loan page only** |

### 3.4 F-040 — Cancel `[FromBody]`

| Fact | Evidence |
|---|---|
| `Cancel(int id, CancelEmployeeLoanDto dto, ...)` — no `[FromBody]` | `EmployeeLoansController.cs:174-177` |
| Sibling actions in the same file DO use it: Create, Update, Suspend = 3 `[FromBody]` in this controller | same file (:81, :102, :124) |
| Behavior today is correct: `[ApiController]` infers complex type = body; Swagger shows it; body is required | class attribute :14; framework inference |
| Codebase-wide convention is mixed: only 9 of 69 controllers use `[FromBody]` at all | grep across `Micro ERP\Controllers` |
| No test covers Cancel's binding | no HTTP tests exist |

### 3.5 F-049 — URL query-param sync

| Fact | Evidence |
|---|---|
| All list state is component-local; **no URL sync** | `EmployeeLoanListPage.tsx:65-68` (`searchText`, `statusFilter`, `page`, fixed `pageSize = 10`); import at :21-22 is `useState` + `useNavigate` only — no `useSearchParams` |
| Filter change resets page locally (:146, :157); pagination at :300 | same file |
| Loan hook/query key already carries `search`/`status`/`pageNumber`/`pageSize` | `query-keys.ts:37-45` — URL sync is purely a page-layer concern; **no hook change expected** |
| **Established repo pattern to mirror:** `useSearchParams` init + `setSearchParams` on change | `ApplicationListPage.tsx:47,136,161,175`; `InterviewListPage.tsx:42,90,125`; `OfferListPage.tsx:45,93,125`; read-only use in `CreateAttendanceCorrectionPage.tsx:68` |
| `react-router-dom ^7.18.3` supports `useSearchParams` | `package.json` |
| URL-representable filter values = exactly what the UI exposes: `search`, `status`, `pageNumber` (`pageSize` fixed 10). BE `EmployeeLoanFilterDto` additionally has `EmployeeId/Title/StartYear/StartMonth/InstallmentYear/InstallmentMonth/InstallmentStatus` — **UI has no controls for these; do not add filtering capability** | `EmployeeLoanFilterDto.cs`; list page :65-68 — *confirmed by approved Q5 rules 2–3 (§9): sync `search`/`status`/`pageNumber`; `pageSize` fixed at 10, NOT in URL* |
| Note: FE `search` binds to top-level `PagedRequest.Search`, not to the filter DTO (DTO has no `Search` property) | prior phase-2 results; DTO source confirms |

### 3.6 F-021 (documentation half) — Compound permission requirement

| Fact | Evidence |
|---|---|
| Create page computes `canViewEmployees = useHasPermission(permissions.employee.view)` and the employee picker rides on `useEmployeeLookup()` | `CreateEmployeeLoanPage.tsx` (:49-52 region) |
| `useEmployeeLookup` is `enabled: canView` where the permission = **`HR.Employee.View`** | `src\features\employee\hooks\useEmployeeLookup.ts`; `app\authorization\permissions.ts:3` |
| Therefore a user with only `PayrollLoan.Create` gets a create page whose employee autocomplete never loads | original AUDIT L299 / PHASE0:111 |
| U5 decision: **documentation portion = Wave 1**; loan-scoped lookup policy = **stays Phase 4** | FINAL:682-684; closeout §8.6; PHASE0:302 |
| P1 required content: document the compound `PayrollLoan.Create` + `Employee.View` requirement | PHASE0:111 |
| **No documentation exists**: repo-wide grep for `F-021` hits only `Micro ERP\TODO.md`; grep for `HR.Employee.View` / `employee.view` in any `.md` → **0 hits** | this audit |
| Target doc file is specified nowhere in the corpus | see §9, Q1 — *path now APPROVED per Q1 (decision closure): `MicroERP.Frontend/EmployeeLoans-Permissions-Requirements.md`; file not yet created, creation not authorized in this task* |

---

## 4. Exact Affected Files and Methods

| Item | File | Symbols / regions |
|---|---|---|
| F-030 | `Micro ERP\Micro ERP\Controllers\Payroll\EmployeeLoansController.cs` | `Create` (:79-97), `Update` (:99-118), `Suspend` 401 block (:131-136), `Cancel` 401 block (:187-190) |
| F-030 (likely) | `Application\Features\Payrolls\EmployeeLoans\Services\EmployeeLoanService.cs` | `UpdateAsync` not-found return (:496-497) — only if a not-found signaling change is chosen (Q2 — *RESOLVED: Option B structured failure; exact mechanism to be verified against existing patterns, §9.1*) |
| F-030 (possible) | `Micro ERP\Micro ERP\Middleware\ExceptionMiddleware.cs` | only if option "throw `NotFoundException`" is chosen (shape = `{message}`) — *one candidate mechanism under Q2 Option B; not yet confirmed as the chosen mechanism (§9.1)* |
| F-031 | `src\features\payroll\setup\api\employeeLoanApi.ts` | `suspendEmployeeLoan`, `resumeEmployeeLoan`, `cancelEmployeeLoan` (:99-123) |
| F-031 (only if shared-type option chosen) | `src\services\api\types.ts` | `ApiResult` — **shared file, blast radius = whole app** — *Q4 resolved = Option A (local result type); shared `ApiResult` stays unchanged, this row remains excluded* |
| F-033 | `src\features\payroll\setup\pages\EmployeeLoanListPage.tsx` | search state block (:65, :145-146) + new `useEffect` debounce (mirror `EmployeeListPage.tsx:67-88`) |
| F-040 | `EmployeeLoansController.cs` | `Cancel` signature (:174-177) — add `[FromBody]` |
| F-049 | `EmployeeLoanListPage.tsx` | imports (:21-22), state init (:65-68), change handlers (:145-146, :153-157, :300) |
| F-021 doc | **New `.md` file — path APPROVED per Q1: `MicroERP.Frontend\EmployeeLoans-Permissions-Requirements.md`** (frontend root, beside `PLAN.md` and existing Agent spec files; was unresolved at audit time) | content only; **no code change in Wave 1** (loan-scoped lookup = Phase 4); **file NOT created in this task — creation not authorized here** |

Explicitly NOT touched by any of the six: `useEmployeeLoans.ts` (no change expected), `query-keys.ts`, `employeeLoanSchema.ts`, backend tests, i18n resource files (no new keys required — all failure text flows from `result.message` / existing snackbar fallbacks).

---

## 5. Evidence Index (line references)

- Original findings: `Temp\opencode\loans\comprehensive-loan-audit.md` L299 (F-021), L325 (F-030), L326 (F-031), L328 (F-033), L340 (F-040), L349 (F-049), L385-386 (FE unaffected), L507 (F-021 detail).
- Decisions: PHASE0 `design-review\phase0-final-planning-report.md` :111 (P1 doc), :125 (201/404), :126 (F-031 fix options), :175 (Wave 1 scope), :302 (U5); closeout `employee-loans-window2-decisions-closeout.md` §7.3, §8.6, §13 A6; FINAL `employee-loans-final-financial-design-review.md` :363-387, :682-684.
- Source evidence: all cited in §3 tables with file:line.
- F-012 FE zod mirror (context only, excluded): `src\features\payroll\setup\schemas\employeeLoanSchema.ts:20` still `startDate: z.string().min(1, ...)` — **unchanged; remains missing; not authorized by this scope.**

---

## 6. Dependencies and Shared-File Risks

1. **`EmployeeLoansController.cs` = F-030 + F-040.** Same file, different regions (Cancel signature vs. Create/Update/401 blocks). Risk: low if implemented in a single sequential pass; do not parallelize.
2. **`EmployeeLoanListPage.tsx` = F-033 + F-049.** Direct interaction: the debounced search value must be what both feeds the query key **and** writes to `?search=`. If F-049 ships first with raw `searchText`, the URL churns per keystroke; if F-033 ships first, URL sync later must read the debounced state. **Order F-033 before F-049**, or design both in one pass.
3. **F-030 ↔ F-031 (loose coupling):** status-code changes are invisible to FE (axios 2xx/4xx handling unchanged); error bodies keep `{message}` so `getApiErrorMessage` keeps working — including the new Cancel 401 body. No sequencing constraint, but both touch the loan API surface; land F-031 first (independent, type-only).
4. **F-030 internal dependency:** the Update→404 change depended on decision Q2 (not-found signaling) — **Q2 is now RESOLVED (Option B: structured failure)**; the precise mechanism remains an implementation-planning verification item (§9.1). GetById already demonstrates the `NotFound(result)` envelope precedent; the middleware `NotFoundException` path demonstrates a `{message}`-shape precedent. FE handles both.
5. **F-031 option risk:** making shared `ApiResult.data` optional (`types.ts`) is app-wide (every typed response) — out of loan scope. **Q4 is now RESOLVED = Option A (local result type for the three no-`data` operations); the shared `types.ts` change stays excluded and `ApiResult` remains untouched.**
6. **F-021 doc:** zero code conflict (new file). Placement resolved: **Q1 approved the path** `MicroERP.Frontend/EmployeeLoans-Permissions-Requirements.md`. The only remaining blocker is that the doc file has not been created yet — creation is not authorized in this task (Q5 has nothing to do with F-021).
7. **No F-012 interaction:** Wave 2 FE zod mirror remains missing and out of scope; none of the six items depends on it.

---

## 7. Recommended Implementation Order

| Step | Item | Rationale | Est. risk |
|---|---|---|---|
| 1 | **F-040** (`[FromBody]` on Cancel) | One-line, zero behavior change, same file as F-030 → land first so F-030 diff stays clean | Trivial |
| 2 | **F-031** (3 type sites in `employeeLoanApi.ts`) | Fully independent, type-only, no runtime effect; loan-local option approved (**Q4 = Option A: local result type; shared `ApiResult` untouched**) | Low |
| 3 | **F-030** (status codes) | Same file as step 1; **Q2 resolved (Option B structured failure)** and **Q3 resolved** — Create→201 via `CreatedAtAction`, Update-not-found→404, Cancel 401 gets a body like Suspend; verify `Data.Id` + route binding before implementing (§9.1) | Medium (mechanism verification + no test net) |
| 4 | **F-033** (300ms debounce in list page) | Must precede F-049 (§6.2); mirror `EmployeeListPage.tsx:67-88` exactly; **per approved Q5 rule 1 (300ms) and rule 7 (debounced value in query key)** | Low |
| 5 | **F-049** (URL sync in list page) | Builds on step 4's debounced state; mirror recruitment `useSearchParams` pattern; **per approved Q5 rules 2–6** (`search`/`status`/`pageNumber` in URL, `pageSize` fixed at 10 NOT in URL, init from URL, reset page on search/status change, back/forward support) | Medium (state/URL interplay, back/forward) |
| 6 | **F-021 doc** (new file) | Independent; **Q1 RESOLVED — path approved: `EmployeeLoans-Permissions-Requirements.md` at the frontend root.** Corrected blocker note: the earlier "blocked on Q1 and Q5" text was wrong — Q5 is the debounce/URL decision and has nothing to do with F-021. Remaining blocker: the doc file has not been created yet, and creation is NOT authorized in this task | Low |

---

## 8. Focused Verification Recommendations (for the implementation phase — NOT run in Phase 0)

- **F-040:** after the one-liner — confirm Swagger still lists the body parameter and a cancel request with body still binds (runtime/API check).
- **F-030:** **no HTTP test harness exists** (0 `WebApplicationFactory` usages repo-wide; loan tests are service-level with no status assertions). **Q6 RESOLVED — Option B:** create an HTTP integration test harness using `WebApplicationFactory` or the appropriate existing-project-compatible approach; planned tests must verify controller HTTP behavior, status codes, response bodies/envelopes, `[FromBody]` binding, and relevant success/failure paths. Existing service-level tests alone are NOT sufficient to prove HTTP behavior. **Q6 authorizes the harness for the implementation plan ONLY — harness not built, tests not added/run.** Options considered (for the record):
  1. Focused API-runtime checks (manual/HTTP with authorization) against the four changed behaviors: Create→201, Update-unknown-id→404, Suspend-401-body, Cancel-401-body;
  2. Add a minimal controller-level test harness — new infrastructure, larger scope; ← **chosen (Q6 Option B)**
  3. Service-level tests only — will NOT catch status-code regressions (they never touch HTTP).
  - Regression safety: existing 49 loan service tests must stay green (they don't assert codes, but they guard service behavior if `UpdateAsync` changes).
- **F-031:** `tsc`/typecheck on the three call sites; no runtime test needed (type-only). Verify no consumer reads `.data` on suspend/resume/cancel (already verified in Phase 0).
- **F-033:** typecheck + lint + one focused browser check: type in the search box, confirm exactly one list request after ~300ms idle (browser execution is an implementation-phase activity, not performed here).
- **F-049:** typecheck + lint + browser checks: filters appear in URL; reload restores state; back/forward walk filter history; `?search=` updates only after debounce.
- **F-021 doc:** human review against PHASE0:111 P1 wording; no build/test.
- i18n: no new keys expected; confirm no `npm run i18n` churn (prior audits showed stale i18n evidence — do not claim new i18n verification unless actually run).
- Do not claim lint/tsc/browser evidence without running it — prior closeout flagged narrative-only verification as an evidence gap.

---

## 9. Resolved Decisions (Q1–Q6) — Decision Closure, 2026-11-10

All six questions that were open at the time of the baseline audit are now **RESOLVED**. The approved decisions below are the source of truth for implementation planning and are not to be reopened, broadened, narrowed, or reinterpreted. Decision closure does **NOT** authorize implementation (§11). The original unresolved-question wording is retained in the Question column for traceability.

| # | Question (as posed in the original audit) | Status | Approved decision (source of truth) |
|---|---|---|---|
| Q1 | F-021 documentation target — no corpus document names a file | **RESOLVED** | Create documentation file **`MicroERP.Frontend/EmployeeLoans-Permissions-Requirements.md`** (frontend root, beside `PLAN.md` and existing Agent spec files). It must document the compound employee-lookup requirement in the loan creation flow: **`PayrollLoan.Create` + `HR.Employee.View`**. **Documentation decision ONLY** — the actual loan-scoped employee lookup authorization implementation remains outside this task and keeps its previously defined phase boundary (Phase 4). **The file must NOT be created in this task — only its approved path/requirements are recorded here.** |
| Q2 | F-030 Update not-found signaling — `UpdateAsync` returns uniform `Result.Failure("Employee loan not found.")`; controller cannot distinguish it from other failures | **RESOLVED — Option B: Structured Failure** | Use a **structured failure mechanism** letting the Controller distinguish Not Found from other failures. Requirements: **HTTP 404** when the employee loan does not exist; **NO** inspecting/comparing error-message strings to determine failure type; **NO** broad shared `Result` contract change solely for this case. The precise implementation mechanism must be verified against existing project patterns during implementation planning (open technical verification item in §9.1 — not an open decision). |
| Q3 | F-030 Create 201 shape + direction of the 401-body fix | **RESOLVED** | Create returns **HTTP 201 Created** using **`CreatedAtAction(nameof(GetById), ...)`** with the created loan ID and response body. **BEFORE implementation:** verify `result.Data.Id` is populated on success and that `GetById` route binding supports the generated location — do not assume route names or response structures without verifying actual source (§9.1). **401 body:** make Cancel and Suspend consistent — **Cancel should return a response body like Suspend**, rather than a bare empty 401. |
| Q4 | F-031 fix option — loan-local vs. shared `ApiResult` | **RESOLVED — Option A** | Define a **LOCAL result type** for Employee Loans operations that do not return `data` (the three: suspend, resume, cancel). Keep the shared **`ApiResult` unchanged**. Avoid changing the response contract across unrelated application features. |
| Q5 | F-033/F-049 parameters — debounce delay, URL params, pageSize, back/forward, first-render init | **RESOLVED — all seven rules approved** | 1. Debounce duration: **300ms**, following the existing `EmployeeListPage.tsx` pattern. 2. Synchronize **`search`, `status`, and `pageNumber`** with URL parameters. 3. Keep **`pageSize` fixed at 10**; do **NOT** add it to the URL. 4. **Initialize page state from URL parameters** on direct page load. 5. **Reset `pageNumber` to 1** when search or status changes. 6. Support **browser Back and Forward** navigation, restoring the corresponding URL-driven state. 7. Use the **debounced search value in the query key**, not the immediate input value. **Do NOT expand into application-wide search or URL synchronization work (G8 loan-page scope).** |
| Q6 | F-030/F-040 verification vehicle — API-runtime checks vs. test harness vs. service-level tests | **RESOLVED — Option B** | Create an **HTTP integration test harness** using **`WebApplicationFactory`** or the appropriate existing-project-compatible approach. Planned tests must verify: controller HTTP behavior, HTTP status codes, response bodies and envelopes, `[FromBody]` binding behavior, relevant success and failure paths. **Existing service-level tests alone are NOT sufficient to prove HTTP behavior. Q6 authorizes the harness for the implementation plan ONLY — it does NOT authorize creating the harness or executing tests: harness not built, tests not added/run.** |

### 9.1 Remaining open technical verification items (implementation-planning checks — NOT decisions)

These are verification checks to perform during implementation planning. They are **not** unresolved decisions and do not affect decision closure:

- **Q2 mechanism verification:** confirm which structured-failure mechanism fits existing project patterns before implementing Update→404 — candidates observed in the original audit include the service throwing `NotFoundException` (middleware `{message}` shape precedent) vs. a structured failure surfaced through the `Result` envelope (GetById's `NotFound(result)` precedent). Verify against actual source during implementation planning; do not assume.
- **Q3 Create→201 verification:** verify `result.Data.Id` is populated on success and that `GetById` route binding supports the `CreatedAtAction`-generated location — do not assume route names or response structures without reading actual source.
- **Q6 harness-fit verification:** confirm `WebApplicationFactory` (or the chosen equivalent) is compatible with the existing project setup when the harness is actually built — which itself remains unauthorized (§11).

---

## 10. Excluded Work (explicitly out of this scope)

- **F-036** — remains gated/excluded.
- **F-012 frontend zod mirror** (Wave 2) — still missing (`employeeLoanSchema.ts:20`); requires separate authorization; status recorded only.
- **Loan-scoped employee lookup policy** (the actual code fix for F-021) — stays Phase 4 per U5.
- **F-021 doc file creation** — path now APPROVED per Q1 (`MicroERP.Frontend/EmployeeLoans-Permissions-Requirements.md`), but the file has **NOT** been created and its creation is **NOT authorized in this task**; only the approved path/requirements are recorded (§9, Q1).
- App-wide debounce or URL-param refactors (G8: loan-page scoped only; `PayrollAdjustmentListPage` and others intentionally untouched).
- Any new filter capability (employeeId/title/date filters on the list UI) — F-049 syncs existing controls only.
- Shared `types.ts` change — **remains excluded: Q4 resolved = Option A, which keeps `ApiResult` untouched.**
- The 17-vs-23 scope decision — not reopened; this audit covers only the six remaining items.
- All build/test/lint/i18n/browser/DB/server execution — not performed in Phase 0. **Also excluded under decision closure: HTTP harness creation and test execution (Q6 authorizes the harness for the implementation plan only — harness not built, tests not added/run); no git operations.**

---

## 11. Final Authorization Status

- **Phase 0 audit:** COMPLETE — **PASS with documented limitations.** The original limitation (six unresolved decisions in §9) is now closed: **Q1–Q6 are RESOLVED** (full decision text in §9). Remaining §9.1 items are implementation-planning verifications, not unresolved decisions.
- **Decision closure (2026-11-10):** COMPLETE — all six decisions approved and documented. Documentation closure for this report is current.
- **Wave 1 readiness review:** PENDING — a separate Agent 3 deliverable, **not yet issued**.
- **Implementation:** **NOT AUTHORIZED.** Approval of Q1–Q6 is decision closure only and does **NOT** authorize implementation. No source changes, no harness creation, no test execution, no builds/lint/typecheck, no database changes, no server or browser execution, and no git state-changing operations may begin without **separate, explicit user authorization**. A separate, explicit implementation authorization is required before any source change, test run, or TODO update.
- **Historical snapshot (original Phase 0 audit — preserved, not re-measured):** Working trees preserved: BE 189 porcelain / 0 staged @ `bf3d604`; FE 472 porcelain / 0 staged @ `393ef22` at preflight — unchanged by this audit. Final verification: BE still 189/0 @ `bf3d604`; FE 0 staged @ `393ef22` with untracked count grown beyond 472 solely from this report plus concurrent-window `.md` files (e.g. `LeavePolicy-Seeder-Audit.md`, `LeavePolicy-Special-Leave-Workflow-Audit.md`) that this audit did not create or modify — untracked totals drift while parallel windows work. Invariant: HEADs unchanged, nothing staged, and this report (`EmployeeLoans-Remaining-Scope-Baseline.md`) is the only file created by this audit.
- **Closure-date note (2026-11-10, decision closure):** the decision-closure update modified only this report file. No git command was run during the closure update; the snapshot values above remain the original Phase 0 audit's historical measurements and are deliberately not replaced with current values.

**IMPLEMENTATION REMAINS NOT AUTHORIZED — approval of decisions Q1–Q6 (§9) does not authorize implementation: no source modifications, no documentation-file creation, no harness creation, no test execution, no builds, no database changes, no server or browser execution, and no git state-changing operations may begin without separate explicit user authorization.**

**PHASE 0 ONLY — NO IMPLEMENTATION, NO SOURCE MODIFICATIONS, NO TODO CHANGES, NO BUILDS, NO TESTS, NO DATABASE CHANGES, NO SERVER OR BROWSER EXECUTION, AND NO GIT STATE-CHANGING OPERATIONS.**
