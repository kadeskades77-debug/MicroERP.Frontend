# Window 2 — Agent 1 — Special Leave: Decision Mapping & Implementation-Gap Report

**Scope:** Special Leave (`Application\Features\Leaves\EmployeeSpecialLeaves\`), Special Leave create/cancel workflow, `EmployeeSpecialLeavesController`, Special Leave validators, General Leave endpoint interaction (`EmployeeLeaveService`, `EmployeeLeavesController`), Special cancellation, overlapping general-leave balance restore/re-apply (`RestoreOverlappingLeaveBalancesAsync` / `ReApplyOverlappingLeaveBalancesAsync`).
**Backend repository inspected (read-only):** `C:\Users\Hashem\source\repos\Micro ERP`
**Prior reports read (not re-audited from scratch):** `LeavePolicy-Architecture-Audit-Final.md`, `LeavePolicy-Special-Leave-Workflow-Audit.md` (repo root of `C:\Users\Hashem\source\repos\MicroERP.Frontend`).
**Mode:** READ-ONLY. This file is the ONLY artifact created. No application source, DTO, entity, service, controller, validator, configuration, migration, schema, test, documentation, or TODO file was created or modified. No builds, tests, migrations, seeders, DB operations, application startups, endpoint calls, or git operations were performed. `scripts/i18n-pending/TODO.md` untouched.
**Label key:** **[CONFIRMED-DECISION]** authoritative product decision (not reopened) · **[VERIFIED]** current implementation proven by static code reading · **[GAP]** required implementation change (proposal only) · **[UNRESOLVED]** technical detail not resolved by any decision (not invented here) · **[W1]** Window 1 dependency · **[RFI]** requires runtime/DB evidence.

---

## 1. Scope & method

1. Read both prior audit reports in full (consolidated C-01..C-19 matrix; Agent 3's Special Leave report) as baseline — no re-audit from scratch.
2. Read the current source of every in-scope artifact (service, controller, DTOs, validator, interface, general-path service, queries, enums, entity, permissions, DI, migration) to confirm which audit findings still hold and what changed since the audits (the repo has moved: `MaximumDaysPerRequest` now exists — see §9).
3. Mapped the four confirmed decisions (U-NEW-1, U-NEW-2, U-NEW-4, U-NEW-5/Q-B4) onto verified behavior, decision-by-decision (§3).
4. Reconciled C-08, C-10, C-11, C-12, C-15 against the decisions (§4).
5. Listed exact implementation gaps as proposals only (§5), unresolved edge cases (§6), an ordered implementation sequence (§7), a regression test list (tests not written or run, §8), Window 1 dependencies (§9), and evidence gaps (§10).

**Files inspected:** 28 files read directly + ~16 additional files touched via 14 targeted repo-wide greps ≈ **44 distinct files** (backend + frontend + prior reports).

---

## 2. Verified current workflow (create / cancel / overlap — file:line)

### 2.1 Dedicated Special Leave creation — `POST api/special-leaves`

| Step | Evidence | Actual behavior [VERIFIED] |
|---|---|---|
| Endpoint | `Micro ERP\Controllers\EmployeeLeave\EmployeeSpecialLeavesController.cs:28-42` | `Create(int employeeId, CreateSpecialLeaveDto dto)`, guarded by `HRPermissions.EmployeeSpecialLeave.Create` (`:29`). Returns `Ok(result)` (`:41`) — a `Result.Failure` is still HTTP 200. **No other controller uses `IEmployeeSpecialLeaveService`** (repo grep: 1 hit, this controller) → no self-service special-creation path in code. |
| Type guard | `Application\Features\Leaves\EmployeeSpecialLeaves\Services\EmployeeSpecialLeaveService.cs:41-45` | `Enum.IsDefined(typeof(SpecialLeaveType), dto.Type)` → accepts **all five** types (Maternity=5 … Marriage=9). |
| Policy lookup | same file `:63-75` | `_context.LeavePolicies.FirstOrDefaultAsync(x => x.LeaveType == (LeaveType)dto.Type)` — **no `IsActive` filter**; failure → `"Leave policy not found"` (`:71-75`). |
| Marriage once-only | same file `:85-102` | Rejects if any prior `Type == Marriage && Status != Cancelled` exists (`:85-102`) → only rule-based special constraint besides overlap. |
| Duration | same file `:111-130`; calculators `:301-321` (`CalculateBereavementLeavePeriod`) and `:323-343` (`CalculateMarriageLeavePeriod`) | Duration **derived server-side**, not requested: `CreateSpecialLeaveDto` = `{Type, StartDate, Reason}` only (`DTOs\CreateSpecialLeaveDto.cs:5-13`). Both calculators are byte-identical: `policyDays <= 0 → (startDate, 0)`; else `TotalDays = policyDays; EndDate = StartDate.AddDays(TotalDays - 1)` — **calendar days, inclusive, no Friday/holiday exclusion**, and the field consumed is **`policy.MaximumDaysPerYear`** (`:122`, `:129`). |
| Special-vs-special overlap | same file `:131-140` + `HasOverlappingSpecialLeaveAsync` `:345-360` | Checks **only `EmployeeSpecialLeaves` with `Status == Approved`** — no cross-table check against general `EmployeeLeaves`. |
| Status assignment | same file `:163` | `Status = SpecialLeaveStatus.Approved` **hardcoded at create** (comment `// حسب تصميمك الحالي`); `ApprovedByUserId = userId` (creator = approver, `:166`); `ApprovedOn = DateTime.UtcNow` (`:168`). **No Pending state is ever written; no Reject action exists** (interface `Interfaces\IEmployeeSpecialLeaveService.cs:8-16` exposes only `CreateAsync`/`CancelAsync`; controller exposes only Create/Get/GetById/Cancel `:28-92`). |
| Persist + side effect | same file `:173-186` | `SaveChanges` (`:177-178`) → `RestoreOverlappingLeaveBalancesAsync` (`:180-184`) → **second** `SaveChanges` (`:186`). **No `BeginTransaction` anywhere in this service** (repo grep: transactions exist only in `EmployeeLeaveService.cs:888,1223` for approve/cancel). |
| Notification | `:188-212` | Best-effort, catch-all. |
| Validator | `Validators\CreateSpecialLeaveValidator.cs:12-25` | 3-type allowlist (BereavementFirst, BereavementSecond, Marriage) — **never executed** (see §4, C-12). |

### 2.2 Special Leave cancellation — `PUT api/special-leaves/{id}/cancel`

| Step | Evidence | Actual behavior [VERIFIED] |
|---|---|---|
| Endpoint | `EmployeeSpecialLeavesController.cs:81-92` | Guarded by `HRPermissions.EmployeeSpecialLeave.Cancel`. |
| Service | `EmployeeSpecialLeaveService.cs:227-296` | Load (`:233-236`); not found → failure (`:238-242`); **only `Status == Approved` cancellable** (`:244-248`) → message `"Only approved requests can be cancelled"`; `ReApplyOverlappingLeaveBalancesAsync` (`:249-253`) → save (`:255`) → `Status = Cancelled` (`:257`) → `ModifiedBy/ModifiedOn` (`:259-261`) → save (`:263`) → notification (`:265-289`). **No date/"already started" guard** (contrast general cancel `EmployeeLeaveService.cs:1209-1218`). No duration re-validation (duration is stored, never recomputed). |

### 2.3 Overlap & balance interaction (the U-NEW-2 surface)

**Create-time — `RestoreOverlappingLeaveBalancesAsync` (`EmployeeSpecialLeaveService.cs:362-450`):**
- Query (`:368-375`): general `EmployeeLeaves` where `Status == LeaveStatus.Approved` AND date ranges intersect the special window.
- **Annual branch** (`:381-400`): only when `leave.LeaveType == LeaveType.Annual && leave.TotalDays > 0` → `balance.UsedDays -= leave.TotalDays` **using the general leave's FULL `TotalDays`, not the prorated overlap window**, clamped `>= 0` (`:397-398`); balance row picked by `Year == leave.StartDate.Year` (`:389`).
- **Sick branch** (`:404-422`): `balance(LeaveType.Sick).UsedDays -= leave.SickDays`, clamp ≥ 0.
- **Emergency branch** (`:426-444`): `balance(LeaveType.Emergency).UsedDays -= leave.EmergencyDays`, clamp ≥ 0.
- **Missing branch:** a Sick-type general leave that consumed `AnnualDays > 0` at approval (cascade at `EmployeeLeaveService.cs:958-978`) is **never refunded** — `:381` guards on `LeaveType == Annual` only. Comment at `:448` only covers Unpaid.
- **The general leave record itself is NOT modified** — `TotalDays` and day-splits of the overlapping `EmployeeLeave` stay untouched.
- Runs after the special row is saved, outside any transaction (`:177-186`).

**Cancel-time — `ReApplyOverlappingLeaveBalancesAsync` (`:453-527`):**
- Same Approved-overlap query (`:459-466`).
- `balance.UsedDays += leave.TotalDays` **unclamped** (`:485`), `+= leave.SickDays` (`:504`), `+= leave.EmergencyDays` (`:523`); **same missing Sick→`AnnualDays` branch** (`:472` guards `LeaveType == Annual` only).
- **Clamp asymmetry:** restore clamps ≥ 0 (`:397-398`), re-apply does not → net `UsedDays` inflation possible across create/cancel cycles (audit C-11, statically derived [VERIFIED], not runtime-executed [RFI]).
- Also outside any transaction; save ordering: re-apply save (`:255`) **before** status change save (`:263`).

### 2.4 General Leave endpoint interaction (`EmployeeLeaveService` / `EmployeeLeavesController`)

| Aspect | Evidence | Actual behavior [VERIFIED] |
|---|---|---|
| Create endpoint | `Micro ERP\Controllers\EmployeeLeave\EmployeeLeavesController.cs:41-59` | `POST employees/leaves`, policy `HRPermissions.EmployeeLeave.Create`, `Ok(result)` (`:58`). |
| No special-type rejection | `Application\Features\Leaves\EmployeeLeaves\Services\EmployeeLeaveService.cs:97-572` | **No allowlist anywhere.** Only guards: date order (`:102-104`), employee existence (`:106-129`), general-vs-general overlap (`:133-142` → `MicroERP.Persistence\Queries\EmployeeLeaveQueries.cs:55-78`, checks **only `EmployeeLeaves`**, statuses Pending+Approved), day calc (`:146-151`), zero-day (`:155-159`), policy exists (`:163-172`). `LeaveType` enum contains 5–9 (`Domin\Enums\LeaveType.cs:15-23`). → Special types are accepted as ordinary **Pending** general leaves (`:481`), bypassing Marriage-once, special-overlap, auto-Approved design, and calendar-day duration. |
| Day-split for special types on general path | `:196-202` | `!policy.RequiresBalance` branch: `unpaidDays = totalDays` **only when `LeaveType == Unpaid`** → for types 5–9 all splits stay 0 → approval consumes nothing (`:898-979` reads only splits) but the row occupies `EmployeeLeaves` with Pending→Approve/Reject/Cancel workflow. |
| Only explicit max-duration check | `:449-455` | `!RequiresBalance && MaximumDaysPerYear > 0 && totalDays > MaximumDaysPerYear` → failure. Uses **working days** (see below) and `MaximumDaysPerYear` (not `MaximumDaysPerRequest`). |
| Update bypass | `:577-806` | Pending-only (`:592-594`); **can change `LeaveType` (incl. to 5–9)** (`:626-627`); recomputes `TotalDays` (`:646-652`); **zero policy/max/balance validation**; redistribution only for Sick (`:672-772`). |
| Approve | `:865-1066` | Explicit transaction (`:887-889`); consumes stored splits (`:898-979`); Annual-type split by year (`:937-956`); Sick-cascade Annual sufficiency throw (`:971-975`); no policy revalidation. |
| Reject | `:1070-1180` | Pending-only (`:1089-1091`) — general path only; **no special counterpart exists**. |
| Cancel | `:1185-1404` | Approved-only (`:1201-1205`); **cannot cancel once started** (`:1209-1218`); transaction (`:1222-1224`); restores splits symmetric to approve incl. per-year Annual (`:1276-1302`) and Sick-cascade Annual (`:1303-1317`). |
| Duration semantics (general) | `CalculateLeaveDaysAsync` `:1444-1510` | **Working days:** excludes Fridays (`:1479-1480`), holidays (`:1485-1490`), dates covered by **Approved** special leaves (`:1494-1500`). Saturday/Sunday NOT excluded. Per-year twin: `CalculateLeaveDaysByYearAsync` `:1512-1586`. |
| Overlap asymmetry | `EmployeeLeaveQueries.cs:55-78` vs `EmployeeSpecialLeaveService.cs:345-360` | Dedicated path checks special↔special only; general path checks general↔general only; **no cross-table check in either direction** — a special and a general leave may coexist over the same dates. |

### 2.5 Consumer ripple (recorded, out of control of this workflow)

- `Application\Features\EmployeeAttendance\AttendanceLogs\Calculators\AttendanceCalculator.cs:41-48`: treats **any-status** special leave as OnLeave (no `Status == Approved` filter, unlike general leaves at `:36`). Status-flow changes ripple here [VERIFIED].
- Report/PDF/Excel read-side reference unreachable statuses: `MicroERP.Persistence\Queries\EmployeeSpecialLeaveReportQueries.cs:117,125`; `SpecialLeavePdfService.cs:612`; `SpecialLeaveExcelExportService.cs:135,141`.

---

## 3. Decision mapping table (U-NEW-1 / U-NEW-2 / U-NEW-4 / U-NEW-5)

### U-NEW-1 — Special Leave Workflow
**[CONFIRMED-DECISION]** Created by HR only; immediately `Approved` at creation; no `Pending` workflow; no `Reject` action; only subsequent action is `Cancel`.

| | |
|---|---|
| **Verified current behavior** | **Fully compliant on behavior.** Create guarded by `HRPermissions.EmployeeSpecialLeave.Create` (`EmployeeSpecialLeavesController.cs:29`); single writer service; `Status = Approved` hardcoded (`EmployeeSpecialLeaveService.cs:163`), creator recorded as approver (`:166-168`); interface has only Create/Cancel (`IEmployeeSpecialLeaveService.cs:8-16`); controller has no approve/reject action (`:28-92`); Cancel is Approved→Cancelled only (`:244-257`); `Pending`/`Rejected` enum values exist (`Domin\Enums\SpecialLeaveStatus.cs:5,9`) but **no code ever assigns them** (grep: only read-side references, §2.5). |
| **Required implementation change** | **None for behavior.** Residual dead artifacts (record, NOT decided here — see C-15, §4): orphan `RejectSpecialLeaveDto` (`DTOs\RejectSpecialLeaveDto.cs:3-6`, zero repo references), unused approval permissions (`HRPermissions.cs:103-107`, defined `HRDefinitionProvider.cs:72,405-412`), entity rejection fields (`Domin\Entities\EmployeeLeaves\EmployeeSpecialLeave.cs:37-41`), `Pending/Rejected` enum values, read-side Pending/Rejected report/PDF/Excel references, FE `SPECIAL_LEAVE_STATUS_KEYS` Pending/Rejected (`src\features\leave\constants\leaveConstants.ts:33-38`). |
| **Note** | "HR only" is enforced at **permission-policy** level in code; actual role→permission assignment (which roles hold `EmployeeSpecialLeave.Create`) was not traced to role seeds → [RFI] (§10). |

### U-NEW-2 — Special Leave Overlap Priority
**[CONFIRMED-DECISION]** Special has priority over overlapping general leave. On **create**: identify the overlapping period with the employee's general leave; exclude **only** the overlapping days from the general leave; restore **only** the corresponding overlapping amount to the general leave balance; preserve all non-overlapping days and their consumption. On **cancel**: restore the overlapping period to the general leave; deduct the corresponding balance again; preserve non-overlapping days. Transactional integrity + duplicate-restoration prevention are required. Edge cases not explicitly resolved must not be invented.

| | |
|---|---|
| **Verified current behavior** | **Not compliant — mechanism exists but implements none of the required semantics.** See §2.3: (a) restore/refund uses the general leave's **full `TotalDays`** (`:381-400`) not the overlap amount; (b) the general leave **record is never modified** — overlapping days are not excluded (decision's "exclude ONLY the overlapping days from the general leave" unimplemented); (c) cancel re-deducts the **full** `TotalDays` unclamped (`:485`); (d) missing Sick→`AnnualDays` branch both directions (`:381`, `:472`); (e) clamp asymmetry (restore ≥0 `:397-398`, re-apply unclamped `:485`); (f) **no transaction** in create (`:173-186`) or cancel (`:249-263`) — contrast general approve/cancel transactions (`EmployeeLeaveService.cs:887-889`, `:1222-1224`); (g) **no duplicate-restoration prevention** — two overlapping specials each refund the same general leave (special↔special overlap is blocked `:131-140` only for Approved specials, so double-refund via re-create/cancel cycles and TOCTOU races remain possible); (h) balance row year selected by `leave.StartDate.Year` only (`:389`, `:479`) — no per-year split. |
| **Required implementation change** | **[GAP] Rewrite both methods** (`EmployeeSpecialLeaveService.cs:362-450`, `:453-527`) plus their call sites: compute the true overlap window per general leave; exclude exactly those days from the general leave record (TotalDays + splits) while preserving non-overlapping days/consumption; refund/deduct exactly the corresponding balance amount; add the Sick-cascade `AnnualDays` branch mirroring approve/cancel semantics (`EmployeeLeaveService.cs:958-978`, `:1303-1317`); symmetric clamp policy (see [UNRESOLVED] E-7); wrap create+restore and cancel+re-apply in `BeginTransactionAsync`; add a duplicate-restoration prevention mechanism (design [UNRESOLVED] E-8). The decision **retains** the mechanism (does not remove it). |
| **Decision does NOT authorize** | Removal of the mechanism; any behavior for edge cases in §6 (not invented). |

### U-NEW-4 — Special Leave Duration
**[CONFIRMED-DECISION]** Special uses Calendar Days; start/end inclusive; weekends and public holidays included; do NOT apply Working Days calculation to Special duration. Does not change general leave duration rules.

| | |
|---|---|
| **Verified current behavior** | **Compliant on the dedicated path.** `CalculateBereavementLeavePeriod` (`:301-321`) / `CalculateMarriageLeavePeriod` (`:323-343`): `EndDate = StartDate + policyDays − 1`, `TotalDays = policyDays` — pure calendar arithmetic; no Friday/holiday/weekend exclusion anywhere in `EmployeeSpecialLeaveService`. General path retains working-days rules (`EmployeeLeaveService.cs:1444-1510`) — unchanged, as the decision requires. |
| **Required implementation change** | **None for the duration unit itself** — do not touch calculator date semantics. Two adjacent facts to record: (1) the general path's working-days math *would* apply to special types only via the C-08 bypass — closed by the U-NEW-5 fix (§3/U-NEW-5); historical general-path special rows keep their stored working-day `TotalDays` (intact, no action). (2) **Duration is still derived from `policy.MaximumDaysPerYear`** (`:122`, `:129`), not from the now-existing `MaximumDaysPerRequest` — U-NEW-4 does not address which field feeds duration; the field switch is a **Window 1 contract question** (§9), and a blind switch would produce 0-day leaves because the seeded value is 0 (§9). |

### U-NEW-5 / Q-B4 — Creation Endpoint
**[CONFIRMED-DECISION]** Special types must be created exclusively through the dedicated HR Special Leave workflow. The General Leave Endpoint must **REJECT** new Special Leave creation. Existing historical records remain intact — no deletion, no automatic conversion.

| | |
|---|---|
| **Verified current behavior** | **Not compliant.** `POST api/employees/leaves` → `EmployeeLeaveService.CreateAsync:97-572` has no type allowlist; types 5–9 are ordinary members of `LeaveType` (`LeaveType.cs:15-23`); DTO validators (dead anyway, §4 C-12) only assert `IsInEnum` (`CreateLeaveDtoValidator.cs:10-12`). Special types land as Pending (`:481`) bypassing Marriage-once/special-overlap/auto-approve/calendar rules. Update path can also *set* type to 5–9 (`:626-627`). Historical-record side: **no code deletes or converts** legacy rows today (Delete is soft-delete of pending general leaves `:833-835`; no conversion logic exists anywhere) → "intact" currently holds **by inaction** and must be preserved by the fix. |
| **Required implementation change** | **[GAP]** Reject `LeaveType` values 5–9 in `EmployeeLeaveService.CreateAsync` (proposed: early guard alongside `:102-104`, or immediately before policy fetch `:163`) with a clear message directing to the dedicated workflow. Frontend follow-up: `LEAVE_TYPE_OPTIONS` includes all 9 types (`src\features\leave\constants\leaveConstants.ts:4-18`, consumed by `CreateLeavePage.tsx:138-142`) and `createLeaveSchema` allows `1..9` (`src\features\leave\schemas\leaveSchemas.ts:8-11`, `updateLeaveSchema` `:27-31`) — must be tightened to 1–4 or the general create form will start surfacing backend failures. **Historical rows: no migration, no deletion, no conversion — any change touching them is out of bounds.** |
| **Not resolved by the decision** | Update-path type change to 5–9 (E-5), approve/reject/delete of legacy Pending 5–9 rows (E-4) — see §6. |

---

## 4. Audit-finding reconciliation (C-08, C-10, C-11, C-12, C-15)

### C-08 — General endpoint accepts LeaveType 5–9
- **Decision status:** **Resolved by U-NEW-5** (product ruling now exists: general endpoint must reject; historical rows intact).
- **Code status:** **Still open implementation gap** — no allowlist exists today (evidence §3/U-NEW-5; `EmployeeLeaveService.cs:97-572`, `:626-627`; `EmployeeLeavesController.cs:41-59`; `CreateLeaveDtoValidator.cs:10-12`).
- **Classification:** **[GAP]** — implement rejection (backend first, FE contract second). The prior audit's caution "close bypass only after legacy-row decision (U-NEW-5)" is now lifted for *new creation*; legacy rows remain untouched (E-4/E-5 unresolved).

### C-10 — Calendar vs working-day duration conflict
- **Decision status:** **Resolved by U-NEW-4** (Special = calendar; general rules unchanged). The dedicated path already complies (`EmployeeSpecialLeaveService.cs:301-343`) — **no date-code change is required or authorized**.
- **Code status:** The conflict remains *reachable* only through (a) the C-08 bypass (special types created on the general path get working-day durations) — closes with the U-NEW-5 fix — and (b) historical general-path special rows with stored working-day `TotalDays` — **no action** (U-NEW-5: intact). Cross-effect that remains by design: general leaves created *after* an approved special exclude the special days (`EmployeeLeaveService.cs:1494-1500`), and general leaves created *before* a special keep stored days (U-NEW-2's record exclusion is what addresses this — see C-11).
- **Classification:** **Resolved-by-decision (semantics) + implementation gap only via U-NEW-5 closure; historical rows = obsolete/no-action.**

### C-11 — Special restore/re-apply defects (full-TotalDays refund, clamp asymmetry, missing Sick→Annual branch, no transaction)
- **Decision status:** **Resolved by U-NEW-2** — the mechanism is confirmed as required product behavior, but with overlap-only amounts, general-record day exclusion, transactional integrity, and duplicate-restoration prevention. All four named sub-defects are explicitly contradicted by the decision.
- **Code status:** All four **still present, unchanged** (evidence §2.3): full-`TotalDays` refund without proration (`:381-400`, `:485`); clamp asymmetry (`:397-398` vs `:485`); missing Sick→`AnnualDays` branch (`:381`, `:472`); no transaction (`:173-186`, `:249-263`). Plus decision-added requirements with no current counterpart: general-record day exclusion, overlap-amount computation, duplicate-prevention.
- **Classification:** **[GAP]** — largest change of this window (§5 G-2). Sub-questions that the decision does NOT settle are in §6 (E-2 overlap unit, E-3 multi-year, E-7 clamp policy, E-8 duplicate-prevention design, E-9 sequence interactions).

### C-12 — Leave validators registered but never executed; dead 3-type allowlist in CreateSpecialLeaveValidator
- **Decision status:** No decision directly mandates validator execution; U-NEW-5 *may* be enforced at service level (required regardless until wiring exists).
- **Code status — refined vs the prior audit (partial correction):** `services.AddValidatorsFromAssembly` is registered (`Application\DependencyInjection.cs:105`) and **no auto-validation exists anywhere** (0 repo matches for `AddFluentValidation|AutoValidate`). **However, `LeavePolicyService` DOES manually execute its validators** — `_createValidator.ValidateAsync` (`LeavePolicyService.cs:71-83`) and `_updateValidator.ValidateAsync` (`:178-190`) — so the blanket audit claim "all leave validators never execute" is **inaccurate for LeavePolicy**. Still accurate for: `CreateLeaveDtoValidator`, `UpdateLeaveDtoValidator`, `RejectLeaveDtoValidator` (no `IValidator` in `EmployeeLeaveService`, ctor `:30-46`), `CreateSpecialLeaveDtoValidator` (no `IValidator` in `EmployeeSpecialLeaveService`, ctor `:21-31`), and both `EmployeeLeaveBalances` validators (0 matches for `IValidator|Validate` in that folder). The **dead 3-type allowlist is confirmed unchanged** (`CreateSpecialLeaveValidator.cs:12-25` allows only BereavementFirst/Second/Marriage; message `:15` likewise) — it would break Maternity/Paternity if execution were enabled before fixing the list (order trap preserved).
- **Classification:** **[GAP]** (implementation, not decision) — fix allowlist 3→5 **first**, then choose execution mechanism (manual `IValidator` per `LeavePolicyService` precedent, or auto-validation). U-NEW-5's rejection should live in the service (authoritative today) and *may mirror* into `CreateLeaveDtoValidator` only after wiring exists.

### C-15 — Approval workflow artifacts (orphan RejectSpecialLeaveDto, unused approval permissions)
- **Decision status:** **U-NEW-1 confirms auto-approve / no-reject / only-Cancel** → the *workflow behavior* question is closed and the current code already matches. What remains is purely a **technical cleanup decision**: delete or keep the dead artifacts. **Recorded here, NOT decided** (per instructions).
- **Code status — artifact inventory (all [VERIFIED]):** `RejectSpecialLeaveDto.cs:3-6` (0 references); `HRPermissions.cs:103-107` + `HRDefinitionProvider.cs:72,405-412` (approval permissions seeded, consumed by nothing); `SpecialLeaveStatus.Pending/Rejected` (`SpecialLeaveStatus.cs:5,9`, assigned nowhere); entity rejection fields (`EmployeeSpecialLeave.cs:37-41`); read-side references that will always read 0/unreachable (`EmployeeSpecialLeaveReportQueries.cs:117,125`; `SpecialLeavePdfService.cs:612`; `SpecialLeaveExcelExportService.cs:135,141`); FE status keys (`leaveConstants.ts:33-38`).
- **Classification:** **Resolved-by-decision for behavior; dead-artifact cleanup = open technical decision (record only).** Removal also touches attendance/report consumers (§2.5) — any cleanup must be its own reviewed change.

---

## 5. Exact implementation gaps (proposals ONLY — none implemented, none authorized by this report)

| ID | Decision/finding | File / method / lines | What must change (proposal) |
|---|---|---|---|
| **G-1** | U-NEW-5 / C-08 | `Application\Features\Leaves\EmployeeLeaves\Services\EmployeeLeaveService.cs` — `CreateAsync` `:97-572` (proposed guard near `:102-104` or `:163`) | Reject `LeaveType` ∈ {Maternity, Paternity, BereavementFirstDegree, BereavementSecondDegree, Marriage} with a message directing to `POST api/special-leaves`. Service-level (authoritative today). |
| **G-2** | U-NEW-5 (adjacent) | same file — `UpdateAsync` `:626-627` | Prevent *changing* an existing general leave's type **to** a special value. **Scope note:** U-NEW-5 wording covers "creation" — confirm whether update-to-special is included before implementing (E-5). |
| **G-3** | U-NEW-2 / C-11 | `EmployeeSpecialLeaveService.cs` — `RestoreOverlappingLeaveBalancesAsync` `:362-450` | (a) compute per-leave overlap window `[max(leave.StartDate, special.Start), min(leave.EndDate, special.End)]`; (b) **modify the general leave record**: exclude only overlap days from `TotalDays` and day-splits, preserving non-overlapping days (record shape — shrink vs split — unresolved, E-2/E-3); (c) refund **only** the balance amount corresponding to the overlap (per balance year, matching how approval consumed it — see E-3); (d) add Sick-cascade `AnnualDays` branch (mirror `EmployeeLeaveService.cs:958-978`); (e) defined clamp policy (E-7). |
| **G-4** | U-NEW-2 / C-11 | `EmployeeSpecialLeaveService.cs` — `ReApplyOverlappingLeaveBalancesAsync` `:453-527` | Mirror of G-3 for cancel: re-add exactly the overlap days to the general leave record; deduct exactly the corresponding balance amount; add missing `AnnualDays`-on-Sick branch (`:472`); symmetric clamp handling; preserve non-overlapping days. |
| **G-5** | U-NEW-2 (integrity) | `EmployeeSpecialLeaveService.cs` — `CreateAsync` `:173-186` and `CancelAsync` `:249-263` | Wrap special-row save + balance/record mutation in a single `BeginTransactionAsync` with rollback on failure — pattern exists at `EmployeeLeaveService.cs:887-889` / `:1222-1224`. Also fix save ordering (cancel currently persists re-apply before status change `:255` vs `:263`). |
| **G-6** | U-NEW-2 (dup prevention) | `EmployeeSpecialLeaveService.cs` (mechanism TBD — E-8) | Duplicate-restoration prevention (idempotency marker / ledger row / row lock / reconciliation check). Design required before coding; TOCTOU on the overlap check (`:131-140`, non-unique index `EmployeeId+Type+Status`) must be covered. |
| **G-7** | C-12 (order trap) | `Application\Features\Leaves\EmployeeSpecialLeaves\Validators\CreateSpecialLeaveValidator.cs:12-25, :15` | Fix allowlist to the full 5-type set **before** any validator-execution wiring; correct the error message `:15`. (Enabling execution first would block Maternity/Paternity.) |
| **G-8** | C-12 (wiring) | `Application\DependencyInjection.cs:105`; `EmployeeLeaveService`/`EmployeeSpecialLeaveService` ctors | Choose and apply an execution mechanism for the never-executed validators (manual `IValidator` injection per `LeavePolicyService.cs:71-83` precedent, or auto-validation registration). U-NEW-5 rejection must be service-level regardless (G-1). |
| **G-9** | U-NEW-5 (FE contract) | Frontend `src\features\leave\constants\leaveConstants.ts:4-18`; `src\features\leave\schemas\leaveSchemas.ts:8-11,27-31`; `CreateLeavePage.tsx:138-142` | Restrict the general create/update type options and zod range to 1–4 so the form stops offering special types once G-1 lands (FE contract coordination — not a backend change). |
| **G-10** | C-15 (record only) | `RejectSpecialLeaveDto.cs`; `HRPermissions.cs:103-107`; `SpecialLeaveStatus.cs:5,9`; `EmployeeSpecialLeave.cs:37-41`; read-side refs (§4 C-15) | **No action until a technical-cleanup decision is recorded.** Inventory above is the decision input. |
| **G-11** | U-NEW-1 | — | **No behavior change required** (already compliant, §3). Notification text already says "granted" (`:196-206`). |

**Explicitly NOT a gap under the confirmed decisions:** changing calculator date semantics (U-NEW-4 compliant); deleting/converting historical rows (forbidden); removing the restore/re-apply mechanism (U-NEW-2 retains it); any migration/seed edit.

---

## 6. Unresolved technical edge cases (NOT resolved by U-NEW-1/2/4/5 — do not invent resolutions)

| ID | Edge case | Why unresolved |
|---|**E-1** | **Overlapping special-vs-special under U-NEW-2's general-leave-only wording.** The decision text covers general-leave overlap only. Current code blocks Approved-special↔Approved-special overlap outright (`:131-140`, `:345-360`); Cancelled specials don't block. Whether "Special priority" implies any special-vs-special balance treatment, or the existing hard-block stays as-is, is not stated. Special records consume no own balance (`RequiresBalance=false`, generator skip), so likely no balance interaction — but that is inference, not decision. |
| |**E-2** | **Overlap unit / partial-day overlaps (weekends & holidays).** General `TotalDays` are *working* days (Fridays/holidays excluded at create, `EmployeeLeaveService.cs:1474-1505`) and may already exclude *other* approved specials (`:1494-1500`); special windows are *calendar* days (U-NEW-4). Restoring "the overlapping days" counted as raw calendar dates would **over-credit** balances (e.g., an overlap containing Fridays that were never consumed). The decision does not define the counting unit, nor how to treat days the general leave already excluded. This is the crux of G-3/G-4 correctness — **no formula invented here.** |
| |**E-3** | **Multi-year general leaves.** Approval/cancel split Annual consumption per year (`EmployeeLeaveService.cs:937-956`, `:1276-1302` via `CalculateLeaveDaysByYearAsync`), but restore/re-apply attributes everything to `leave.StartDate.Year` (`:389`, `:479`) with full `TotalDays`. Overlap exclusion across a year boundary must split balance effects per year — unspecified by U-NEW-2. |
| |**E-4** | **Historical general-path rows with LeaveType 5–9.** U-NEW-5 says intact (no deletion/conversion) but does not say whether legacy **Pending** rows of type 5–9 may still be approved/rejected/deleted/updated under the new rejection rule, or whether they are exempt. Also: their stored `TotalDays` is working-day-based (C-10 residue) — leave as-is? (Implied by "intact", but approve-path consequences not addressed.) |
| |**E-5** | **Update path interaction.** `PUT api/employee-leaves/{id}` can change an existing row's type to 5–9 (`:626-627`) — is that "new Special Leave creation" under U-NEW-5? Wording says creation; confirm scope before G-2. (Update also has zero max-duration validation — C-09, out of this window's decisions.) |
| |**E-6** | **Pending general leave overlapping a special create.** Restore processes only `Status == Approved` general leaves (`:372`). A general leave Pending *before* the special and approved *after* it carries create-time `TotalDays` computed before the special existed (its day calc only excludes specials that existed at *general create* time) → its approval would consume the overlapping days on top of the special's `TotalDays`. U-NEW-2 does not specify how special create treats pending general leaves (exclude now? block? handle at approve?). |
| |**E-7** | **Balance insufficient at restore/re-apply time.** Current restore clamps ≥ 0 (`:397-398`) while re-apply does not (`:485`) — with overlap-only amounts, what is the correct behavior when `UsedDays < overlapAmount` (prior manual balance edit, pre-existing drift, or double-processing)? "Preserve consistency" is required but no failure/repair policy is defined. |
| |**E-8** | **Duplicate-restoration prevention mechanism.** Required by U-NEW-2; candidate designs (per-special processed-marker, adjustment ledger, `SELECT … FOR UPDATE`/serializable transaction, post-op reconciliation) are not chosen. Must also cover the TOCTOU window between the overlap check (`:131-140`) and save, and re-create after cancel (Marriage re-grant after cancel is legal, `:93`). |
| |**E-9** | **Sequencing interactions (who owns the overlap amount).** E.g.: special create (refund overlap) → general leave cancelled (restores only its remaining splits under the new design) → special cancelled (no Approved general leave left to re-deduct, `:459-466` finds nothing) → net permanent refund. Or: general cancelled → re-created → special cancelled (re-deducts into a *different* row's balance math). Ownership rules across interleavings are unspecified. |
| |**E-10** | **Special cancel timing/year.** No "not started" guard on special cancel (general has one, `:1209-1218`); re-apply attributes to `leave.StartDate.Year` (`:479`). Cancelling an old special years later mutates the *original* year's balance — intended? Unspecified. |
| |**E-11** | **Duration-field switch (adjacent to U-NEW-4).** Special duration still reads `MaximumDaysPerYear` (`:122`, `:129`) although `MaximumDaysPerRequest` now exists (§9). The confirmed decisions in this window do not order a switch; the prior approved-spec items G1/G8 did. A switch without seeded per-type values (currently 0) yields 0-day leaves (`:306-307`). → Window 1 contract decision (§9), not decided here. |
| |**E-12** | **`policy.MaximumDaysPerYear == 0` (or future 0 per-request value)** → calculator returns `(startDate, 0)` and a **0-day Approved record** is created with no error (`:306-307`, `:328-329`). Whether 0-day specials should be rejected is unspecified (the prior spec said zero-valued per-request limit is "valid" — semantics unclear). |

---

## 7. Proposed implementation sequence (ordered; proposals only — none authorized here)

> **Phase 0 (Coordinator, not this agent):** record U-NEW-1/2/4/5 + this report's open items (E-1..E-12, C-15 cleanup) in the coordinator-owned tracker. This report does not touch `TODO.md`.

| Step | Work | Depends on | Rationale |
|---|---|---|---|
| **1** | **G-1 (+G-2 after E-5 confirmation):** reject LeaveType 5–9 in general `CreateAsync`/`UpdateAsync` | U-NEW-5 decided — no open product question for *creation* | Smallest, self-contained, zero balance risk; closes C-08; no schema change. |
| **2** | **G-9:** FE general leave options/zod tighten to types 1–4 | Step 1 (or coordinated release) | Prevents user-visible failures once rejection lands. |
| **3** | **G-7:** fix `CreateSpecialLeaveValidator` 3→5 types | None (pure defect) | Removes the C-12 order trap **before** any validator wiring; safe standalone. |
| **4** | **Design review for G-3..G-6** producing rulings for E-2 (overlap unit), E-3 (multi-year), E-7 (clamp policy), E-8 (dup-prevention mechanism), record shape (shrink vs split) | Product/architecture input on the listed edges | U-NEW-2 forbids inventing these; coding before rulings risks rework. |
| **5** | **G-3/G-4/G-5/G-6:** rewrite restore/re-apply with overlap-window math, general-record day exclusion, per-year balance attribution, Sick→Annual branch, symmetric clamping, transaction, duplicate-prevention | Step 4 rulings | The core U-NEW-2 delivery; single coherent change to `EmployeeSpecialLeaveService`. |
| **6** | **G-8:** validator execution wiring (if still desired) | Step 3; decide mechanism (manual `IValidator` vs auto-validation) | Now safe (allowlist fixed); keeps service-level checks authoritative. |
| **7** | **Regression suite** (§8 scenarios) | Steps 1–6 (write incrementally alongside each step) | Zero leave-workflow tests exist today; new `Tests\MicroERP.LeavePolicyTests` (InMemory pattern, `LeavePolicyServiceTests.cs:17-35`) is the template. |
| **8** | **E-4/E-5 legacy-row handling** (read-only DB inventory first — requires DB authorization, not this window) | Coordinator/product ruling | U-NEW-5 forbids touching rows; only *behavior on* them needs a ruling. |
| **9** | **G-10:** dead-artifact cleanup | Recorded technical-cleanup decision on C-15 | Record-only until decided. |
| **10** | **E-11:** duration-field switch (`MaximumDaysPerYear` → `MaximumDaysPerRequest`) | Window 1 contract + seeded per-type values (§9) | Out of this window's confirmed decisions; would break without seeds. |

**Sequencing constraints:** Step 1 must not wait on Step 4–5 (independent). Step 5 must not start before Step 4 rulings. Step 3 must precede Step 6 (order trap). Nothing in this sequence modifies migrations, seeders, `TODO.md`, or historical rows.

---

## 8. Regression scenarios (test list — do NOT write or run from this window)

**A. Special create basics (current behavior, must not regress)**
1. Create each of the 5 types via `POST api/special-leaves` → `TotalDays = policy.MaximumDaysPerYear`, `EndDate = StartDate + N − 1` (calendar), `Status = Approved`, `ApprovedByUserId` = creator (`:117-169`).
2. Duration includes Fridays/holidays (no exclusion) — U-NEW-4 guard.
3. Invalid/undefined type → `"Invalid special leave type."` (`:41-45`); missing policy → `"Leave policy not found"` (`:71-75`); `IsActive=false` policy still succeeds (U-NEW-3 open — pin current behavior).
4. Marriage once-ever: second non-Cancelled rejected (`:85-102`); Marriage after Cancel allowed; policy `MaximumDaysPerYear = 0` → 0-day Approved record (E-12 pin).
5. Special↔special overlap of Approved specials rejected (`:131-140`); overlapping Cancelled special allowed (E-1 pin).
6. Permission: Create/Cancel require `HRPermissions.EmployeeSpecialLeave.Create/.Cancel`; no approve/reject route exists (U-NEW-1 guard).

**B. U-NEW-2 create/cancel balance & record semantics (new behavior)**
7. Partial overlap (special window strictly inside a longer Approved Annual leave): only overlap days removed from the general leave's `TotalDays`/`AnnualDays`; only the overlap-corresponding amount refunded; non-overlapping days and their consumption untouched.
8. Full-cover overlap: general leave fully excluded/re-funded; cancel restores exactly symmetric (round-trip invariant: create→cancel returns records+balances to the pre-create state).
9. Overlap containing Fridays/holidays → balance effect matches the general leave's consumed-day terms (E-2 ruling-dependent).
10. Sick-type general leave with `AnnualDays > 0` overlapping special → Annual balance refunded/re-deducted (C-11 missing-branch regression).
11. Emergency/Sick split leaves: `EmergencyDays`/`SickDays` overlap amounts only.
12. Multi-year Annual general leave overlapping special → per-year balance attribution (E-3 ruling-dependent).
13. Multiple general leaves overlapping one special → each handled independently; non-overlapping leaves untouched.
14. Transaction: injected failure mid-restore leaves special row AND balances/records unchanged (rollback).
15. Duplicate prevention: repeated create/cancel cycles, and two concurrent special creates (TOCTOU) → single restoration (E-8 ruling-dependent).
16. Interleavings from E-9 (general cancel between special create and special cancel; general re-create) → defined, consistent outcome per ruling.
17. Special cancel of a past-dated leave (E-10 pin) and re-grant after cancel (Marriage) → correct re-deduction.

**C. U-NEW-5 / C-08 bypass closure**
18. `POST api/employees/leaves` with each of types 5–9 → **rejected** with dedicated-workflow message (all 5 values).
19. `PUT api/employee-leaves/{id}` changing type to 5–9 → rejected (if E-5 resolves in favor); changing dates on legacy 5–9 row → per E-4 ruling (pin chosen behavior).
20. Historical 5–9 rows: still listable/approvable/cancelable exactly per E-4 ruling; no deletion/conversion occurs anywhere in the flow.
21. FE: general create form no longer offers 5–9; dedicated special form still works (note: FE currently offers only 3 special types — `CreateSpecialLeavePage.tsx:34-42`; Maternity/Paternity are API-only today — pin).

**D. U-NEW-4 duration & general-path isolation**
22. General leave day math unchanged: Friday/holiday/approved-special exclusion still applied (`:1444-1510`) — including "general created after approved special excludes special days".
23. General leave created *before* an approved special behaves per U-NEW-2 (record exclusion at special create) — no double-counted overlap.

**E. C-12 validator wiring (only if/when executed)**
24. All 5 special types pass the fixed validator (Maternity/Paternity regression for the order trap).
25. `Reason > 500` rejected on both general and special creates once validators execute (today: DB exception → 500, pin until then).
26. `LeavePolicyService` validators continue to run (they already execute — regression-guard against wiring changes).

**F. C-15 / workflow invariants (pin current compliant behavior)**
27. No endpoint transitions a special leave through Pending/Rejected; report summary Pending/Rejected counts remain 0 (`EmployeeSpecialLeaveReportQueries.cs:113-126`); attendance any-status special leave (`AttendanceCalculator.cs:41-48`) unchanged unless separately ruled.
28. Special create/cancel failure returns HTTP 200 with failure payload (`Ok(result)`) — pin wire contract unless separately changed.

---

## 9. Window 1 dependencies (read-only observations; Window 1 owns the Leave Policy contract)

1. **`MaximumDaysPerRequest` now EXISTS** — the prior audits' C-01 ("0 matches") is **superseded**: entity `Domin\Entities\Policies\LeavePolicy.cs:17`; migration `MicroERP.Persistence\Migrations\20261109230804_AddLeavePolicyMaximumDaysPerRequest.cs` (AddColumn `:13-18`, `UpdateData` value **0 for all seeded rows −1..−9** `:20-81`); DTOs `CreateLeavePolicyDto.cs:22`, `UpdateLeavePolicyDto.cs:17`, `LeavePolicyDto.cs:28`; mapping `LeavePolicyMappings.cs:29`; validators `CreateLeavePolicyDtoValidator.cs:42`, `UpdateLeavePolicyDtoValidator.cs:40-42`; tests `Tests\MicroERP.LeavePolicyTests\LeavePolicyServiceTests.cs` (662 lines, InMemory).
2. **The seeder does NOT set it** (0 matches in `MicroERP.Persistence\Seed\`) → all special rows carry `MaximumDaysPerRequest = 0`. **Any future switch of special duration (`EmployeeSpecialLeaveService.cs:122,129`) or the general max-check (`EmployeeLeaveService.cs:449-451`) to this field is blocked on Window 1 seeding per-type values** (else 0-day specials / disabled caps). Decision to switch = Window 1 contract (E-11) — this window does not order it.
3. **Window 1 has also landed adjacent Leave Policy changes (verified, context for this window):** `RequiresBalance` now derived server-side (`LeavePolicyService.cs:116`, `RequiresBalanceFor` `:310-316`); `MaximumDaysPerYear` recomputed as `DaysPerMonth × 12` for Annual/Sick (`:120-128`, `:232-242`); negative-balance fields constrained to Annual/Sick (`IsDaysPerMonthType` `:216-242`, `:302-307`); `MaximumDaysPerRequest` accepted on create/update (`:110`, `:251-253`); **`IsActive` now editable on Update** (`:264-266`); LeavePolicy validators executed (`:71-83`, `:178-190`).
4. **`LeavePolicy.IsActive` consumer filtering still absent** (special lookup `EmployeeSpecialLeaveService.cs:63-67`, general `EmployeeLeaveService.cs:163-166`) — semantics remain U-NEW-3/Q-B5 (Window 1 scope); this window does not add filters.
5. **Frontend Leave Policy contract** (`leavePolicySchemas.ts:84` already requires `maximumDaysPerRequest` for special types; `isActive` binding) — Window 1/FE ownership; read-only here.
6. **If G-1 (special-type rejection) is implemented**, the FE general-leave contract change (G-9) crosses into frontend work owned by this program's FE windows — flagged for coordination, not executed here.

---

## 10. Evidence gaps

1. **No runtime/HTTP verification** (mandated): validator non-execution (C-12) is statically confirmed (no `AddFluentValidation|AutoValidate`, no `IValidator` in the two services) but not HTTP-proved; `Result.Failure → HTTP 200` behavior inferred from `Ok(result)` (`EmployeeSpecialLeavesController.cs:41`, `EmployeeLeavesController.cs:58`); clamp-asymmetry drift (C-11) statically derived, magnitude [RFI].
2. **No DB inspection:** existence/count of historical `EmployeeLeaves` rows with types 5–9 (E-4); actual balance `UsedDays` drift from restore/re-apply defects (prior audit P-06); whether migration `20261109230804` has been applied and whether `MaximumDaysPerRequest` was later edited via API; `LeavePolicy.IsActive` values.
3. **Role/permission assignment not traced:** whether `HRPermissions.EmployeeSpecialLeave.Create` is granted only to HR roles (permission *definition* verified at `HRPermissions.cs:96-101`; role seeding/assignment not inspected) — U-NEW-1's "HR only" is code-policy-verified, role-data-verified only partially [RFI].
4. **`HRDefinitionProvider` wiring for special approval permissions** confirmed by grep only (`HRDefinitionProvider.cs:72,405-412`), not read in full context.
5. **Test execution not performed** (mandated): `MicroERP.LeavePolicyTests` existence/style verified by reading; pass/fail unknown. No leave-workflow tests exist to baseline.
6. **Attendance consumer coupling** (`AttendanceCalculator.cs:41-48` any-status) verified statically; live divergence documented only by prior audit's reference to `docs\ATTENDANCE-DEMO-SEEDER-PLAN.md` — not re-read this window.
7. **Frontend special-create payload details** (e.g., whether `Reason` is always sent, `CreateSpecialLeavePage.tsx` full read) partially inspected — grep-level only.
8. **Overlap-unit ground truth (E-2)** cannot be resolved statically: requires knowing real `EmployeeLeaves` rows (Fridays/holidays/other-special exclusions baked into stored `TotalDays`) — DB read needed before designing G-3/G-4 math.
9. **Prior audit claims superseded by repo drift** are marked in this report (notably `MaximumDaysPerRequest` existence and LeavePolicy validator execution); any *other* prior-audit line numbers not re-verified here were taken from the prior reports as baseline and re-confirmed only where cited.

---

*End of report — Window 2, Agent 1, Special Leave scope. Exactly one file created: `LeavePolicy-W2-Agent1-Special-Leave-Report.md`. No source, configuration, DTO, entity, service, interface, validator, controller, DI, schema, seeder, migration, test, `TODO.md`, or other documentation was modified. No builds, tests, migrations, seeders, DB operations, application startups, endpoint calls, or git operations performed.*
