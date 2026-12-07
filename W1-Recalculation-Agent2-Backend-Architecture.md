# Window 1 — Recalculation: Backend Architecture & Data-Integrity Analysis (Agent 2)

**READ-ONLY STATEMENT:** This document was produced by static repository reads only. No existing file was modified; no source code, DTO, entity, validator, migration, config, database record, TODO.md byte, or existing report was changed. No builds, tests, `dotnet ef`, database/SQL access, application startup, browser, or git mutations were performed. This is the single deliverable file of Agent 2 (Backend architecture track) of the three-agent Window 1 planning team.

**CLOSEOUT UPDATE:** This document was revised in place to incorporate the approved decisions **OD-10 … OD-16** (see the "Approved Decisions" section below). Only this file was edited during closeout — no source code, no other agent's document, no Unified Plan, no Final Coordinator Report, no `scripts\i18n-pending\TODO.md`, no git operations, no builds/tests. All original findings and evidence are preserved; items superseded by an OD are annotated in place as "superseded by OD-x" rather than deleted.

**FROZEN FORMULA (input to this analysis; semantics owned by Agent 1 — not reopened, not redesigned here):**

```
NewBalance = max(NewEntitlementAsOfRecalculationDate - PreviouslyUsedDays, 0)
```

Historical `UsedDays` must be preserved and never erased (TODO.md:970 §2.11; TODO.md:1045 Q-B7 Option C; TODO.md:1177).

**Claim tags:** `[EVIDENCE]` = verified static read with file:line · `[PROPOSAL]` = recommendation, not implemented · `[OPEN]` = undecided, listed in "Open decisions".

---

## Approved Decisions (OD-10 … OD-16) — AUTHORITATIVE

The seven decisions below are **approved and closed**. This document must not reopen, reinterpret, or silently change them. Where any candidate design, proposal, or open question elsewhere in this document conflicts with an OD, the OD wins; the original text is preserved in place and annotated with "superseded by OD-x" / "resolved by OD-x".

| OD | Decision (authoritative wording) | Closes |
|---|---|---|
| **OD-10 — Ownership** | Recalculation orchestration belongs to **Window 1**. W1 owns **Preview and Apply orchestration**. Do **not** move balance generation from Window 3. Do **not** create missing balance rows. Older plans assigning bulk recalculation ownership to Window 2 are **superseded**. This resolves BE-Q1: the recommended W1-owned `ILeavePolicyRecalculationService` approach (§3.3) is **confirmed**; the `TODO.md:970` W2-ownership text is **superseded**. | BE-Q1, BE-Q2 |
| **OD-11 — Permission** | Reuse **`HR.LeavePolicy.Update`**. Do **not** introduce `HR.LeavePolicy.Recalculate`. | BE-Q7 (permission half) |
| **OD-12 — Audit** | Use **one Summary Audit event per recalculation operation**. It must include at least: leave type; year; employee count; processed balance-row count; skipped-row count; execution timestamp; result; executing HR user's identity; evidence of explicit Apply confirmation. Do **not** create per-row Audit events. Do **not** create a separate durable approval record. | BE-Q8; §7.4; §9.3 per-row option |
| **OD-13 — Delivery Scope** | **Full Preview/Apply implementation is the approved product target.** The eventual deliverable includes: backend Preview endpoint; backend Apply endpoint; HR Preview and confirmation UI; Apply execution; Summary Audit. The workflow starts from the Leave Policy page after policy changes are saved. **HOWEVER, this documentation task does NOT authorize source-code implementation** — scope recorded as approved; **authorization NOT granted** in this task. | Scope note for §10 |
| **OD-14 — Transaction** | Use **one all-or-nothing transaction**. All targeted balance updates occur in one transaction. Any update failure rolls back the entire operation. No partially committed recalculation. | BE-Q6 |
| **OD-15 — Preview/Apply Concurrency** | Use **Preview precondition protection**. Preview is **read-only**. Apply must be **bound to the exact preview HR reviewed**. If the policy or relevant balance data changes after Preview, **reject Apply**; require a **fresh Preview**. Never silently apply a result different from the approved preview. | BE-Q9 (requirement half) |
| **OD-16 — Backend Transaction Tests** | Use **real SQL Server-backed integration tests**. Isolated test database. Test transaction commit. Test full rollback when an update fails. Do **not** rely on EF InMemory to simulate real transaction behavior. | BE-Q10 |

**Authorization boundary (OD-13):** recording these decisions and the plan in this document is documentation work only. Source-code implementation (endpoints, UI, services, validators, tests, registrations) is **not** authorized by this document.

---

## 1. Policy domain: current behavior (characterization)

1.1. `[EVIDENCE]` Entity `LeavePolicy` (`Domin\Entities\Policies\LeavePolicy.cs:6-20`) carries: `LeaveType`, `DaysPerMonth`, `MaximumDaysPerYear`, `AllowNegativeBalance`, `MaxNegativeDays`, `MaximumDaysPerRequest`, `RequiresBalance`. It extends `BaseEntity` (`Domin\Common\BaseEntity.cs:4-18`: `Id`, `CreatedOn`, `ModifiedOn`, `CreatedBy`, `ModifiedBy`, `IsActive`, `IsDeleted`) — **no version/rowversion concurrency token exists on any entity**.

1.2. `[EVIDENCE]` `LeavePolicyService` (`Application\Features\Leaves\LeavePolicies\Services\LeavePolicyService.cs:14-320`) is CRUD-only. `UpdateAsync` (`:178-277`) validates (`:181-193`), loads the policy row (`:196-199`), recomputes `DaysPerMonth`/`MaximumDaysPerYear`/negative pair/MDPR/`IsActive` (`:207-269`), saves once (`:272`). The full file references **only** `_context.LeavePolicies` — zero reads/writes of `EmployeeLeaveBalances` (confirmed by complete file read; corroborated by `LeavePolicy-W2-Agent2-Leave-Balance-Report.md:110`).

1.3. `[EVIDENCE]` `LeavePolicyService` injects **no audit service** (constructor `LeavePolicyService.cs:21-29`) — policy updates are currently unaudited (no `LogAsync` anywhere in the file).

1.4. `[EVIDENCE]` `LeavePolicyController` (`Micro ERP\Controllers\EmployeeLeave\LeavePolicyController.cs:9-117`) exposes exactly five CRUD verbs: GET all (`:25`), GET by id (`:42`), POST (`:61`), PUT (`:80`), DELETE (`:101`), guarded by `HRPermissions.LeavePolicy.View/Create/Update/Delete` (`:26,43,62,81,102`; constants at `Application\Authorization\Permissions\HRPermissions.cs:89-94`). **No preview/impact/choice/apply endpoint exists** (`LeavePolicy-W2-Window1-Dependency-Checklist.md:44` H-1; `LeavePolicy-W2-Agent2-Leave-Balance-Report.md:110`). *(OD-13 approves adding backend Preview and Apply endpoints plus HR Preview/confirmation UI as eventual product scope; implementation is not authorized in this documentation task.)*

1.5. `[EVIDENCE]` Validators are FluentValidation classes auto-registered from the Application assembly (`Application\DependencyInjection.cs:105` `AddValidatorsFromAssembly`) and invoked inside the service (`LeavePolicyService.cs:71-83, 181-193`). Services are registered scoped (`Application\DependencyInjection.cs:144-146`: `IEmployeeLeaveBalanceService`, `ILeaveBalanceGenerator`, `ILeavePolicyService`).

1.6. `[EVIDENCE]` Recalculation is 100% absent today: repo grep `recalc` = attendance-only; no impact computation, no approval gate, no formula application (`LeavePolicy-W2-Agent2-Leave-Balance-Report.md:110,197`).

---

## 2. Balance domain: current behavior and data sources (Window 3 surfaces — read-only evidence)

2.1. `[EVIDENCE]` Entity `EmployeeLeaveBalance` (`Domin\Entities\EmployeeLeaves\EmployeeLeaveBalance.cs:7-27`): `EmployeeId`, `Year`, `LeaveType`, `TotalDays` (int, the stored entitlement), `UsedDays` (int, stored usage counter), and computed `RemainingDays => TotalDays - UsedDays` (`:25-26`). There is no persisted "balance" column beyond `TotalDays`/`UsedDays`.

2.2. `[EVIDENCE]` DB constraint: unique index `(EmployeeId, Year, LeaveType)` (`MicroERP.Persistence\Configurations\EmployeeLeaveBalanceConfiguration.cs:23-29`); FK to Employee with `DeleteBehavior.Restrict` (`:13-16`). No concurrency token configured.

2.3. `[EVIDENCE]` **Naming note:** no file `LeaveBalanceService.cs` exists in the backend (glob `**/LeaveBalanceService.cs` → 0 matches). The Window 3 section's "`LeaveBalanceService`" (TODO.md:1124) maps to **`EmployeeLeaveBalanceService`** (`Application\Features\Leaves\EmployeeLeaveBalances\Services\EmployeeLeaveBalanceService.cs:11-156`), and "`LeaveBalanceGenerator`" maps to **`LeaveBalanceGeneratorService`** (`…\LeaveBalanceGeneratorService.cs:9-181`, registered `Application\DependencyInjection.cs:144-145`).

2.4. `[EVIDENCE]` `EmployeeLeaveBalanceService` behavior: `GetByEmployeeAsync` read (`:28-39`); `CreateAsync` inserts `UsedDays = 0` (`:70-86`); `UpdateAsync` writes **only** `TotalDays` and **rejects `TotalDays < UsedDays`** (`:103-130`, guard at `:117-119` "Total days cannot be less than used days"); `DeleteAsync` hard-`Remove` (`:135-155`). It performs no audit logging (constructor `:17-23`).

2.5. `[EVIDENCE]` `LeaveBalanceGeneratorService` behavior: `GenerateForEmployeeAsync` reads all policies (`:43-45`), **skips rows that already exist** (per employee/year/leaveType, `:56-67`), computes entitlement from `MaximumDaysPerYear` / hire-month proration (`:71-118`), inserts new rows with `UsedDays = 0` (`:122-134`), single `SaveChangesAsync` (`:139-140`). It **never updates an existing row**. `GenerateForYearAsync` has a global gate: if *any* balance row exists for the year, the whole year is skipped (`:166-180`).

2.6. `[EVIDENCE]` Background job `YearlyLeaveBalanceJob` (`Infrastructure\BackgroundJobs\YearlyLeaveBalanceJob.cs:20-38`) loops every 24 h calling `GenerateForYearAsync(DateTime.UtcNow.Year)`; registered as hosted service at `Infrastructure\DependencyInjection.cs:89`.

2.7. `[EVIDENCE]` Lazy generation: `EmployeeLeaveService.GetBalanceAsync` (`EmployeeLeaveService.cs:1409-1441`) invokes the generator when a balance row is missing (`:1422-1435`), then throws if still absent (`:1437-1438`). Generator + lazy path are therefore additional *insert* sources that a recalculation must tolerate.

2.8. `[EVIDENCE]` Read-side consumers of the two columns: `LeaveBalanceReportQueries` projects `UsedDays`/`TotalDays` into utilization percentages (`MicroERP.Persistence\Queries\LeaveBalanceReportQueries.cs:64-78, 92-128`).

---

## 3. Appropriate owner for recalculation within Window 1 ownership (candidate designs)

3.1. `[EVIDENCE]` Ownership constraint: "The following recalculation rule remains assigned to Window 1… Do NOT move this responsibility into Window 3. Window 3 components may need to remain compatible with this rule, but its implementation and closure belong to Window 1." (TODO.md:1173-1180, formula at `:1177`). `EmployeeSpecialLeaveService` must not be redesigned (TODO.md:1171).

3.2. `[EVIDENCE]` Tension (documented, not silently resolved): the earlier Window 1 Phase 0 text says "the actual bulk recalculation and existing-balance mutation workflow belongs to **Window 2 (LeaveBalanceService)**" and "do not modify LeaveBalanceService to execute the recalculation" (TODO.md:970); the W2 closeout assigned the workflow to "the balance layer" (`LeavePolicy-W2-Agent2-Leave-Balance-Report.md:110`, roadmap wave 10). Since `LeaveBalanceService` is now a **Window 3-owned surface** (TODO.md:1112,1121-1125), that older assignment is unimplementable without violating the current no-relocation rule → recorded as **BE-Q1**. *(**Resolved by OD-10:** the W1-owned `ILeavePolicyRecalculationService` orchestration approach is confirmed; the `TODO.md:970` W2-ownership text and the W2 closeout's "balance layer"/roadmap-wave-10 bulk-recalculation assignment are **superseded**; balance generation stays in Window 3; no missing balance rows are created. Evidence above preserved.)*

3.3. `[PROPOSAL → APPROVED by OD-10]` **Recommended owning component:** a **new Window-1-owned orchestration service**, e.g. `ILeavePolicyRecalculationService` / `LeavePolicyRecalculationService` under `Application\Features\Leaves\LeavePolicies\` (new `Recalculation\` subfolder), with two operations:
   - `PreviewAsync(policyId, ct)` → impact list (read-only; "impact SHOWN" per Q-B7 Option C, TODO.md:1045);
   - `ApplyAsync(dto, ct)` → explicit HR approval gate, then transactional apply of the frozen formula.
   Rationale `[PROPOSAL]`: it lives beside the W1-owned policy feature (`LeavePolicyService`/`LeavePolicyController` are W1-owned per the multi-agent structure, TODO.md:1010 "Agent 1 = Backend Leave Policy"), and it keeps recalculation out of every W3-named surface.

3.4. `[PROPOSAL]` What it must **read** (all read-only): the target `LeavePolicy` row (via `ILeavePolicyService.GetByIdAsync`/`GetAllAsync`, `LeavePolicyService.cs:47-64` — W2 Architecture RFI already prefers generator/policy reads via `ILeavePolicyService`, `LeavePolicy-W2-Agent2-Leave-Balance-Report.md:231`); affected `EmployeeLeaveBalance` rows; `Employee.LeaveType`-relevant employee data for display; optionally `EmployeeLeave` rows for a read-only drift diagnostic (see §4).

3.5. `[PROPOSAL]` What it must **write**: **only the entitlement column of balance rows** (`EmployeeLeaveBalance.TotalDays`), plus audit records (**OD-12:** exactly one Summary Audit event per operation — no per-row Audit events, no separate durable approval record). `UsedDays` is never written. No `LeavePolicy` mutation inside apply (the policy row is updated by the existing W1 `UpdateAsync` path). No creation/deletion of balance rows (generator/CRUD own that — **OD-10:** do not create missing balance rows). No writes to `EmployeeLeave`, `EmployeeSpecialLeave`, or any Window 3 class.

3.6. `[PROPOSAL]` Rejected alternatives (recorded for the coordinator): (a) routing apply through `EmployeeLeaveBalanceService.UpdateAsync` — it is a W3 surface *and* its guard blocks the clamped outcome (see §5.3, BE-Q3); (b) extending `LeavePolicyService.UpdateAsync` to auto-mutate balances — violates "NO automatic recalculation without explicit approval" (TODO.md:1045); (c) executing recalculation inside the generator/job — relocates scope into Window 3 (TODO.md:1179).

---

## 4. `PreviouslyUsedDays`: reliable calculation — data-integrity view

4.1. `[EVIDENCE]` The authoritative runtime value is the **stored counter** `EmployeeLeaveBalance.UsedDays`, mutated incrementally:
   - approve: `UsedDays += ` Sick `:907`, Emergency `:925`, Annual (multi-year split loop) `:955`, Annual-from-sick `:977` (`EmployeeLeaveService.cs:864-999`);
   - cancel: `UsedDays -= ` with **clamp at 0** — Sick `:1243-1246`, Emergency `:1264-1267`, Annual split `:1297-1300`, Annual-from-sick `:1313-1316` (`:1185-1318`);
   - `EmployeeSpecialLeaveService` restore/reapply also mutates the same counter: `-=` at `:395,417,439`, `+=` at `:485,504,523` (`EmployeeSpecialLeaveService.cs:362-527`).

4.2. `[EVIDENCE]` Which statuses count: balances are touched **only on Approve** (status gate `EmployeeLeaveService.cs:881-883`; `LeaveStatus` enum `Domin\Enums\LeaveStatus.cs:5-9` = Unknown/Pending/Approved/Rejected/Cancelled). `RejectAsync` changes status only — zero balance access (`:1070-1141`). Pending never deducts. Therefore an aggregate over leave records would be `Status == Approved` only.

4.3. `[EVIDENCE]` Aggregation rules that would have to be mirrored if an aggregate were used: per-day working-day counting excluding Fridays/holidays/Approved-special-leaves (`CalculateLeaveDaysByYearAsync`, `EmployeeLeaveService.cs:1512-1586`); Annual leaves split across years (`:939-956`); a Sick leave's `AnnualDays` charged to the Annual balance with a sufficiency check (`:960-977`); year key = `leave.StartDate.Year` for Sick/Emergency (`:904, :922`).

4.4. `[EVIDENCE]` **Drift risk is real and documented:** cancel/special-restore paths clamp negatives at 0 (`:1245-1246` etc.), so the counter can diverge from any recomputed sum; `EmployeeSpecialLeaveService` re-applies Annual usage as full `leave.TotalDays` against `leave.StartDate.Year` (`:485`) while approve splits across years (`:955`) — an asymmetry; live-DB drift magnitude is an open evidence gap (V-1, `LeavePolicy-W2-Unresolved-Questions.md:55`).

4.5. `[PROPOSAL]` **Recommendation:** `PreviouslyUsedDays := EmployeeLeaveBalance.UsedDays` **as stored** — it is the value every enforcement path reads (`EmployeeLeaveService.cs:967-969` remaining check), and the decision requires it be *preserved*, not recomputed or repaired. An `Approved`-aggregate may be computed **read-only as a drift diagnostic** shown in the impact preview (flagging rows where aggregate ≠ counter), but must never overwrite the counter (repairing history is not authorized).

4.6. `[OPEN]` Edge cases to be settled with Agent 1/coordinator: rows where `UsedDays` was clamped (counter < true sum); legacy leave types 5–9 (V-1, `Unresolved-Questions.md:55`); employees whose balance row is missing at recalculation time (generator lazily creates with `UsedDays=0`, `EmployeeLeaveService.cs:1422-1435`); cross-year Annual usage attributed by `StartDate.Year` in special-leave restore but by split in approve.

---

## 5. Interaction with existing balances: which fields change, which must never change

5.1. `[PROPOSAL]` Changed by recalculation: **only `EmployeeLeaveBalance.TotalDays`** for in-scope rows (scope itself = BE-Q4/Q-3). Never changed: **`UsedDays`** (frozen decision, TODO.md:1045,1177), `EmployeeLeave` records and statuses, `EmployeeSpecialLeave` rows, `LeavePolicy` rows (policy update is a separate W1 operation), audit history, `Year`/`LeaveType`/`EmployeeId` keys.

5.2. `[EVIDENCE]` Generator conflict risk is low: the generator inserts only missing rows (`LeaveBalanceGeneratorService.cs:56-67`) and never updates existing ones, so it cannot overwrite a recalculated `TotalDays`. Its 24-h job and global year gate (`:169-175`) are unaffected by value changes.

5.3. `[EVIDENCE]` **Storage-mapping conflict (critical, BE-Q3):** the frozen formula's result is a clamp≥0 quantity, but the row stores entitlement separately from usage (`RemainingDays = TotalDays - UsedDays`, `EmployeeLeaveBalance.cs:25-26`).
   - Mapping A — `TotalDays := max(New, UsedDays)` (so computed remaining equals the clamped result): keeps `RemainingDays ≥ 0`, but `TotalDays` no longer equals entitlement when `Used < New` is false, and `TotalDays` may exceed `NewEntitlement`;
   - Mapping B — `TotalDays := NewEntitlement`: `TotalDays` stays true entitlement, but computed `RemainingDays` can be **negative**, contradicting the clamp;
   - Mapping C — W2's test wording `TotalDays = max(New − Used, 0)` (`LeavePolicy-W2-Agent2-Leave-Balance-Report.md:276`) double-subtracts usage in `RemainingDays`.
   Additionally, `EmployeeLeaveBalanceService.UpdateAsync` **rejects `TotalDays < UsedDays`** (`:117-119`), which blocks Mapping C (and Mapping B when `New < Used`) for any subsequent manual edit. Which mapping instantiates the frozen formula is **Agent 1's semantic call** → **BE-Q3** (not decided here).

5.4. `[EVIDENCE]` Downstream readers affected by whichever mapping wins: approve-path sufficiency check `annualBalance.TotalDays - UsedDays` (`EmployeeLeaveService.cs:967-975`); report utilization (`LeaveBalanceReportQueries.cs:64-78`); `RemainingDays` projection for DTOs (`EmployeeLeaveBalanceMappings.cs`).

5.5. `[EVIDENCE]` History preservation risks outside recalculation (pre-existing, unchanged by this plan): `EmployeeLeaveBalanceService.DeleteAsync` hard-deletes a row (`:135-155`) and regeneration recreates it with `UsedDays = 0` (`LeaveBalanceGeneratorService.cs:133`) — prior usage silently forgotten (`LeavePolicy-Leave-Balance-Service-Audit.md:151`). Recalculation must not add a second path with the same failure mode (i.e., no delete+recreate strategy) `[PROPOSAL]`.

---

## 6. Transaction boundaries and atomicity (existing patterns)

6.1. `[EVIDENCE]` Established in-feature pattern: explicit `await _context.Database.BeginTransactionAsync(ct)` … `SaveChangesAsync` … `CommitAsync` inside try, used by leave approve (`EmployeeLeaveService.cs:887-889, 998-1019`) and cancel (`:1222-1224`); `IApplicationDbContext` exposes the `Database` facade (`Application\Common\Interfaces\IApplicationDbContext.cs:83`).

6.2. `[EVIDENCE]` A reusable UoW exists: `IUnitOfWork.ExecuteAsync(action)` opens a transaction, commits, and rolls back on exception (`MicroERP.Persistence\Services\UnitOfWork.cs:15-63`), registered scoped (`MicroERP.Persistence\DependencyInjection.cs:43`), used by `EmployeeService.cs:29`, `DepartmentService.cs:22`, `PositionAssignmentLock.cs:11`.

6.3. `[EVIDENCE]` `AuditService.LogAsync` performs its own `AddAsync` + `SaveChangesAsync` on the **same scoped** `IApplicationDbContext` (`Infrastructure\Services\AuditService.cs:14, 18-26, 329-339`; scoped registration `MicroERP.Persistence\DependencyInjection.cs:35-40`), so calling it *inside* an ambient transaction joins that transaction — exactly how approve does it (`EmployeeLeaveService.cs:1001-1016` before commit `:1018`).

6.4. `[EVIDENCE]` Counter-example (risk evidence): `EmployeeSpecialLeaveService` performs multi-step balance mutations across **two `SaveChangesAsync` calls with no transaction** (`:177` then `:186`; `:255` then `:263`; no `BeginTransaction` in the file).

6.5. `[PROPOSAL → APPROVED as requirement by OD-14]` Apply must run as **one all-or-nothing transaction** (direct `Database.BeginTransactionAsync` or `IUnitOfWork.ExecuteAsync`) covering: re-read policy + balances, compute, write `TotalDays`, write the Summary Audit event, commit. **OD-14 (exact requirement):** all targeted balance updates occur in one transaction; any update failure rolls back the entire operation; no partially committed recalculation. Atomicity gives restart-mid-run safety (rollback ⇒ no partial application). Original open item "Bulk-size/chunking tradeoff if row counts are large → **BE-Q6**" is **superseded by OD-14** (single all-or-nothing transaction; chunked batches + resumability marker rejected — BE-Q6 closed).

---

## 7. Duplicate execution / idempotency protection

7.1. `[EVIDENCE]` Precedents: generator's per-row existence check (`LeaveBalanceGeneratorService.cs:56-67`); unique index `(EmployeeId, Year, LeaveType)` (`EmployeeLeaveBalanceConfiguration.cs:23-29`) — DB-level duplicate-row protection exists.

7.2. `[PROPOSAL]` Natural idempotency: `Apply` computes `TotalDays := f(currentPolicy, UsedDays)`; re-running with unchanged inputs rewrites identical values (no-op in effect). Double-click ⇒ two concurrent applies both reading the same inputs converge to the same values **unless** an interleaved approve/cancel changes `UsedDays` between read and write (see §8). Mitigations `[PROPOSAL]`: compute inside the transaction; re-read `UsedDays` inside the same transaction; optional precondition (preview token / policy `ModifiedOn` stamp, see BE-Q9). *(Precondition is now a **requirement** per OD-15 — Preview precondition protection with reject + fresh Preview on change; the specific binding mechanism remains open as the BE-Q9 technical remainder.)*

7.3. `[EVIDENCE]` Server restart mid-run: with a single transaction there is no partial state to resume (rollback); without one, partial application would be undetectable — no recalculation journal/marker entity exists today (no such table in `IApplicationDbContext`, `IApplicationDbContext.cs:19-86`).

7.4. `[OPEN → RESOLVED by OD-12]` Whether "accept" is stored as an HR choice record (needed for audit-grade "explicit approval" and for decline⇒no-op evidence) or derived from the audit log is undecided → BE-Q7/BE-Q8. *(**OD-12:** no separate durable approval record; evidence of explicit Apply confirmation is carried in the one Summary Audit event. Behavior on decline/not-confirmed is not specified by OD-12 and is not invented here — remains an implementation detail under BE-Q8/OD-12.)*

---

## 8. Concurrency risks

8.1. `[EVIDENCE]` Parallel policy edits: `LeavePolicyService.UpdateAsync` is last-writer-wins — no token, single save (`:196-272`; `BaseEntity.cs:4-18` has no version). A policy edited between preview and apply changes `NewEntitlement` under the approver's feet. *(**OD-15** requires exactly this case to be caught: policy changed after Preview ⇒ reject Apply, fresh Preview required.)*

8.2. `[EVIDENCE]` Concurrent HR approvals/cancellations mutate the same `UsedDays` counters the formula reads (`EmployeeLeaveService.cs:907-977, 1243-1316`), each inside its own transaction (`:887, :1222`). A preview computed earlier shows stale `PreviouslyUsedDays`. *(**OD-15:** relevant balance data changed after Preview ⇒ Apply rejected, fresh Preview required — never silently apply the stale/different result.)*

8.3. `[EVIDENCE]` Generator concurrency: job runs on a 24-h timer (`YearlyLeaveBalanceJob.cs:34-36`) and lazy generation fires from request paths (`EmployeeLeaveService.cs:1422-1435`). It is insert-only with a unique index, so it cannot clobber recalculated values, but it can insert *new* rows mid-run (created from the current policy — consistent) — apply should tolerate rows appearing (re-query inside transaction) `[PROPOSAL]`.

8.4. `[EVIDENCE]` `EmployeeSpecialLeaveService` restore/reapply reads and writes balances with **no transaction and no locking** (`:362-527`, saves at `:177/:186/:255/:263`) → lost-update risk if it runs concurrently with apply; it only touches `UsedDays`, so apply must not write that column (§5.1) — this constraint also *protects* the interaction `[PROPOSAL]`.

8.5. `[EVIDENCE]` No optimistic-concurrency infrastructure exists to lean on (no `[Timestamp]`/`IsRowVersion` in configurations; only the unique index in `EmployeeLeaveBalanceConfiguration.cs`). Concurrency test infrastructure exists (`Tests\MicroERP.ConcurrencyTests\…`, e.g. `TriggerRejectionHandlingTests.cs:59`) but nothing covers balances.

8.6. `[PROPOSAL → APPROVED as requirements by OD-14 + OD-15]` Minimum safe posture: **single all-or-nothing transaction** (**OD-14**: all targeted balance updates in one transaction; any update failure rolls back the entire operation; no partially committed recalculation) + **Preview precondition protection** (**OD-15**): Preview is read-only; Apply must be bound to the exact preview HR reviewed; if the policy or relevant balance data changes after Preview, reject Apply and require a fresh Preview; never silently apply a result different from the approved preview. Re-read of policy and balances inside the transaction remains part of the design. Original text: "document TOCTOU as accepted-or-mitigated per BE-Q9" — the *requirement* is now closed by OD-15; the *binding mechanism specifics* not covered by OD-15 (e.g. preview-token shape vs `ModifiedOn` stamp, exact DTO fields, how "relevant balance data" change is detected) remain open as **BE-Q9 technical remainder**.

---

## 9. Audit requirements and failure handling

9.1. `[EVIDENCE]` Audit infrastructure exists: entity `AuditLog` (`Domin\Audit\AuditLog .cs:6-27`: `UserId`, `UserName`, `Action`, `EntityName`, `EntityId`, `OldValues`, `NewValues`, `IpAddress`, `UserAgent`); `IAuditService.LogAsync(action, entityName, entityId, oldValues, newValues, ct)` (`Infrastructure\Services\AuditService.cs:264-340`, persists immediately at `:329-339`); read side `AuditService.GetAllAsync/GetByIdAsync` (`:31-147`) + `AuditController`.

9.2. `[EVIDENCE]` `AuditActions` has **no recalculation-specific constant** (`Domin\Audit\AuditActions.cs:5-55`; nearest generic = `Run` at `:55`, or `Update` at `:7`). `LeavePolicyService` performs no audits at all (§1.3) — so today neither the policy edit nor any balance change is traceable.

9.3. `[PROPOSAL → APPROVED in part by OD-12]` Apply must emit at least: one summary audit entry (action, policy id, recalculation date, counts, rows changed/unchanged/clamped) with `OldValues`/`NewValues` capturing per-row `TotalDays` transitions — either as one aggregated JSON payload or one entry per row (volume concern with many employees → BE-Q8). Use a dedicated action constant if the coordinator approves adding a const to the shared `AuditActions` file (BE-Q7). **OD-12 (authoritative):** **one Summary Audit event per recalculation operation**, including at least: leave type; year; employee count; processed balance-row count; skipped-row count; execution timestamp; result; executing HR user's identity; evidence of explicit Apply confirmation. **No per-row Audit events** (the "one entry per row" option above is **superseded by OD-12**); **no separate durable approval record** (BE-Q8 closed). The action-constant naming / authorization to touch shared `Domin\Audit\AuditActions.cs` remains an open technical question (BE-Q7 remainder); the exact shape of the aggregated payload (e.g. whether `OldValues`/`NewValues` carry per-row `TotalDays` transitions) is an implementation detail not specified by OD-12.

9.4. `[EVIDENCE]` Failure surfaces: services return `Result`/`Result<T>` (`Application\Common\Models\Result.cs`); controllers map `Success ? Ok : BadRequest` (`LeavePolicyController.cs:35-37` etc.); unhandled exceptions flow through `ExceptionMiddleware` catching `NotFoundException`/`ValidationException`/`BusinessException`/`Exception` → status codes (`Micro ERP\Middleware\ExceptionMiddleware.cs:28-78`). In-transaction rollback on throw is the pattern (`UnitOfWork.cs:30-36`, approve's try/commit `:892-1019`).

9.5. `[PROPOSAL → APPROVED by OD-14]` Apply returns a `Result` with counts + failures; on any row failure → rollback entire apply and return failure (all-or-nothing), never a silent partial success (consistent with "do not simulate successful recalculation", TODO.md:1016). **OD-14:** any update failure rolls back the entire operation; no partially committed recalculation.

---

## 10. Required backend changes (PLAN ONLY — files/classes/endpoints likely touched; no code written)

**Scope status (OD-13):** full Preview/Apply implementation is the **approved product target** — eventual deliverable: backend Preview endpoint; backend Apply endpoint; HR Preview and confirmation UI; Apply execution; Summary Audit; workflow starts from the Leave Policy page after policy changes are saved. **Authorization is NOT granted** by this documentation task: nothing in §10 may be implemented from this task alone. The items below remain a plan.

10.1 `[PROPOSAL]` New (W1-owned, Leave Policy feature area):
- `Application\Features\Leaves\LeavePolicies\Recalculation\ILeavePolicyRecalculationService.cs`
- `Application\Features\Leaves\LeavePolicies\Recalculation\LeavePolicyRecalculationService.cs`
- DTOs: `RecalculationImpactDto` (per-employee rows: current entitlement, `PreviouslyUsedDays`, `NewBalance`, flags), `RecalculationApplyDto` (policy id + explicit-confirmation member + optional preview token), `RecalculationResultDto`
- `Validators\RecalculationApplyDtoValidator.cs` (auto-registered via `Application\DependencyInjection.cs:105`)

*Exact DTO shapes (members, optionality, preview-token/confirmation fields) are not decided by OD-10…OD-16 — open technical detail (see open-questions table, BE-Q9 remainder).*

10.2 `[PROPOSAL]` Modified (W1-owned surfaces only):
- `Micro ERP\Controllers\EmployeeLeave\LeavePolicyController.cs` — add preview + apply endpoints (e.g. POST `api/leave-policies/{id}/recalculation/preview`, POST `…/recalculation/apply`), **permission per OD-11: reuse `HRPermissions.LeavePolicy.Update`** (`HRPermissions.cs:93`) — do **not** introduce `HR.LeavePolicy.Recalculate`
- `Application\DependencyInjection.cs` — register the new service next to `:146`
- optionally `Domin\Audit\AuditActions.cs` — add a recalculation action const (shared file → **still open**, BE-Q7 remainder: authorization + naming not settled by OD-11/OD-12)

10.3 `[PROPOSAL → APPROVED as requirement by OD-16]` Tests (plan only): **real SQL Server-backed integration tests on an isolated test database** — test transaction commit; test full rollback when an update fails; do **not** rely on EF InMemory to simulate real transaction behavior (OD-16, BE-Q10 closed). Non-transactional preview/formula/gate logic may still use existing test patterns (e.g. `Tests\MicroERP.LeavePolicyTests\LeavePolicyServiceTests.cs:17-35`), but transaction behavior must be proven against real SQL Server. **Caveat** `[EVIDENCE]`: InMemory cannot run `BeginTransactionAsync` (noted in `Tests\MicroERP.SelfServiceTests\AttendanceCorrectionPhase2Tests.cs:26`, `EmployeeLoanCreateTests.cs:19`) and there is no HTTP-level harness (zero `WebApplicationFactory` usage, `EmployeeLoans-Remaining-Scope-Baseline.md:28`) — evidence preserved; OD-16 selects the SQL-backed vehicle over a UoW seam.

10.4 `[PROPOSAL]` Explicitly **NOT touched** (regression protection for Window 3 and special leave): `LeaveBalanceGeneratorService`, `ILeaveBalanceGenerator`, `EmployeeLeaveBalanceService`, `EmployeeLeaveBalancesController`, `YearlyLeaveBalanceJob`, `EmployeeSpecialLeaveService`, `EmployeeLeaveService` balance logic, `LeavePolicy` entity/migrations.

10.5 `[EVIDENCE]` Regression risks to Window 3 services if the mapping in BE-Q3 lands badly:
- `EmployeeLeaveBalanceService.UpdateAsync` guard (`:117-119`) starts rejecting manual edits when `TotalDays < UsedDays` after a clamped apply → manual balance maintenance breaks for exactly the affected employees;
- approve-path check `TotalDays - UsedDays` (`EmployeeLeaveService.cs:967-975`) sees negative/zero remaining → Sick→Annual consumption behavior changes for reduced-entitlement employees (interacts with unresolved Q-B6, `Unresolved-Questions.md:19`);
- report/utilization math (`LeaveBalanceReportQueries.cs:64-78`) skews;
- generator unaffected (insert-only, §5.2) `[EVIDENCE]`;
- special-leave restore/reapply unaffected because it only touches `UsedDays` (`EmployeeSpecialLeaveService.cs:395-523`) `[EVIDENCE]`;
- Window 3's own open items (idempotency/concurrency/transaction boundaries rows 10–12, TODO.md:1195-1197) remain OPEN — this plan does not close them on Window 3's behalf `[EVIDENCE]`.

---

## Ownership & boundary statement

- **Window 1 keeps the recalculation responsibility (OD-10).** `NewBalance = max(NewEntitlementAsOfRecalculationDate - PreviouslyUsedDays, 0)` is implemented and closed by Window 1 (TODO.md:1173-1180, formula `:1177`, "Do NOT move this responsibility into Window 3" `:1179`). W1 owns **Preview and Apply orchestration** via the confirmed W1-owned `ILeavePolicyRecalculationService` (§3.3). `[EVIDENCE]` + **OD-10**
- **Window 3 owns balance generation (OD-10):** `LeaveBalanceGeneratorService`, `ILeaveBalanceGenerator`, `YearlyLeaveBalanceJob` generation paths stay in Window 3 — **not moved** to W1; recalculation **must not create missing balance rows** (§2.5–2.7 insert sources are tolerated by re-query inside the transaction, §8.3, but are not owned or altered by this plan).
- **Window 3 surfaces are consumed read-only / not modified:** `EmployeeLeaveBalanceService`, `LeaveBalanceGeneratorService`, `YearlyLeaveBalanceJob` are read as evidence and, where needed, consumed via existing read paths (`ILeavePolicyService`, `IApplicationDbContext` query paths) — none of their classes, interfaces, or registrations are edited by this plan. `[PROPOSAL]`
- **`EmployeeSpecialLeaveService` is untouched** (TODO.md:1171; mission constraint). Its `UsedDays` restore/reapply behavior is treated as an external concurrent writer that the design must not collide with (§8.4). `[EVIDENCE]`
- **Conflict resolved by OD-10 (superseded items preserved above):** the older assignment of the *bulk workflow* to "Window 2 (LeaveBalanceService)" (TODO.md:970; `LeavePolicy-W2-Agent2-Leave-Balance-Report.md:110`; roadmap wave 10) pointed at a Window 3-owned surface and collided with TODO.md:1179. **OD-10 supersedes those older plans:** recalculation orchestration (Preview + Apply) belongs to Window 1; the `TODO.md:970` W2-ownership text is superseded; older plans assigning bulk recalculation ownership to Window 2 are superseded; balance generation remains Window 3; no missing balance rows are created. Evidence of the original conflict is preserved in §3.2 (BE-Q1 closed). `[EVIDENCE]` + **OD-10**
- **Permission (OD-11):** the recalculation endpoints reuse `HR.LeavePolicy.Update`; no `HR.LeavePolicy.Recalculate` permission is introduced.
- **Audit (OD-12):** exactly one Summary Audit event per recalculation operation carrying the required minimum fields (leave type; year; employee count; processed balance-row count; skipped-row count; execution timestamp; result; executing HR user's identity; evidence of explicit Apply confirmation); no per-row Audit events; no separate durable approval record.
- **Transaction (OD-14):** one all-or-nothing transaction over all targeted balance updates; any update failure rolls back the entire operation; no partially committed recalculation.
- **Concurrency (OD-15):** Preview precondition protection — Preview read-only; Apply bound to the exact preview HR reviewed; policy or relevant balance data changed after Preview ⇒ reject Apply and require a fresh Preview; never silently apply a result different from the approved preview.
- **Tests (OD-16):** transaction behavior is proven by real SQL Server-backed integration tests on an isolated test database (commit + full-rollback-on-failure cases); EF InMemory is not relied on for transaction simulation.
- **Scope (OD-13):** full Preview/Apply implementation is the approved product target (backend Preview endpoint, backend Apply endpoint, HR Preview and confirmation UI, Apply execution, Summary Audit; workflow starts from the Leave Policy page after policy changes are saved) — but **authorization for source-code implementation is NOT granted** by this documentation task.
- **Formula semantics are frozen** and owned by Agent 1; where storage mapping or entitlement-as-of-date semantics are under-specified, they are escalated (BE-Q3, BE-Q4) rather than decided here. `[EVIDENCE]`

---

## Open decisions (BE-Q1 … BE-Q10) — status after OD-10 … OD-16

Status legend: **APPROVED (OD-x)** = closed by an approved decision · **PARTIALLY APPROVED** = the OD closed part of the question; the remainder stays open as an explicit technical question · **OPEN** = not covered by OD-10…OD-16; decision still required (no answer invented here).

| # | Decision | Why open (original) | Status | Evidence |
|---|---|---|---|---|
| **BE-Q1** | Scope-evolution conflict: older docs assign the bulk workflow to "Window 2 (LeaveBalanceService)" (now a W3 surface); current TODO.md:1173-1180 + mission assign it to Window 1. Confirm **W1-owned new orchestration service** as the final resolution, and confirm whether W2's roadmap wave 10 is superseded. | Two authoritative-looking assignments disagree | **APPROVED (OD-10)** — recalculation orchestration belongs to Window 1; W1 owns Preview and Apply orchestration; W1-owned `ILeavePolicyRecalculationService` approach confirmed; `TODO.md:970` W2-ownership text superseded; W2 roadmap wave 10 assignment superseded; balance generation stays in Window 3; no missing balance rows created. | TODO.md:970 vs TODO.md:1179; W2 report `:110`; roadmap wave 10 |
| **BE-Q2** | Which component performs the balance-row write: (a) new W1 service via `IApplicationDbContext` directly `[proposal]`, or (b) route through `EmployeeLeaveBalanceService` (W3 surface — blocked by its guard and by no-relocation rule)? | Ownership vs reuse tradeoff | **APPROVED (OD-10)** — the W1-owned recalculation service performs the apply/write (option (a)); routing through the W3 `EmployeeLeaveBalanceService` remains rejected per §3.6(a) (guard conflict §5.3 + no-relocation rule). | `EmployeeLeaveBalanceService.cs:103-130`; TODO.md:1179 |
| **BE-Q3** | Storage mapping of the frozen formula onto `TotalDays`/`UsedDays` (Mapping A/B/C of §5.3) — conflicts with `UpdateAsync` guard `TotalDays >= UsedDays` and with computed `RemainingDays`. **Agent 1 semantic ruling required.** | Formula frozen, persistence semantics unspecified | **OPEN** — not covered by OD-10…OD-16; Agent 1 semantic ruling still required (Mappings A/B/C of §5.3 unchanged). | `EmployeeLeaveBalance.cs:25-26`; `EmployeeLeaveBalanceService.cs:117-119`; W2 report `:276` |
| **BE-Q4** | `NewEntitlementAsOfRecalculationDate` semantics: proration base (remMonths×DPM vs full MDY vs hire-relative) and balance-row scope (current year only vs all years). Pre-existing product question **Q-3**, explicitly forbidden to invent closed-period/carry-forward rules. | Blocks the apply step (preview can be designed) | **OPEN** — not covered by OD-10…OD-16; pre-existing product question Q-3; forbidden to invent closed-period/carry-forward rules. | `Unresolved-Questions.md:20`; TODO.md:970; W2 report `:215` |
| **BE-Q5** | `PreviouslyUsedDays` source of truth: stored `UsedDays` counter `[recommended]` vs recomputed `Approved`-leave aggregate; whether a read-only drift diagnostic is shown in the impact list. | Counter is clamped/asymmetric; aggregate ≠ counter historically | **OPEN** — not covered by OD-10…OD-16; recommendation (§4.5: stored counter, optional read-only drift diagnostic) stands as a proposal only. | §4.1–4.5; `Unresolved-Questions.md:55` (V-1) |
| **BE-Q6** | Transaction granularity for bulk apply: single all-or-nothing transaction `[proposal]` vs chunked batches + resumability marker; row-count threshold. | No bulk-mutation precedent in codebase | **APPROVED (OD-14)** — one all-or-nothing transaction; all targeted balance updates in one transaction; any update failure rolls back the entire operation; no partially committed recalculation (chunking/resumability marker rejected). | `UnitOfWork.cs:15-63`; §7.3 |
| **BE-Q7** | Apply endpoint permission (reuse `HR.LeavePolicy.Update` vs new `HR.LeavePolicy.Recalculate` constant) and whether adding an `AuditActions` const to the shared domain file is authorized. | Shared files/permissions need coordinator sign-off | **PARTIALLY APPROVED** — permission half **APPROVED (OD-11)**: reuse `HR.LeavePolicy.Update`; do not introduce `HR.LeavePolicy.Recalculate`. **OPEN (technical remainder):** authorization + naming for an `AuditActions` const in shared `Domin\Audit\AuditActions.cs` (audit action-constant naming not settled by OD-11/OD-12). | `HRPermissions.cs:89-94`; `AuditActions.cs:5-55` |
| **BE-Q8** | Audit granularity: one summary entry with aggregated JSON vs one `AuditLog` row per recalculated balance (volume), and whether a persistent "HR accepted" choice record is required for the explicit-approval evidence chain. | `LogAsync` writes immediately; thousands of rows may be unacceptable | **APPROVED (OD-12)** — one Summary Audit event per recalculation operation with the required minimum fields (leave type; year; employee count; processed balance-row count; skipped-row count; execution timestamp; result; executing HR user's identity; evidence of explicit Apply confirmation); no per-row Audit events; no separate durable approval record. | `AuditService.cs:264-340`; TODO.md:1045 |
| **BE-Q9** | Preview→apply binding: accept TOCTOU (re-read inside transaction only `[proposal]`) or require a precondition (policy `ModifiedOn` stamp / preview token). No rowversion infrastructure exists. | No optimistic-concurrency primitive in schema | **PARTIALLY APPROVED (OD-15)** — Preview precondition protection is required: Preview read-only; Apply bound to the exact preview HR reviewed; policy or relevant balance data changed after Preview ⇒ reject Apply + require fresh Preview; never silently apply a different result. **OPEN (technical remainder):** binding mechanism specifics not covered by OD-15 (e.g. preview-token shape vs `ModifiedOn` stamp, exact DTO fields, how "relevant balance data" change is detected; no rowversion infrastructure exists). | `BaseEntity.cs:4-18`; §8.1 |
| **BE-Q10** | Test vehicle for transactional apply: InMemory cannot run transactions; no HTTP harness exists. Authorize SQL-backed tests or design a UoW seam. | Test-infrastructure gap (plan-only here) | **APPROVED (OD-16)** — real SQL Server-backed integration tests on an isolated test database; test transaction commit; test full rollback when an update fails; do not rely on EF InMemory for real transaction behavior. | `AttendanceCorrectionPhase2Tests.cs:26`; `EmployeeLoans-Remaining-Scope-Baseline.md:28` |

---

*End of deliverable. All claims are static-analysis observations from the backend repo (branch `recruitment-final`) and the decision documents cited; no runtime behavior was verified in this task. Closeout revision: Approved Decisions OD-10…OD-16 incorporated; only this file was modified; no builds, tests, git, database, or source-code operations were performed.*
