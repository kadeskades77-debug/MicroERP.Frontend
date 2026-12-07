# Window 1 — Leave Policy Balance Recalculation — Unified Implementation Plan

**Window:** Window 1 – Leave Policy · **Date:** 2026-11-11 (planning) / 2026-11-11 (decision closeout) · **Author:** Coordinator (synthesis of three independent agents)
**Status:** PLANNING DELIVERABLE — **ALL 20 DECISIONS (OD-1..OD-20) APPROVED AND DOCUMENTED. IMPLEMENTATION NOT AUTHORIZED.** No source code, DTO, entity, migration, database, API, or configuration change is made or authorized by this document. Approved delivery scope (OD-13) ≠ implementation authorization (explicitly not granted by the documentation closeout task).

**Frozen formula (must not be altered anywhere in this plan):**

```
NewBalance = max(NewEntitlementAsOfRecalculationDate - PreviouslyUsedDays, 0)
```

Historical `UsedDays` is preserved — never erased, recomputed-from-scratch, or rewritten.

**Approved storage mapping (OD-4, mapping A):** `TotalDays = Math.Max(NewEntitlement, UsedDays);` `UsedDays` unchanged; `RemainingDays = TotalDays − UsedDays` ≡ `max(NewEntitlement − PreviouslyUsedDays, 0)`; `TotalDays >= UsedDays` invariant preserved.

**Inputs:** `W1-Recalculation-Agent1-Business-Rules.md`, `W1-Recalculation-Agent2-Backend-Architecture.md`, `W1-Recalculation-Agent3-Frontend-Workflow-Tests.md` (all repo root of MicroERP.Frontend); canonical TODO `scripts/i18n-pending/TODO.md` (W1 Phase 0 §2.11 `:970`, Q-B7 Option C `:1045`, Window 3 ownership `:1173-1180`); `LeavePolicy-W2-*.md` decision documents.

**Tags:** `[DECIDED]` approved product decision · `[EVIDENCE]` verified static fact (file:line) · `[REQUIRED-CHANGE]` must be built (after authorization) · `[APPROVED-OD]` OD-1..OD-20 closeout ruling · `[TECHNICAL-OPEN]` implementation detail still open (no product decision needed) · `[RISK]`.

---

## 0. Decision closeout status (2026-11-11)

**All 20 approved decisions OD-1..OD-20 have been documented by their owning agents and integrated here. The "20 open decisions" status of the original plan is obsolete:**

| Range | Owner agent | Documented in | Status |
|---|---|---|---|
| OD-1..OD-9 (business rules) | Agent 1 | `W1-Recalculation-Agent1-Business-Rules.md` §0 (authoritative) + status updates §1.4/§3/§4/§5/§6/§7 (BR-Q1..Q10 all APPROVED) | **APPROVED / DOCUMENTED** |
| OD-10..OD-16 (architecture, authorization, audit) | Agent 2 | `W1-Recalculation-Agent2-Backend-Architecture.md` "Approved Decisions (OD-10…OD-16)" + §3.3/§6.5/§7.4/§8.6/§9.3/§9.5/§10 + ownership statement + BE-Q table | **APPROVED / DOCUMENTED** |
| OD-17..OD-20 (frontend, workflow, testing, handoff) | Agent 3 | `W1-Recalculation-Agent3-Frontend-Workflow-Tests.md` "Approved Decisions (OD-17 – OD-20)" + §1 (OD-19 evidence split) + §3.6 (approved workflow) + §7 (OD-17) + §8.1 (OD-20 verification) + FE-Q table | **APPROVED / DOCUMENTED** |

**Coordinator cross-agent consistency review (closeout):** PASS — see §0.1.

### 0.1 Cross-agent consistency review result

| Check | Result |
|---|---|
| All 20 ODs documented accurately (no reinterpretation/silent change) | ✅ PASS — verbatim-faithful in each owning document |
| Frozen formula unaltered in all five W1 documents | ✅ PASS — reproduced verbatim everywhere |
| No contradiction between the three agent documents | ✅ PASS — ownership lanes respected (Agent 1 = semantics, Agent 2 = architecture, Agent 3 = FE/tests/handoff) |
| No lost decisions | ✅ PASS — OD-1..OD-20 all present |
| Preview vs Apply never conflated; no automatic recalculation anywhere | ✅ PASS — OD-15 (precondition binding), OD-18 (save ⇒ cache invalidation only, no recalc), §3.6 workflow all explicit |
| No Window 2/Window 3 ownership leakage | ✅ PASS — OD-10 applied: W1 owns orchestration, W3 keeps generation, `EmployeeSpecialLeaveService` untouched |
| No unsupported technical assumptions invented (U3 stop-rule intact) | ✅ PASS — U3 monthly distribution remains BLOCKED; no rounding/cutoff algorithm invented |

**Cross-agent status residuals reconciled here (documents themselves stay within their ownership lanes; this plan records the cross-references):**

| Residual in | Text | Resolution |
|---|---|---|
| Agent 2 BE-Q3 "OPEN — Agent 1 semantic ruling still required" | storage mapping | **Resolved by OD-4 (mapping A)** — Agent 1's authority, documented in Agent 1 §0/§5.2/§5.3 |
| Agent 2 BE-Q4 "OPEN" | proration base + row scope | **Resolved by OD-2 (proration) + OD-3 (current-year scope)** — Agent 1's authority; W2 Q-4/U3 monthly distribution remains separately BLOCKED (stop-rule) |
| Agent 2 BE-Q5 "OPEN" | `PreviouslyUsedDays` source | **Resolved by OD-6 (stored counter as-is, no reconcile)** — Agent 1's authority; read-only drift diagnostic remains optional `[TECHNICAL-OPEN]` |
| Agent 3 FE-Q3 "OPEN — no OD covers endpoint permissions" | endpoint permission | **Resolved by OD-11 (reuse `HR.LeavePolicy.Update`)** — Agent 2's authority; role→permission *data* verification remains an evidence gap `[EVIDENCE-GAP]` |
| Agent 3 ownership note "`NewEntitlement…` semantics remain Q-3 [OPEN]" | W2 Q-3 register | OD-1 (date) + OD-2 (proration) + OD-3 (scope) resolve the W1 side; the W2 Q-3 register entry itself remains with its W2 owner (not modified) |

---

## 1. Confirmed decisions (unchanged; all agents cited, none reopened)

| # | Decision | Authority |
|---|---|---|
| D1 | Formula `NewBalance = max(NewEntitlementAsOfRecalculationDate - PreviouslyUsedDays, 0)`; negative resulting balance clamped to zero | `TODO.md:970` §2.11, `:1045` Q-B7 Option C, `:1177` |
| D2 | HR is offered an **explicit choice** when modifying a policy that has annual balances; **decline** ⇒ balances unchanged, new policy applies to future creation; **accept** ⇒ recalculation with used days preserved | `TODO.md:970(1)(2)(3)` |
| D3 | **No automatic recalculation** without explicit HR approval; impact on affected employees must be **SHOWN**; historical `UsedDays` preserved | `TODO.md:1045`; `LeavePolicy-Window2-Product-Decisions.md:64` |
| D4 | Entitlement input for Annual/Sick = backend-auto-calculated `MaximumDaysPerYear = round(DaysPerMonth × 12)`; Emergency uses manually entered `MaximumDaysPerYear` | `TODO.md:952` §2.2, `:956` §2.4; `LeavePolicyService.cs:123-131,235-245` `[EVIDENCE]` |
| D5 | Unpaid and Special-classified types (5–9) have `RequiresBalance = false`, produce no balance rows, are structurally out of scope | `TODO.md:950,958,960`; `LeaveBalanceGeneratorService.cs:51-52` `[EVIDENCE]` |
| D6 | Negative-balance pair (`AllowNegativeBalance`/`MaxNegativeDays`) applies only to Annual/Sick; disabled ⇒ zero | `TODO.md:962` §2.7; `LeavePolicyService.cs:142-155,219-232` `[EVIDENCE]` |
| D7 | Mid-year proration stays in `LeaveBalanceGenerator` (D4-scope Option B); U3 exact monthly distribution remains **BLOCKED by stop-rule** — no rounding/cutoff algorithm may be invented | `TODO.md:1046`, `:954` §2.3; W2 **Q-4** `LeavePolicy-W2-Unresolved-Questions.md:21` |
| D8 | Recalculation responsibility **belongs to Window 1**; must NOT move into Window 3 (`EmployeeLeaveBalanceService`/`LeaveBalanceGeneratorService`/`YearlyLeaveBalanceJob`); `EmployeeSpecialLeaveService` not redesigned | `TODO.md:1173-1180`, `:1171` |
| D9 | No invention of closed-period, carry-forward, or historical-snapshot rules | `TODO.md:970` forbid-list |
| D10 | W1 implements the HR-choice interaction **only if supportable without directly implementing the balance service**; otherwise document the integration contract only — **no simulated success** | `TODO.md:970`, default `:1016` |

*D10's contract-only default governed the planning phase; OD-13 now approves the full Preview/Apply build as the product target — the default remains in force only until a separate implementation authorization is granted.*

---

## 2. Existing implementation capabilities (verified; nothing here needs rebuilding)

**Backend `[EVIDENCE]`:**
- `LeavePolicyService` CRUD with W1 validators (auto-calc MDY, derived `RequiresBalance`, negative-pair rules, MDPR) — `LeavePolicyService.cs:14-320`; `LeavePolicyController` 5 CRUD verbs with `HRPermissions.LeavePolicy.*` — `LeavePolicyController.cs:25-116`.
- Balance storage: `EmployeeLeaveBalance { Year, LeaveType, TotalDays, UsedDays }`, computed `RemainingDays = TotalDays − UsedDays`, unique index `(EmployeeId, Year, LeaveType)` — `EmployeeLeaveBalance.cs:14-26`, `EmployeeLeaveBalanceConfiguration.cs:23-29`.
- `UsedDays` lifecycle: incremented only on Approve (`EmployeeLeaveService.cs:898-977`), decremented on Cancel with clamp ≥0 (`:1243-1316`), restore/reapply by special-leave service (`EmployeeSpecialLeaveService.cs:395-523`) — stored counter is the de-facto source of truth (**OD-6: used as-is**).
- Entitlement determination exists exactly once: `LeaveBalanceGeneratorService.GenerateForEmployeeAsync` (`:71-118`, month-granularity proration **OD-2 base**, `Math.Min` clamp, insert-only, skips existing rows `:56-67`).
- Infrastructure reusable as-is: explicit `BeginTransactionAsync` pattern (`EmployeeLeaveService.cs:887`), `IUnitOfWork.ExecuteAsync` (`UnitOfWork.cs:15-63`), `IAuditService.LogAsync` joining ambient transaction (`AuditService.cs:329-339`), `Result`/`ExceptionMiddleware` error surface, scoped DI (`Application\DependencyInjection.cs:144-146`).
- Test vehicle: `Tests\MicroERP.LeavePolicyTests\LeavePolicyServiceTests.cs` — 32 cases, InMemory pattern; **not registered in `Micro ERP.sln`** `[EVIDENCE]`; transactional cases must use real SQL Server per **OD-16**.

**Frontend `[EVIDENCE]`:**
- Full CRUD workflow: `src/features/leave/pages/{LeavePolicies,CreateLeavePolicy,UpdateLeavePolicy,LeavePolicyDetail}*`, routes gated by `RequirePermission(HR.LeavePolicy.*)` (`AppRouter.tsx:467-502`) + in-page `hasPermission` checks; zod schemas; `leavePolicyApi.ts:71-117`; `useLeavePolicies.ts` mutations invalidating `leaveKeys.policies.*` only (**OD-18 extends this to balance caches after successful save**).
- Permission strings FE↔BE match: `HR.LeavePolicy.{View,Create,Update,Delete}` (`permissions.ts:188-193` = `HRPermissions.cs:89-95`) — **OD-11: recalculation endpoints reuse `HR.LeavePolicy.Update`**.
- Reusable UX patterns: `ConfirmDialog` loading/success/error/snackbar flow (`UpdateLeavePolicyPage.tsx:218-240,447-458`), `getApiErrorMessage` (`apiError.ts:30-57`), balance-cache invalidation precedent (`useLeaveBalances.ts:34-38`), react-query `retry: 1` (`AppProviders.tsx:20-27`).
- W1 FE contract drift (H-3/R4) **statically fixed in current tree** (4 static bullets, Agent 3 §1): `maximumDaysPerRequest` present, `requiresBalance` no longer sent, `maximumDaysPerYear` naming, BE response has `LeaveTypeName`/`IsActive` — **runtime smoke check NOT performed ⇒ H-3/R4 remains OPEN/unverified per OD-19**.
- **OD-17 approved FE test strategy:** Vitest (unit/component) + Playwright (E2E) — not yet installed; installation is implementation work.

**What does NOT exist (the gap):** no recalculation/preview/choice endpoint anywhere (`LeavePolicyController` CRUD-only; repo grep `recalculat|preview` = attendance-only); no choice field in `UpdateLeavePolicyDto`; no impact computation; no policy versioning/effective dates; no recalc audit action constant; no FE choice UI; **no FE test framework at all** (no `test` script, 0 `*.test.*` files — factual current state, superseded as *strategy* by OD-17).

---

## 3. Required implementation changes (planned only; **authorization NOT granted** — OD-13 approves scope, this task authorizes nothing)

**Backend `[REQUIRED-CHANGE]` (from Agent 2 §10; W1-owned files only):**
1. New `Application\Features\Leaves\LeavePolicies\Recalculation\{ILeavePolicyRecalculationService, LeavePolicyRecalculationService}` — `PreviewAsync` (read-only impact list) + `ApplyAsync` (explicit-gate, transactional) — **ownership confirmed by OD-10**.
2. DTOs `RecalculationImpactDto` / `RecalculationApplyDto` (explicit-confirmation member + preview binding per **OD-15**) / `RecalculationResultDto`; FluentValidation validator (auto-registered via `Application\DependencyInjection.cs:105`). *Exact DTO shapes = `[TECHNICAL-OPEN]` (BE-Q9 remainder).*
3. `LeavePolicyController` += preview + apply endpoints; permission per **OD-11 (reuse `HR.LeavePolicy.Update`)**; registration in `Application\DependencyInjection.cs:146`.
4. Shared-file edit requiring sign-off: `Domin\Audit\AuditActions.cs` recalculation const (**OD-12** summary event; const naming = `[TECHNICAL-OPEN]`, BE-Q7 remainder).
5. Writes: **only** `EmployeeLeaveBalance.TotalDays` (per **OD-4 mapping A**) + **exactly one Summary Audit event** (OD-12, required fields: leave type; year; employee count; processed balance-row count; skipped-row count; execution timestamp; result; executing HR user identity; evidence of explicit Apply confirmation); `UsedDays`, `LeavePolicy`, leave records, and all Window 3/special-leave classes untouched.
6. Apply runs in **one all-or-nothing transaction (OD-14)**; Preview precondition protection (**OD-15**): Apply bound to exact reviewed preview, policy/balance change ⇒ reject + fresh Preview.
7. Scope rules: current-year rows only (**OD-3**); `RequiresBalance=true` types, only the modified type, no recalc while `IsActive=false`, false→true does not auto-trigger (**OD-5**); missing balance rows = Report Only, never created (**OD-8/OD-10**); absolute/idempotent apply (**OD-7**); same process for increase/decrease (**OD-9**); reference date = Apply execution timestamp, Preview/Apply same context (**OD-1**).

**Frontend `[REQUIRED-CHANGE]` (from Agent 3 §3; scope approved by OD-13; build awaits implementation authorization):**
1. `RecalculationChoiceDialog` component (impact table; Apply / Keep-unchanged / Cancel-edit), opened from `UpdateLeavePolicyPage.onSuccess` only when the server flags affected balances.
2. `leavePolicyApi.ts` += preview/apply functions; `useLeavePolicies.ts` += preview `useQuery` (`enabled: canUpdate`) + apply `useMutation` invalidating `policies.*` **and** balance keys (`employeeBalances`, `balanceSummary`, `myBalance`, `balanceReports`, `summary`).
3. **OD-18:** after any successful policy save, invalidate relevant balance caches for the affected leave type **even if Apply has not happened** — invalidation only; no persisted balance modification; no recalculation trigger.
4. EN+AR i18n keys under `leavePolicy.*`; feedback strictly via real responses (never simulated success, D10); expired/invalid preview ⇒ error + fresh preview required, never silent apply (Agent 3 §3.6 step 6).
5. Approved target workflow (Agent 3 §3.6): Save = policy only (no auto-recalc) → cache invalidation (OD-18) → Preview → explicit confirmation → Apply → expired-preview handling → result feedback.
6. Until the contract ships: **no choice UI, no recalculation messaging** (AC-1).

**Tests `[REQUIRED-CHANGE]`:** backend contract tests **RC-1…RC-12** (Agent 3 §6; transactional cases per **OD-16**: real SQL Server, isolated DB, commit + full-rollback-on-failure); FE tests **FE-1…FE-12** via **OD-17** tooling (Vitest + Playwright; coverage: Preview→confirmation→Apply, expired/invalid preview, success/failure, EN/AR + RTL/LTR); acceptance criteria **AC-1…AC-12** (Agent 3 §8).

---

## 4. Approved decision register (OD-1..OD-20 — all APPROVED 2026-11-11)

*Consolidated from BR-Q1..Q10, BE-Q1..Q10, FE-Q1..Q8; duplicates merged; original IDs preserved. This register replaces the original "Unresolved decisions" section — no OD remains open.*

### Business semantics (Agent 1 authority — OD-1..OD-9)
| ID | Approved decision | Supersedes | Cross-refs |
|---|---|---|---|
| **OD-1** ✅ | Recalculation reference date = **actual Apply execution timestamp** (not HR-selected, not period-start); Preview and Apply bound to the same approved reference context; no silent different date at Apply | BR-Q1, §1.4 open, W2 Q-3 date half | BE-Q4 date half, FE-Q4 |
| **OD-2** ✅ | Mid-year entitlement = **existing month-based proration** `round(remMonths × DaysPerMonth)` + existing `Math.Min` clamp; no invented U3 distribution/cutoff/rounding; unresolved U3 detail stays BLOCKED (stop-rule) | BR-Q2, BR-Q7 proration half | D7, W2 Q-4 (BLOCKED), BE-Q4 proration half |
| **OD-3** ✅ | Scope = **current-year `EmployeeLeaveBalance` records only**; previous-year rows unchanged; previous years NOT assumed closed | BR-Q3 | BE-Q4 scope half, W2 Q-3 scope half |
| **OD-4** ✅ | **Mapping A:** `TotalDays = Math.Max(NewEntitlement, UsedDays)`; `UsedDays` preserved; `RemainingDays = TotalDays − UsedDays` ≡ `max(New − Used, 0)`; `TotalDays >= UsedDays` invariant preserved | BR-Q4 (options A/B/C historical), BE-Q3 | §5.1 resolved |
| **OD-5** ✅ | Scope = `RequiresBalance = true` types; **only the modified leave type**; `IsActive=false` ⇒ no recalc; false→true ⇒ NO automatic trigger; recalculation = separate explicit event | BR-Q5, D5 partial | — |
| **OD-6** ✅ | `PreviouslyUsedDays` = **stored `EmployeeLeaveBalance.UsedDays` as-is**; no recompute from leave records; no reconciliation during recalculation | BR-Q6, BE-Q5 | V-1 drift diagnostic optional `[TECHNICAL-OPEN]` |
| **OD-7** ✅ | **Absolute recalculation:** result from current entitlement + unchanged stored `UsedDays`; repeated Apply with unchanged inputs = same result; no cumulative deductions | BR-Q8 | RC-12, BE-Q7/8 idempotency half |
| **OD-8** ✅ | Missing balance rows = **Report Only** (include in Preview/report); never create rows; generation stays Window 3 | BR-Q9 | OD-10, D8 |
| **OD-9** ✅ | **Same explicit HR-approved process** for entitlement increases and decreases; `UsedDays` preserved | BR-Q10 | RC-4 |

### Architecture, authorization and audit (Agent 2 authority — OD-10..OD-16)
| ID | Approved decision | Supersedes | Cross-refs |
|---|---|---|---|
| **OD-10** ✅ | **W1 owns Preview/Apply orchestration** (confirmed `ILeavePolicyRecalculationService`); W3 keeps balance generation; no missing-row creation; older "bulk = Window 2 (LeaveBalanceService)" plans **superseded** | BE-Q1, BE-Q2, `TODO.md:970` W2 assignment, W2 roadmap wave 10 | D8 |
| **OD-11** ✅ | Permission = **reuse `HR.LeavePolicy.Update`**; NO `HR.LeavePolicy.Recalculate` | BE-Q7 permission half, FE-Q3 | role→permission data `[EVIDENCE-GAP]` |
| **OD-12** ✅ | **One Summary Audit event per operation** with 9 required minimum fields (leave type; year; employee count; processed row count; skipped-row count; execution timestamp; result; executing HR user; explicit Apply confirmation evidence); NO per-row events; NO separate durable approval record | BE-Q8, §7.4 | const naming `[TECHNICAL-OPEN]` |
| **OD-13** ✅ | **Full Preview/Apply is the approved product target** (BE Preview endpoint, BE Apply endpoint, HR Preview+confirmation UI, Apply execution, Summary Audit; workflow starts from Leave Policy page after save). **This documentation task does NOT authorize source-code implementation** | FE-Q1 (contract-only vs build) | Phase 1b/2 scope |
| **OD-14** ✅ | **One all-or-nothing transaction**; any failure rolls back everything; no partial commits | BE-Q6 | §6.5, R-transaction |
| **OD-15** ✅ | **Preview precondition protection:** Preview read-only; Apply bound to exact reviewed Preview; policy/relevant balance change after Preview ⇒ reject + require fresh Preview; never silently apply a different result | BE-Q9 requirement half | R1 TOCTOU; binding mechanism `[TECHNICAL-OPEN]` |
| **OD-16** ✅ | **Real SQL Server-backed integration tests**, isolated test DB; test commit; test full rollback on failure; NO EF InMemory for transaction simulation | BE-Q10 | R5 |

### Frontend and handoff (Agent 3 authority — OD-17..OD-20)
| ID | Approved decision | Supersedes | Cross-refs |
|---|---|---|---|
| **OD-17** ✅ | FE testing = **Vitest** (unit/component) + **Playwright** (E2E); coverage: Preview→HR confirmation→Apply, expired/invalid preview, success/failure, EN/AR + RTL/LTR. Installation = implementation work (not done here) | FE-Q6 | Phase 3, R5 |
| **OD-18** ✅ | After successful policy save: **invalidate relevant balance caches for the affected leave type even without Apply**; no persisted balance modification; no recalculation trigger | FE-Q5, AC-8 | §3.6 step 2 |
| **OD-19** ✅ | H-3/R4 closure requires **(1) static closure review AND (2) runtime smoke check**; static alone insufficient; no runtime claim without evidence. **Status: static done, runtime NOT performed ⇒ H-3/R4 OPEN/unverified** | FE-Q7 | §0, Phase 3 |
| **OD-20** ✅ | Agent 3's document accepted as official **Window 2 hand-off artifact for H-1, R5, V-6, AC-12** — **verified EXISTS/COVERED on all four** (per-item verdicts, Agent 3 §8.1; V-6(b) R4-runtime caveat recorded) | FE-Q8, H-1/R5/V-6/AC-12 RFI | Phase 1a acceptance |

---

## 5. Critical technical risk analysis (coordinator synthesis)

### 5.1 OD-4 storage mapping — RESOLVED (mapping A approved)
The frozen formula returns a **clamped quantity**, but the row stores entitlement and computes `Remaining = TotalDays − UsedDays` (`EmployeeLeaveBalance.cs:25-26`). Three instantiations were analyzed (Agent 2 §5.3):

| Mapping | Write | Resulting `Remaining` | Consequences |
|---|---|---|---|
| **A ✅ APPROVED (OD-4)** | `TotalDays := max(New, Used)` | `= max(New−Used,0)` ✅ formula honored at *remaining* level | satisfies `UpdateAsync` guard `TotalDays ≥ Used` ✅; `TotalDays` shows `Used` when `Used > New`; utilization reports skew to 100% for clamped rows (accepted consequence) |
| ~~B~~ | `TotalDays := New` | can be **negative** ❌ vs clamp | rejected — contradicts clamp; guard rejects later manual edits when `New < Used` |
| ~~C~~ | `TotalDays := max(New−Used,0)` (literal W2 test wording) | **double-subtracts usage** ❌ | rejected — mathematically inconsistent; violates guard |

**OD-4 closes this:** mapping A honors the frozen formula, the clamp, `UsedDays` preservation, and the existing W3 guard simultaneously. Residual `[TECHNICAL-OPEN]`: report/utilization semantics for clamped rows (display choice, not a product decision).

### 5.2 Remaining risks `[RISK]`
- **R1 TOCTOU:** no rowversion anywhere (`BaseEntity.cs:4-18`) — **mitigated by OD-15** (precondition protection); binding mechanism specifics remain `[TECHNICAL-OPEN]` (BE-Q9 remainder).
- **R2 Concurrent writers:** `EmployeeSpecialLeaveService` mutates `UsedDays` with **no transaction** (`:177/:186/:255/:263`); apply never writes `UsedDays` (OD-6) — constraint protects the interaction; special-leave in-flight vs preview/apply remains `[TECHNICAL-OPEN]` (W2 O-5).
- **R3 Manual-edit guard collision:** **neutralized by OD-4 mapping A** (invariant always holds). Pre-OD-4 mappings B/C would have broken manual balance maintenance — historical.
- **R4 Silent divergence exists today:** plain `PUT /leave-policies/{id}` updates the policy and never touches balances (`LeavePolicyService.cs:178-277`) — the governed choice replaces *silent* divergence with an explicit decision; RC-7 guards it permanently; OD-18 cache invalidation limits interim staleness.
- **R5 Test-infrastructure gaps:** InMemory can't run `BeginTransactionAsync`; no `WebApplicationFactory` harness; `MicroERP.LeavePolicyTests` not in the `.sln`; no FE test framework installed — **OD-16/OD-17 select the vehicles** (SQL Server tests; Vitest+Playwright); installation/execution = Phase 3.
- **R6 Evidence gaps (unchanged):** live-DB `UsedDays` drift (V-1), role→permission assignments (data-level, needs DB/seed inspection), **runtime R4 confirmation (OD-19 — not performed)** — static analysis cannot close these.
- **R7 Generator interaction:** insert-only + unique index ⇒ generator cannot clobber recalculated rows; lazy generation can insert mid-run ⇒ apply re-queries inside its transaction (`LeaveBalanceGeneratorService.cs:56-67`, `EmployeeLeaveService.cs:1422-1435`).
- **R8 U3 stop-rule (preserved):** OD-2 fixes recalculation proration to the existing month-based approach; the separate U3 monthly-distribution product rule (exact-sum allocations) still has **no technical algorithm** and remains BLOCKED — document and stop; no invention (D7).

---

## 6. Required tests (consolidated)

- **Backend contract RC-1…RC-12** (Agent 3 §6): decline no-op · formula apply · clamp · increase · boundary values · preview↔apply consistency · **no auto-recalculation regression (RC-7)** · authorization · non-balance types no-op · concurrency · wire-contract drift guard · idempotency (RC-12 ↔ OD-7). Transactional cases per **OD-16** (real SQL Server, isolated DB, commit + full rollback).
- **Frontend FE-1…FE-12** (Agent 3 §7; tooling per **OD-17** Vitest + Playwright): no-fake-success · gated prompt · decline · accept+impact-shown · loading/double-submit · permission denied · server error · retry · EN/AR+RTL · stale-cache · contract regression · **expired/invalid preview (FE-12)**.
- **Acceptance AC-1…AC-12** (Agent 3 §8) — each traces to D2/D3/D10 or `[EVIDENCE]` patterns; AC-12 **VERIFIED** (OD-20).
- Constraint: all execution is Phase 3 work requiring separate authorization (this closeout task ran no builds/tests).

---

## 7. Phased implementation sequence (**Phase 0 COMPLETE; Phases 1a–4 NOT authorized by this document**)

```
Phase 0  DECISIONS ✅ COMPLETE (2026-11-11): OD-1..OD-20 all APPROVED and documented
   │        Acceptance met: every OD has a recorded ruling; formula unchanged; scope confirmed (OD-10);
   │        cross-agent consistency review PASS (§0.1)
   ▼
Phase 1a CONTRACT DOCUMENTATION: finalize §2.11 integration contract  [in-scope per D10; awaiting authorization]
   │        Acceptance: contract artifact accepted (OD-20 ✅ verified); matches approved endpoint scope (OD-13)
   ▼
Phase 1b BACKEND PREVIEW + APPLY  [scope approved by OD-13; REQUIRES EXPLICIT IMPLEMENTATION AUTHORIZATION]
   │        Inputs fixed by: OD-1, OD-2(+U3 stop-rule), OD-3, OD-4, OD-5, OD-6, OD-7, OD-8, OD-9,
   │        OD-10, OD-11, OD-12, OD-14, OD-15, OD-16
   │        Acceptance: RC-1..RC-9, RC-11, RC-12 green (transactional subset per OD-16);
   │        UsedDays byte-identical before/after on every apply; one Summary Audit event (OD-12);
   │        zero writes to W3/special-leave classes (diff evidence)
   ▼
Phase 2 FRONTEND CHOICE WORKFLOW  [requires Phase 1b; REQUIRES IMPLEMENTATION AUTHORIZATION]
   │        Inputs fixed by: OD-11, OD-13, OD-17, OD-18, §3.6 approved workflow
   │        Acceptance: AC-1..AC-11; FE-1..FE-12; EN+AR parity; balance caches invalidated
   │        after save (OD-18) and after accept
   ▼
Phase 3 VERIFICATION  [requires implementation authorization; tooling per OD-16/OD-17]
   │        Acceptance: backend suite incl. regression of existing 32 LeavePolicyTests;
   │        Vitest+Playwright suites; runtime R4 smoke check (OD-19) — only then may H-3/R4 close;
   │        user browser sign-off
   ▼
Phase 4 INTEGRATION REVIEW + CLOSEOUT
          Acceptance: contract FE↔BE matrix 0 drift; no W2/W3 file modified (git evidence);
          Window 2/3 dependency checklist updated (H-1/R5/V-6 closed via OD-20 artifact);
          final report status
```

**Dependency notes:** Phase 1a can start immediately (documentation only) but still awaits authorization like all implementation phases. Phase 1b and Phase 2 are strictly sequential (FE consumes the contract). Phase 3 partially overlaps late Phase 2 for manual scenarios. **U3/OD-2 stop-rule preserved:** mid-year recalculation uses the existing month-based proration (approved); the U3 monthly-distribution algorithm remains BLOCKED — if a future change requires it, document the blocker and stop (D7), while full-year recalculation proceeds.

---

## 8. Explicit statements

- This document is **analysis and planning + decision-integration only**: no source code, DTO, entity, validator, migration, database record, API, configuration, or test file was created or modified; no builds, tests, `dotnet ef`, database/SQL, application startup, browser, package installation, or git action was performed.
- The formula is reproduced verbatim and was not redesigned; `UsedDays` preservation is stated verbatim; `EmployeeSpecialLeaveService` and all Window 3 surfaces were read as evidence only.
- **All 20 decisions OD-1..OD-20 are APPROVED and documented** (§4); no product decision remains open. Remaining open items are `[TECHNICAL-OPEN]` implementation details (DTO shapes, preview-binding mechanism, audit const naming, drift-diagnostic display, special-leave in-flight interaction) and `[EVIDENCE-GAP]` items (live-DB drift, role→permission data, runtime R4) — none block implementation start once authorization is granted, except the U3 stop-rule (D7) which only blocks inventing U3 distribution semantics.
- **Approved delivery scope (OD-13) is NOT implementation authorization.** Phases 1a–4 are proposals awaiting explicit authorization; this plan authorizes nothing.

*End of unified plan.*
