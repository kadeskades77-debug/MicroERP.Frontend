# Leave Policy Window 2 — Agent 2 Report: Leave Balance (READ-ONLY)

**Agent:** Window 2 Agent 2 (Leave Balance) · **Date:** 2026-11-10
**Backend repository inspected:** `C:\Users\Hashem\source\repos\Micro ERP` (read-only)
**Prior reports reused (not re-audited from scratch):** `LeavePolicy-Architecture-Audit-Final.md`, `LeavePolicy-Leave-Balance-Service-Audit.md` (repo root of `C:\Users\Hashem\source\repos\MicroERP.Frontend`)
**Decision authority consulted (read-only):** `scripts/i18n-pending/TODO.md` — Window 1 Phase 0 section (`:943-1025`) and Window 2 Decision closeout (`:1029-1072`)

**Constraints honored:** No application source, DTO, entity, service, controller, validator, configuration, migration, schema, test, documentation, or `TODO.md` file was created or modified. No builds, tests, formatters, migrations, seeders, DB operations, application startup, endpoint calls, or git operations were performed. **This report file is the only artifact created.**

**Label key:** **[CD]** Confirmed product decision (authoritative; does NOT authorize implementation) · **[VCI]** Verified current implementation (static code evidence) · **[RIC]** Required implementation change · **[UTD]** Unresolved technical detail · **[W1-defer]** Work deferred to / owed by Window 1 · **[RFI]** Evidence gap. Findings are **static-confirmed** unless marked otherwise; no runtime reproduction was performed.

> **Baseline note — code drift vs. the four-agent audit (2026-11-10):** Window 1 has landed Leave-Policy-side changes since the architecture audit. Verified this window: `MaximumDaysPerRequest` now exists (entity, DTOs, migration `20261109230804`); `RequiresBalance` is derived server-side and removed from `CreateLeavePolicyDto`; `UpdateLeavePolicyDto.IsActive` exists and is applied; `LeavePolicyService` auto-calculates `MaximumDaysPerYear = round(DaysPerMonth × 12)` for Annual/Sick and restricts the negative-balance pair to Annual/Sick; `Tests\MicroERP.LeavePolicyTests\LeavePolicyServiceTests.cs` now exists. **Leave-Balance-side behavior (this report's scope) is unchanged from the audit baseline** — every balance finding below was re-verified against current code, not copied.

---

## 1. Scope & method

**Scope (per mission):** `LeaveBalanceService`/`EmployeeLeaveBalanceService`, `LeaveBalanceGenerator`/`LeaveBalanceGeneratorService`; all balance creation/update paths (generator, manual CRUD, lazy generation); Annual/Sick/Emergency allocation waterfall, consumption, negative-balance handling; mid-year proration; policy-change recalculation; negative-balance validation; `ILeavePolicyService` current contract and responsibilities; mapping of Q-B1, Q-B6, Q-B7, D4-scope RFI, Architecture Interpretation RFI; reconciliation of C-05, C-13, C-14, C-18; ownership/multi-writer risk; implementation sequence + regression scenarios.

**Method:** (a) read the two prior audit reports and the decision record (TODO Window 1 + Window 2 closeout sections); (b) locate and read the current implementation files in the backend repo; (c) re-verify each audit finding cited in the mission against current line numbers (the repo has drifted from the audit snapshot); (d) grep for recalculation/accrual/`ILeavePolicyService`/`MaximumDaysPerRequest`/`UsedDays` mutation sites to close the inventory; (e) map decisions → behavior → gaps, separating confirmed decisions from verified code from proposals.

**Files inspected this window:** **40** (26 read in full or substantial part; 14 via targeted grep/listing). Key files: `LeaveBalanceGeneratorService.cs`, `EmployeeLeaveBalanceService.cs`, `EmployeeLeaveService.cs` (`:97-1446`), `EmployeeSpecialLeaveService.cs` (`:30-269`, `:355-528`), `LeavePolicyService.cs`, `ILeavePolicyService.cs`, `LeavePolicy.cs`, policy/balance DTOs + validators, `LeavePolicyController.cs`, `Application\DependencyInjection.cs`, `LeaveBalanceReportQueries.cs`, `YearlyLeaveBalanceJob.cs`, both entity configurations, `LeavePolicySeeder.cs` (values), `MyEmployeeController.cs` (endpoint), `LeavePolicyServiceTests.cs` (existence), TODO decision sections.

---

## 2. Verified current balance lifecycle (create / update / consume / prorate)

### 2.1 Initial balance acquisition — five paths (all [VCI], re-verified)

| Path | Site | Behavior |
|---|---|---|
| **A — Employee create** | `Application\Features\Employees\Services\EmployeeService.cs:165-169` | After `SaveChangesAsync`, calls `ILeaveBalanceGenerator.GenerateForEmployeeAsync(employee.Id, UtcNow.Year, …)` |
| **B — Recruitment hire** | `Application\Features\Recruitment\Hiring\Services\HiringService.cs:463` | Same call inside hire flow |
| **C — Lazy generation** | `EmployeeLeaveService.GetBalanceAsync` (`EmployeeLeaveService.cs:1409-1441`) | Direct `_context.EmployeeLeaveBalances` query (`:1415-1420`); if null → `_leaveBalanceGenerator.GenerateForEmployeeAsync` (`:1424-1427`) → re-query (`:1429-1434`); if still null → **bare `throw new Exception("Leave balance not found")` (`:1437-1438`) → HTTP 500**. Bypasses `IEmployeeLeaveBalanceService`. |
| **D — Background job** | `Infrastructure\BackgroundJobs\YearlyLeaveBalanceJob.cs:20-38` | `BackgroundService` loop: resolve `ILeaveBalanceGenerator` (`:27-28`), `GenerateForYearAsync(UtcNow.Year)` (`:30-32`), `Task.Delay(24h)` (`:34-36`). **No try/catch in the loop** (prior audit C-07, Agent 1 scope — interaction only). |
| **E — Manual HR create** | `EmployeeLeaveBalanceService.CreateAsync` (`EmployeeLeaveBalanceService.cs:44-98`) | Employee exists check (`:47-55`); app-level duplicate check via `queries.GetAsync` (`:58-67`, TOCTOU — DB unique index `(EmployeeId, Year, LeaveType)` at `EmployeeLeaveBalanceConfiguration.cs:23-29` is the backstop); inserts `UsedDays = 0` (`:70-84`). **Zero references to `LeavePolicies`/`RequiresBalance`/`MaximumDays*` — no policy cap, no type check** [VCI]. |

### 2.2 Generator algorithm — `LeaveBalanceGeneratorService.GenerateForEmployeeAsync`
File: `Application\Features\Leaves\EmployeeLeaveBalances\Services\LeaveBalanceGeneratorService.cs:21-141` [VCI]

1. Load employee; bare `Exception("Employee not found")` (`:26-33`).
2. `employee.HireDate.Year > year` → return, no rows (`:38-39`).
3. **Load all policies via `_context.LeavePolicies.AsNoTracking()` (`:43-45`) — direct DbContext read, no `IsActive` filter, no `ILeavePolicyService`** (Architecture-RFI target, §6).
4. `if (!policy.RequiresBalance) continue;` (`:51-52`) → only Annual/Sick/Emergency get rows (per seeder + derived flag).
5. Per-row idempotency `AnyAsync(EmployeeId && Year && LeaveType)` → skip if exists (`:56-67`).
6. Entitlement math (`:71-118`) — exact semantics in §5.
7. Insert `EmployeeLeaveBalance { UsedDays = 0 }` (`:122-134`), single `SaveChangesAsync` (`:139-141`).

`GenerateForAllEmployeesAsync` (`:145-163`): only `Employees.Where(x => x.IsActive)` (`:148-151`) — **employee** `IsActive`, not policy.
`GenerateForYearAsync` (`:166-180`): **year-level gate — `if (AnyAsync(x => x.Year == year)) return;` (`:169-175`)** — one existing row for the year disables all backfill (audit C-06; unchanged; the gate lives in my file but no confirmed decision covers it — see §7 gap 10).

### 2.3 Request-time allocation (no balance mutation yet — Pending row)
`EmployeeLeaveService.CreateAsync` (`EmployeeLeaveService.cs:97-572`) [VCI]:

- Policy fetch **by `LeaveType` only** via DbContext (`:163-166`), missing → failure (`:170-172`).
- `!RequiresBalance` → only `unpaidDays` set for Unpaid (`:196-202`); annual cap check `RequiresBalance==false && MaximumDaysPerYear>0 && totalDays>max` (`:449-455`).
- **Sick cascade** (`:217-336`): Sick → Emergency → Annual → Unpaid, each step `Math.Min(remaining, max(0, Total−Used))` (`:233-244`, `:264-275`, `:296-307`), overflow to Unpaid (`:317-320`), warning string (`:324-335`). **Never consults `AllowNegativeBalance`/`MaxNegativeDays`.**
- **Emergency double-gate** (`:343-396`): Emergency remaining ≥ totalDays required (`:362-366`, else "Emergency leave balance is not enough.") **AND Annual remaining ≥ totalDays required (`:370-391`, else "Annual leave balance must cover emergency leave days.")**; only `emergencyDays = totalDays` recorded (`:395`); `annualDays` stays 0. **Annual is a validation gate that is never consumed.** ← **C-13 / Q-B1**
- **Annual negative-balance** (`:404-444`): shortage allowed only if `policy.AllowNegativeBalance && shortage <= policy.MaxNegativeDays` (failure when `!AllowNegativeBalance || shortage > MaxNegativeDays`, `:428-433`); warning otherwise (`:436-439`); `annualDays = totalDays` (`:443`).
- Insert Pending row with precomputed day-split fields (`:459-491`). **No balance `UsedDays` change at create time.**

### 2.4 Update (pending) — **C-05 defect still present** [VCI]
`EmployeeLeaveService.UpdateAsync` (`:577-806`):
- Recalculates `TotalDays` (`:647-652`).
- **Zeroes ALL four allocation fields (`:665-668`) and redistributes ONLY when `leave.LeaveType == LeaveType.Sick` (`:672-772`).**
- **For Annual/Emergency (or any non-Sick type) the allocations stay 0 and are never recomputed.** No policy lookup at all in this path (no cap, no negative revalidation).
- Consequence (static-confirmed path, not runtime-reproduced): an updated-then-approved Annual or Emergency leave hits approve gates `:898/:916/:934` with all-zero fields → **consumes zero balance** while `Status` becomes Approved.

### 2.5 Approve (consumption) — `ApproveAsync` (`:865-1066`) [VCI]
- Explicit transaction (`:887-889`), rollback+rethrow (`:1059-1065`).
- `SickDays > 0` → `sickBalance.UsedDays += leave.SickDays` (`:898-908`).
- `EmergencyDays > 0` → `emergencyBalance.UsedDays += leave.EmergencyDays` (`:916-926`).
- `AnnualDays > 0`: Annual-type → year-split via `CalculateLeaveDaysByYearAsync` (`:937-957`); else (sick-cascade annual portion) → sufficiency re-check, `throw InvalidOperationException` on failure (`:967-975`), then `+=` (`:977`).
- Unpaid: no deduction (`:983-986`).
- **No revalidation** of `AllowNegativeBalance`/`MaxNegativeDays`/caps/`RequiresBalance` at approve time — precomputed fields are trusted (audit C-14 approve-half, unchanged).

### 2.6 Cancel (restore) — `CancelAsync` (`:1185-1404`) [VCI]
- Transaction (`:1222-1224`); `UsedDays -=` for Sick (`:1243-1246`), Emergency (`:1264-1267`), Annual year-split (`:1297-1300`) / cascade-annual (`:1313-1316`), **each clamped to ≥ 0** (silently absorbs drift / can under-restore).

### 2.7 Special-leave balance touchpoints (indirect writers)
`EmployeeSpecialLeaveService` [VCI]:
- Create: policy by LeaveType via DbContext (`:63-75`); duration = `policy.MaximumDaysPerYear` (`:117-130`); row saved Approved (`:163`, `:173-178`), then **`RestoreOverlappingLeaveBalancesAsync` (`:180-184`) + second `SaveChangesAsync` (`:186`) — NO transaction**.
- `RestoreOverlappingLeaveBalancesAsync` (`:362-450`): Annual-type → `balance.UsedDays -= leave.TotalDays` at `leave.StartDate.Year` (`:381-399`, clamp ≥0 `:397-398`); Sick (`:404-422`); Emergency (`:426-444`); unpaid untouched (`:448`).
- Cancel: `ReApplyOverlappingLeaveBalancesAsync` (`:453-527`, call `:249-253`, saves `:255`/`:263`) — **NO transaction**; `UsedDays +=` Annual via `leave.TotalDays` (`:472-487`, **no clamp on increase**), Sick (`:491-506`), Emergency (`:510-525`).
- Asymmetry vs approve path (approve uses `AnnualDays` **split by year**, `:937-957`): restore/re-apply uses `TotalDays` at `StartDate.Year` only — multi-year leaves restored to wrong year/amount (audit C-11/R-05, unchanged; U-NEW-2 decision now exists but is Agent 1's implementation scope — cross-dependency noted in §9).

### 2.8 Manual adjustment / delete — `EmployeeLeaveBalanceService` [VCI]
- `UpdateAsync` (`:103-130`): only guard `dto.TotalDays < balance.UsedDays → failure` (`:117-119`), else overwrite (`:122`). **No policy cap, no `RequiresBalance` type check, no audit, no approval.**
- `DeleteAsync` (`:135-155`): **hard `Remove`** — deleting a balance with `UsedDays > 0` then regenerating (Path C) recreates it with `UsedDays = 0` → approved usage silently forgotten (over-grant risk).
- DTO validators (`CreateLeaveBalanceDtoValidator.cs:11-23` — Year ≥ current, `IsInEnum`, `TotalDays > 0`; `UpdateLeaveBalanceDtoValidator.cs:11-13` — `TotalDays ≥ 0`) are **registered via `Application\DependencyInjection.cs:105` (`AddValidatorsFromAssembly`) but never executed**: `EmployeeLeaveBalanceService` injects no `IValidator<>` (`:17-23`), `EmployeeLeaveBalancesController` invokes none, and `Program.cs` has no auto-validation registration (grep: only the `FluentValidation.AspNetCore` package reference `Micro ERP.csproj:12`). Dead-validator pattern (audit C-12) applies to balance DTOs too.

### 2.9 Reads (bypass inventory) [VCI]
- `IEmployeeLeaveBalanceQueries.GetByEmployeeIdAsync/GetAsync` (`MicroERP.Persistence\Queries\EmployeeLeaveBalanceQueries.cs:23-51`).
- Self-service `MyEmployeeController.GetMyLeaveBalance` (`:155-178`) — calls `_leaveBalanceQueries` directly (`:171`), **bypasses `IEmployeeLeaveBalanceService`** (no lazy generation: empty rows → `[]`).
- Reports `LeaveBalanceReportQueries` — `RemainingDays = TotalDays − UsedDays` computed in projection (`:68-70`), `UsagePercentage = Round(Used/Total×100, 2)` with `Total==0 → 0` (`:73-81`), summary sums + `RemainingDays` (`:101-135`). SQL-side derivation duplicates the entity's `RemainingDays` (`EmployeeLeaveBalance.cs:25-26`).

### 2.10 Renewal / accrual / policy-change mutation — **NONE** [VCI]
- Grep `accrual|Accrual|rollover|Rollover` over backend `*.cs`: **0 matches**. No periodic increments; `DaysPerMonth` is consumed only by generator proration (`LeaveBalanceGeneratorService.cs:97-100`) and policy auto-calc (`LeavePolicyService.cs:124-127`, `:238-241`) + seed values.
- Grep `recalc|Recalc` over backend: only attendance-domain hits — **no leave-balance recalculation exists anywhere**.
- New calendar year = new rows (`UsedDays=0`); old-year rows never touched.

---

## 3. Decision mapping table (Q-B1 / Q-B6 / Q-B7 / D4-scope / Architecture RFI)

| Decision [CD] | Verified current behavior [VCI] | Required implementation change [RIC] | Status |
|---|---|---|---|
| **Q-B1 — Emergency Balance Independence (Option A):** Emergency consumes Emergency balance ONLY; Annual never required, never covers Emergency shortage; insufficiency handled per Emergency balance rules. | Double-gate intact: Emergency remaining check `EmployeeLeaveService.cs:362-366` **AND** Annual remaining check `:370-391` (failure message `:389-391`); only `emergencyDays = totalDays` recorded (`:395`); approve consumes only Emergency (`:916-926`). Both balances lazy-resolved through `GetBalanceAsync` (`:345-350`, `:370-375`) — if Annual policy were `RequiresBalance=false`, the Annual `GetBalanceAsync` would throw bare `Exception` → 500 before the gate is even evaluated. | Remove the Annual-gate block `:370-391` from `CreateAsync`; ensure any future update-path redistribution for Emergency (see C-05 fix) does not reintroduce an Annual gate; keep Emergency insufficiency failure (`:362-366`) as the sole gate. | **Implementation gap** (decision closes the audit's open question; code unchanged) |
| **Q-B6 — Sick Negative Balance:** Sick follows the same negative-balance rules as Annual; HR may enable `AllowNegativeBalance`, configure `MaxNegativeDays`; disabled ⇒ `MaxNegativeDays` = 0; no additional Sick-specific restriction. (Window 1 §2.7 supersession: enabled ⇒ positive value required `>0`; disabled ⇒ zero.) | **Policy layer — compliant:** `LeavePolicyService` restricts the pair to Annual/Sick via `IsDaysPerMonthType` (`LeavePolicyService.cs:302-307`); non-Annual/Sick forced `false/0` on Create (`:139-143`) and Update (`:216-220`); disabled ⇒ forced 0 (`:144-147`, `:221-224`); enabled ⇒ `MaxNegativeDays <= 0` rejected (`:148-152`, `:225-229`). Validators carry the same `>0` rule and **do execute** (invoked inside the service `:71-83`, `:178-190`) — `CreateLeavePolicyDtoValidator.cs:47-52`, `UpdateLeavePolicyDtoValidator.cs:48-53`. Seeder: Sick = disabled/0 (`LeavePolicySeeder.cs:41-43`). **Request layer — NOT compliant:** the Sick branch (`EmployeeLeaveService.cs:217-336`) never reads `AllowNegativeBalance`/`MaxNegativeDays`; shortage cascades to Unpaid (`:317-320`) with Sick clamped ≥0 (`:233-237`). Enabling the pair for Sick today has **zero effect on any request path**. Approve has no recheck for either type (`:865-1066`). | None at policy/validation layer (already matches decision + §2.7 supersession). **Semantic gap at request layer:** decide/confirm whether "same rules as Annual" means a Sick request whose Sick balance is short should be allowed to go negative up to `MaxNegativeDays` (Annual-style, `:428-433` pattern) *before* cascading to Emergency/Annual/Unpaid — the decision text does not state how the negative allowance interacts with the existing cascade. **Do not invent:** needs product clarification (§8). | **Policy side: resolved-by-decision + implemented (W1). Request side: implementation gap with unresolved cascade-vs-negative interaction.** |
| **Q-B7 — Policy Entitlement Reduction (Option C):** HR may change entitlement even when some consumed more than new; impact must be SHOWN; explicit HR approval required to apply to existing balances; NO automatic recalculation; preserve `UsedDays`; `NewBalance = max(NewEntitlementAsOfRecalculationDate − UsedDays, 0)`. | **Entirely absent.** `LeavePolicyService.UpdateAsync` (`:175-274`) mutates only the policy row (DPM/MDY/negative pair/MDPR/`IsActive`) — **zero reads or writes of `EmployeeLeaveBalances`**; `LeavePolicyController` is CRUD-only (`:80-97`, no preview/impact/approve endpoint); repo grep `recalc` = attendance-only; no service/endpoint computes an impact list, captures an HR choice, or applies any formula. Existing balances silently diverge from updated policy until they are deleted/regenerated. | Build the bulk recalculation workflow in the balance layer (this window's scope): (a) impact computation over existing balances (`NewEntitlementAsOfRecalculationDate` per employee — semantics in §8), (b) surface the impact, (c) explicit HR approval gate (no auto-apply), (d) transactional apply preserving `UsedDays` with `NewBalance = max(New − Used, 0)` clamp, (e) decline ⇒ no balance mutation. Trigger/choice interaction itself is **W1-owned per TODO §2.11** (`:970`) — see §11. | **Implementation gap (100% unimplemented)**; workflow = W2 scope, trigger contract = [W1-defer] dependency |
| **D4-scope RFI — Mid-year Proration (Option B):** Keep mid-year proration in `LeaveBalanceGenerator`; mid-year joiners get proportional entitlement for the eligible portion of that year; preserve the approved exact monthly distribution for Annual; do NOT invent rounding/month-boundary/cutoff semantics without inspecting existing implementation. | Proration **is** and remains solely in `LeaveBalanceGeneratorService.GenerateForEmployeeAsync` (`:71-118`) — no other proration site exists (verified: `DaysPerMonth` consumers = generator + policy auto-calc + seeder only). Exact current semantics in §5. **There is no monthly distribution mechanism of any kind** — the generator makes a single one-shot integer grant; the §2.3 "monthly allocations sum exactly to the annual entitlement" rule has **no implementation site**. | Structurally Option B is already satisfied (proration stays in generator; no relocation needed). The "approved exact monthly distribution" cannot be preserved-as-is because it does not exist; implementing it requires an allocation mechanism the repo lacks → **document blocker and stop** per §2.3 (`TODO.md:954`) — see §5. | **Decision satisfied for placement; exact-monthly-distribution = blocked [UTD]** |
| **Architecture Interpretation RFI (Option B):** `LeaveBalanceGenerator` must obtain policies through `ILeavePolicyService`, NOT `DbContext`; policy service must own meaningful retrieval + domain validation; no duplicate service, no superficial DbContext wrapper. | Generator reads `_context.LeavePolicies.AsNoTracking()` directly (`LeaveBalanceGeneratorService.cs:43-45`). `ILeavePolicyService` (`Interfaces\ILeavePolicyService.cs:9-26`) = 5 CRUD methods; DI-registered (`Application\DependencyInjection.cs:146`); consumed **only** by `LeavePolicyController` (grep: 5 matches total). The service is **already more than a wrapper**: it owns RequiresBalance derivation (`LeavePolicyService.cs:116`, `:310-316`), Annual/Sick `MDY = round(DPM×12)` auto-calc (`:120-128`, `:232-242`), negative-pair type restriction + cross-field rules (`:131-160`, `:216-229`), Unknown rejection (`:86-88`), duplicate guard (`:91-99`), Emergency manual MDY (`:243-248`), manual validator execution (`:71-83`, `:178-190`). Missing: an **internal retrieval contract** (`GetAllAsync` returns `LeavePolicyDto` which already carries every field the generator needs — `LeavePolicyDto.cs:5-34`; but there is no by-`LeaveType` method and no `IsActive` filtering anywhere). | Inject `ILeavePolicyService` into `LeaveBalanceGeneratorService`, delete the `_context.LeavePolicies` read (`:43-45`), consume policy data through the service (reuse `GetAllAsync` or add a retrieval method — no new duplicate service; the existing service already satisfies the "meaningful validation" half). No DI cycle: `LeavePolicyService` depends only on `IApplicationDbContext` + validators. Adjacent DbContext readers (`EmployeeLeaveService.cs:163-166`, `EmployeeSpecialLeaveService.cs:64-67`) share the pattern but the decision text names only the generator — flag as optional follow-up needing authorization. | **Implementation gap** (generator still on DbContext) |

---

## 4. Audit-finding reconciliation (C-05, C-13, C-14, C-18) after decisions

| ID | Audit finding (baseline) | Re-verified current state (this window) | Status after decisions |
|---|---|---|---|
| **C-05** | Update-then-approve zeroes allocations for Annual/Emergency — `EmployeeLeaveService.UpdateAsync:665-672`, redistribution Sick-only; approve gates trust fields (`:916/:934`) | **UNCHANGED and confirmed at current lines:** zeroing `:665-668`; redistribution guarded by `if (leave.LeaveType == LeaveType.Sick)` `:672-772`; approve trusts `SickDays`/`EmergencyDays`/`AnnualDays` at `:898/:916/:934`. No confirmed decision touches the update path. | **Implementation gap (open)** — must be fixed independently; entangled with Q-B1 (the Emergency update-path redistribution must not reintroduce the Annual gate) and is a prerequisite for trustworthy consumption tests. Prior audit R-01/R8 recommendation stands. |
| **C-13** | Emergency requires both Emergency AND Annual coverage but consumes only Emergency (`:362-395`) | **UNCHANGED** at `:343-396` (detail in §2.3). | **Resolved-by-decision (Q-B1 Option A); implementation gap remains** — remove Annual gate `:370-391`. |
| **C-14** | Negative-balance rules not type-restricted at API; validator `>0` contradicted "zero allowed when enabled"; not re-enforced at approve | **Partially obsolete after Window 1:** (1) *Type restriction* — now enforced in `LeavePolicyService` (`IsDaysPerMonthType` forcing non-Annual/Sick to `false/0`, Create `:139-143` + Update `:216-220`), so API behavior is restricted even though the DTO validators themselves are type-agnostic. (2) *Validator `>0` rule* — superseded by Window 1 §2.7 (`TODO.md:977`): enabled ⇒ positive value required; the `>0` rule (`CreateLeavePolicyDtoValidator.cs:47-52`, `UpdateLeavePolicyDtoValidator.cs:48-53`) is now **correct, not a defect** → **obsolete as a defect**. (3) *No approve-time recheck* — **still absent** (`ApproveAsync:865-1066` reads no policy). | Type-restriction half: **resolved-by-decision + implemented (W1)**. `>0` contradiction: **obsolete (supersession §2.7)**. Approve-time recheck: **implementation gap (open recommendation)** — note: **no confirmed decision mandates it**; it remains an audit recommendation only. New adjacent gap from Q-B6 mapping: Sick request path never consults the pair (§3). |
| **C-18** | Balance lifecycle split across ≥4 writers; manual CRUD bypasses policy caps; reads bypass service | **UNCHANGED — writers re-inventory (grep-verified):** (1) `LeaveBalanceGeneratorService` insert `:122`; (2) `EmployeeLeaveBalanceService` insert `:84` / `TotalDays` overwrite `:122` / hard delete `:149`; (3) `EmployeeLeaveService` approve `UsedDays +=` `:907/:925/:955/:977` + cancel `UsedDays -=` `:1243/:1264/:1297/:1313` (transactional); (4) `EmployeeSpecialLeaveService` restore `UsedDays -=` `:395/:417/:439` + re-apply `UsedDays +=` `:485/:504/:523` (**non-transactional**). Manual CRUD still has **zero policy references**. Reads still bypass: `MyEmployeeController.cs:171`, `LeaveBalanceReportQueries.cs:68-81/:101-135`. | **Implementation gap (largely open).** The Architecture-RFI decision (Option B) fixes only the *generator's policy read* — one of C-18's many facets. Writer consolidation, manual-CRUD policy validation, and read-path consolidation remain unaddressed by any confirmed decision (prior audit R-03/R-11/P2 recommendations stand). Special-service writer half overlaps **Agent 1's U-NEW-2 scope** — coordinate (§9). |

---

## 5. Proration & monthly distribution inspection (exact semantics + unresolved details)

All [VCI] from `LeaveBalanceGeneratorService.GenerateForEmployeeAsync` unless noted.

### 5.1 Exact current algorithm
1. **Pre-year hire** (`employee.HireDate.Year < year`): `totalDays = policy.MaximumDaysPerYear` (`:76-80`). No proration.
2. **Same-year hire** (`else`, `:84-110`): `remainingMonths = 12 - employee.HireDate.Month + 1` (`:86-87`) — a **calendar-month count including the hire month**; no day-of-month precision (a hire on the 31st of month M receives credit for all of month M); no cutoff day semantics exist anywhere.
3. **Annual or Sick** (`:94-101`): `totalDays = (int)Math.Round(remainingMonths * policy.DaysPerMonth, MidpointRounding.AwayFromZero)` — decimal multiply, **`AwayFromZero` midpoint rounding** (e.g. `1 × 2.5 → 3`, `11 × 2.5 = 27.5 → 28`; not banker's rounding), then truncating cast to `int` (the round happens first, so the cast is exact for these magnitudes).
4. **Any other balance type (i.e. Emergency)** (`:104-109`, comment "Emergency ثابت حسب البوليسي"): `totalDays = policy.MaximumDaysPerYear` — **full amount, NOT prorated** (consistent with §2.4/TODO `:956`: Emergency entitlement comes from the policy's `MaximumDaysPerYear`).
5. **Clamp** (`:115-118`): `totalDays = Math.Min(totalDays, policy.MaximumDaysPerYear)` — binds e.g. a January Sick hire: `12 × 2 = 24 → min(24, 22) = 22`.
6. Insert with `UsedDays = 0` (`:122-134`).

### 5.2 Storage types & precision
- `LeavePolicy.DaysPerMonth`: `decimal`, **precision (5,2)** (`LeavePolicyConfiguration.cs:13-14`; entity `LeavePolicy.cs:10`).
- `LeavePolicy.MaximumDaysPerYear`: `int` (`LeavePolicy.cs:12`). `MaximumDaysPerRequest`: `int` (`LeavePolicy.cs:17`, added by W1).
- `EmployeeLeaveBalance.TotalDays` / `UsedDays`: **`int` days** (`EmployeeLeaveBalance.cs:20-23`); computed `RemainingDays => TotalDays - UsedDays` (`:25-26`). **No decimal/2-dp balance storage exists.**
- Policy-side auto-calc (W1): for Annual/Sick, `MaximumDaysPerYear = (int)Math.Round(DaysPerMonth * 12, AwayFromZero)` (`LeavePolicyService.cs:124-127` Create, `:238-241` Update) — so full-year grant (`MDY`) and mid-year grant (`remMonths × DPM` rounded) are both derived from the same 2-dp `DPM`, with the `Math.Min` clamp guaranteeing `≤ MDY`.

### 5.3 Accrual / accumulator mechanism
**NONE EXISTS.** Grep `accrual|Accrual|rollover|Rollover` across backend `*.cs` = **0 matches**. There is no periodic (monthly) allocation, no ledger, no per-month accrual table, no scheduled entitlement increment — only the one-shot generation described above. `DaysPerMonth` is never consumed outside generator proration, policy auto-calc, and seed literals (verified consumer inventory this window).

### 5.4 What the approved "exact monthly distribution" (§2.3 Option C, TODO `:954`) interacts with — and the technical blockers
The approved rule ("monthly allocation must be distributed so the sum across the year equals exactly 28; no fixed 2.33; no silent discard") has **no implementation site** to preserve. Interaction points and blockers (documented, **no algorithm invented**):

- **B1 — No mechanism:** there is no monthly distribution to adjust; the generator grants a single integer `TotalDays` at creation (§5.1). Any exact-monthly distribution requires a new accrual/allocation mechanism that the repository does not provide — and creating one is explicitly a decision-gated design task (§2.3: "If the repository does not provide enough information to implement safely: document the exact technical blocker and stop that calculation change for clarification").
- **B2 — Integer balance storage:** `EmployeeLeaveBalance.TotalDays/UsedDays` are `int` (`:20-23`) — fractional monthly accruals (2.33…) cannot be stored; consumption math (`UsedDays +=`, `TotalDays − UsedDays`) is integer throughout (`EmployeeLeaveService.cs:236-237` et al.).
- **B3 — 2-dp policy precision:** `DPM` is `decimal(5,2)`; `28/12 = 2.3333…` cannot be represented; `12 × 2.33 = 27.96 ≠ 28` — a naive fixed-monthly approach *silently discards* entitlement, exactly what §2.3 forbids. (W1 validator enforces ≤2 dp: `CreateLeavePolicyDtoValidator.cs:27-29`.)
- **B4 — Proration input choice is unspecified:** mid-year grants use `remMonths × DPM` (`:97-100`), *not* `remMonths/12 × MDY`. For a non-×12-consistent policy (e.g. current Sick seed 2/22 — still 22 at `LeavePolicySeeder.cs:37`, Agent 3 scope to fix to 24) the two formulas diverge. No decision states which base the "eligible portion of that year" uses → **do not invent**.
- **B5 — No month-boundary/cutoff semantics exist** (only `HireDate.Month`, §5.1 step 2) — decisions provide none; none may be invented.
- **B6 — Interaction with Q-B7:** `NewEntitlementAsOfRecalculationDate` (§3) requires a proration answer for a mid-year recalculation date (reuse `remMonths × DPM`? full `MDY`? hire-date-relative?) — unspecified by the decision text (§2.11 explicitly forbids inventing closed-period/carry-forward rules, `TODO.md:970`).

**Conclusion [UTD]:** placement of proration (Option B) is satisfied; the exact-monthly-distribution and recalc-entitlement formulas are **blocked pending clarification** — calculation change must stop, not be designed here.

---

## 6. `ILeavePolicyService` contract inspection

### 6.1 Current contract [VCI]
`Application\Features\Leaves\LeavePolicies\Interfaces\ILeavePolicyService.cs:9-26` — five methods, all `Result`-returning:
- `GetAllAsync` → `Result<List<LeavePolicyDto>>`
- `GetByIdAsync(int id)` → `Result<LeavePolicyDto>`
- `CreateAsync(CreateLeavePolicyDto)` → `Result<LeavePolicyDto>`
- `UpdateAsync(int id, UpdateLeavePolicyDto)` → `Result<LeavePolicyDto>`
- `DeleteAsync(int id)` → `Result`

**DI:** `Application\DependencyInjection.cs:146` (`AddScoped<ILeavePolicyService, LeavePolicyService>`).
**Sole consumer:** `LeavePolicyController` (`Micro ERP\Controllers\EmployeeLeave\LeavePolicyController.cs:14, :18` — CRUD endpoints only, `:25-116`). Repo grep for `ILeavePolicyService` = 5 matches (interface, impl, controller×2, DI) — **no service-to-service usage exists today**.

### 6.2 Current responsibilities — CRUD **plus meaningful domain validation** (already beyond a wrapper) [VCI]
`LeavePolicyService.cs`:
- Validator execution inside Create/Update (`:71-83`, `:178-190`) — the leave-policy validators are among the few in the repo that actually run.
- `LeaveType.Unknown` rejection (`:86-88`); duplicate-`LeaveType` guard (`:91-99`).
- **`RequiresBalance` derived server-side** from `LeaveType` (`:116`, helper `RequiresBalanceFor` `:310-316` = Annual/Sick/Emergency) — no longer client-supplied (W1 fix; `CreateLeavePolicyDto` has no such field).
- **Annual/Sick `MaximumDaysPerYear = round(DaysPerMonth × 12, AwayFromZero)`** auto-calc on Create (`:120-128`) and Update (`:232-242`); `DaysPerMonth` stored as submitted (validated ≥0, ≤2 dp by validator).
- **Negative-balance pair restricted to Annual/Sick** (`IsDaysPerMonthType` `:302-307`): non-Annual/Sick forced `false/0` (Create `:139-143`, Update `:216-220`); disabled ⇒ forced 0 (`:144-147`, `:221-224`); enabled ⇒ `>0` enforced (`:148-152`, `:225-229`).
- Emergency `MaximumDaysPerYear` manual update path (`:243-248`); `MaximumDaysPerRequest` optional set (`:251-253`); `IsActive` optional set (`:264-266`).
- **No balance reads/mutations, no `IsActive` filtering in `GetAllAsync` (`:36-38`), no by-`LeaveType` retrieval method, no impact/recalc logic** (Q-B7, §3).

### 6.3 What "meaningful policy retrieval and domain validation" requires — proposals only (per decision text, no design invention)
- **Retrieval half (missing):** expose an internal read path the generator can consume — either the existing `GetAllAsync` (its `LeavePolicyDto` already carries `LeaveType`, `RequiresBalance`, `DaysPerMonth`, `MaximumDaysPerYear`, `MaximumDaysPerRequest`, negative pair, `IsActive` — `LeavePolicyDto.cs:5-34`) or a dedicated by-type/entitlement-picking method. Decision forbids: a duplicate policy service and a superficial DbContext passthrough — **neither is needed**: the service already owns validation; only the read surface is missing.
- **Validation half (present):** the CRUD-time domain rules in §6.2 satisfy the decision's "meaningful domain validation" requirement as-is; no new validation layer must be invented.
- **Out of the decision's literal scope but same pattern (flag, do not implement without authorization):** `EmployeeLeaveService.CreateAsync:163-166` and `EmployeeSpecialLeaveService.CreateAsync:63-67` also read `_context.LeavePolicies` directly; whether Option B extends to them is a Coordinator/decision question, not an assumption.

---

## 7. Exact implementation gaps (file:line, decision vs code)

1. **[RIC Q-B1]** Remove Annual coverage gate for Emergency — `EmployeeLeaveService.cs:370-391` (keep `:362-366` Emergency-only insufficiency rule). Decision: closeout `TODO.md:1042`.
2. **[RIC C-05]** Recompute allocation fields for **all** leave types in `UpdateAsync` — currently zeroed `:665-668`, Sick-only redistribution `:672-772`; no decision covers it; prerequisite for correct Q-B1 behavior on the update path.
3. **[RIC Q-B6]** Sick request path never consults `AllowNegativeBalance`/`MaxNegativeDays` — `EmployeeLeaveService.cs:217-336` (Annual pattern at `:428-433`); blocked on cascade-vs-negative semantic clarification (§8).
4. **[RIC Q-B7]** Entire recalculation workflow absent: no impact computation, no explicit-approval gate, no formula application — `LeavePolicyService.UpdateAsync:175-274` touches no balances; `LeavePolicyController:80-97` has no choice/preview endpoint; no service method exists. Workflow = W2 scope; trigger contract = W1 dependency (§11).
5. **[RIC Arch-RFI]** Generator policy read bypasses `ILeavePolicyService` — `LeaveBalanceGeneratorService.cs:43-45`; interface lacks an internal retrieval surface used by services (§6.3).
6. **[RIC C-18]** Manual CRUD ignores policy caps/`RequiresBalance` — `EmployeeLeaveBalanceService.cs:44-98` (create), `:103-130` (update, only `Total ≥ Used` guard); its DTO validators never execute (§2.8).
7. **[RIC C-18]** Read bypasses — `MyEmployeeController.cs:155-178` (self-service), `LeaveBalanceReportQueries.cs:68-81/:101-135` (SQL-side derived math).
8. **[RIC C-18/C-11]** Special-service raw `DbSet` balance mutations without transaction and with `TotalDays`-vs-`AnnualDays`/year-split asymmetry — `EmployeeSpecialLeaveService.cs:180-186, :249-263, :381-399, :472-487` (U-NEW-2 decision exists — **Agent 1 implementation scope**; balance-side coordination needed).
9. **[RIC prior R-04]** Hard delete destroys usage history — `EmployeeLeaveBalanceService.cs:135-155` + regeneration reset (`LeaveBalanceGeneratorService.cs:133`).
10. **[RIC prior C-06]** Year-level gate blocks backfill/crash recovery — `LeaveBalanceGeneratorService.cs:169-175` (no confirmed decision; audit recommendation stands; background-side ownership = Agent 3 coordination).
11. **[RIC prior R-07]** Bare `Exception` throws → 500 — `LeaveBalanceGeneratorService.cs:33`, `EmployeeLeaveService.cs:1437-1438`.
12. **[RIC prior R-10]** Zero tests for balance behavior (only `NoOpLeaveBalanceGenerator` stub, `Tests\MicroERP.ConcurrencyTests\TestInfrastructure.cs:305-322`; the only leave test file is `Tests\MicroERP.LeavePolicyTests\LeavePolicyServiceTests.cs` — policy CRUD only).

**Not gaps (already compliant, listed to prevent re-work):** policy-layer Q-B6 rules + `>0` validator (§3); `RequiresBalance` derivation; `MaximumDaysPerRequest` field existence (entity `LeavePolicy.cs:17`, DTOs, migration `20261109230804`, validators `CreateLeavePolicyDtoValidator.cs:42-44` / `UpdateLeavePolicyDtoValidator.cs:40-45`, mapping `LeavePolicyMappings.cs:29`, snapshot rows default 0) — **consumption of the field is contract-dependent, see §11**; `UpdateLeavePolicyDto.IsActive` binding (`:20`, applied `LeavePolicyService.cs:264-266`).

---

## 8. Unresolved technical details (documented; NOT invented)

1. **Q-B6 cascade-vs-negative interaction:** does "Sick follows the same negative-balance rules as Annual" mean the Sick branch should permit an in-allowance negative Sick balance (Annual-style shortage check) *before* the Emergency→Annual→Unpaid cascade — or does the cascade remain authoritative with the negative pair merely configurable? Product clarification required; current code implements only the cascade.
2. **U3/§2.3 exact monthly distribution algorithm:** blocked by §5 B1–B6 (no mechanism, int storage, 2-dp precision, unspeciated proration base, no cutoff rules). Per `TODO.md:954` the calculation change must **stop for clarification** — no rounding/distribution algorithm may be designed here.
3. **Q-B7 `NewEntitlementAsOfRecalculationDate` semantics:** proration base for mid-year recalculation (§5 B6); which balance rows are in scope (current year only vs all years — §2.11 forbids inventing closed-period/carry-forward rules); impact-calculation concurrency vs in-flight approve/cancel transactions; endpoint/contract shape for "impact SHOWN + explicit approval".
4. **Approve-time revalidation:** no confirmed decision mandates rechecking negative/cap rules at approve (`:865-1066`); remains an open audit recommendation only — do not implement without a decision.
5. **`IsActive` gating at generator/request/special read points:** D-I8 Option A decided the semantics (`TODO.md:912`) with implementation "recorded for a future wave" — the closeout does not assign that wave to a W2 agent; generator `:43-45` is directly affected by the Architecture-RFI change (§6).
6. **General-path consumption of `MaximumDaysPerRequest`** (Annual/Sick per-request cap): field delivered by W1 (Q-B3), but no confirmed decision assigns the enforcement site/semantics on `EmployeeLeaveService.CreateAsync` — see §11.
7. **Sick seed 22 vs 24** (`LeavePolicySeeder.cs:37`: `MaximumDaysPerYear=22`, `DaysPerMonth=2`) — decision content (D-I7 → 24) exists; seeder edit = Window 2 but **Agent 3 scope**; it directly affects proration inputs (clamp at `:115-118`) — coordinate, do not touch from this workstream.
8. **Live DB state** unknown (operator-edited policies, partial-year balance rows, historical Emergency/Annual leaves affected by C-05) — [RFI], no DB reads permitted.

---

## 9. Proposed implementation sequence (PROPOSALS ONLY — nothing implemented or authorized)

| Wave | Work (gaps §7 #) | Depends on | Rationale |
|---|---|---|---|
| **0** | Balance test baseline: generator proration/clamp/idempotency, cascade allocation, approve/cancel symmetry, update-then-approve (§10) | Nothing (test files only, when authorized) | Zero coverage today (#12); tests first make every later wave verifiable |
| **1** | **C-05 fix** (#2): recompute allocations for all types in `UpdateAsync` (extract create-time allocation block `:192-446` into a shared method) | Nothing — clear data-integrity defect, no decision needed | Highest-severity open defect; blocks trustworthy consumption |
| **2** | **Q-B1** (#1): remove Annual gate `:370-391` (+ update-path parity via Wave 1 shared method) | Wave 1 (so update path shares correct logic) | Small, decision-backed |
| **3** | **Arch-RFI** (#5): add/confirm retrieval on `ILeavePolicyService`, switch generator `:43-45`, behavior-parity tests | Wave 0 parity tests; coordinate `IsActive` gating question (#§8.5) | Isolated read-path change; no math change |
| **4** | **Q-B6** (#3): implement request-layer rule once §8.1 clarified; policy layer already done | Product clarification (§8.1) | Blocked until clarified — do not invent |
| **5** | **C-18 consolidation** (#6, #7, #9): policy-validate manual CRUD; route self-service/report reads through `IEmployeeLeaveBalanceService`; delete-guard/soft-delete | Wave 3 (policy retrieval available); coordinate with **Agent 1** on `EmployeeSpecialLeaveService` writer (#8/U-NEW-2) — single-owner rule per file | Largest structural wave; split by file ownership to avoid conflicts |
| **6** | **Q-B7 workflow** (#4): impact preview → explicit HR approval → transactional apply (`NewBalance = max(New − Used, 0)`, preserve `UsedDays`) | **W1 §2.11 integration contract (owed, §11)**; Wave 1/3 for safe mutation surface; clarification §8.3 | Decision-complete on rules, contract-incomplete on trigger |
| **7** | U3 exact monthly distribution | **BLOCKED** — stop for clarification per §2.3 (§5) | No safe implementation site |
| **8** | Hygiene: typed exceptions (#11), year-gate (#10, coordinate Agent 3), remaining tests | After behavior stabilizes | Last |

Explicitly **not** proposed here: any seeder edit (Agent 3), special-service duration/restore changes (Agent 1), `MaximumDaysPerRequest` redesign (W1-owned field, Q-B3), date/working-day semantic changes.

---

## 10. Regression scenarios (TEST LIST ONLY — nothing written or run)

**Generator / proration (§5):**
1. Pre-year hire → `TotalDays = MaximumDaysPerYear` for Annual/Sick/Emergency.
2. January same-year hire: Annual `12×2.5=30`; Sick `12×2=24 → clamp 22`; Emergency full 10 (non-prorated).
3. December same-year hire: Annual `1×2.5 → Math.Round(AwayFromZero) = 3`; Sick `2`; Emergency 10.
4. Mid-year `AwayFromZero` half-way cases (e.g. 11 months × 2.5 = 27.5 → 28).
5. `!RequiresBalance` policies skipped; per-row duplicate skipped; `HireDate.Year > year` creates nothing.
6. `GenerateForYearAsync` year-gate behavior documented/asserted (current semantics) — updated if Wave 8 changes it.
7. Hire on last day of month counts that month fully (documents absence of cutoff semantics — do not change silently).

**Emergency (Q-B1):**
8. Emergency request with sufficient Emergency + sufficient Annual → accepted (unchanged path).
9. **Emergency request with sufficient Emergency but INSUFFICIENT Annual → ACCEPTED after fix (currently rejected at `:387-391`)** — core Q-B1 regression.
10. Insufficient Emergency → still rejected (`:362-366`), regardless of Annual.
11. Emergency approval consumes only Emergency balance; Annual balance untouched.
12. Update-then-approve Emergency consumes Emergency (C-05 × Q-B1 combined).

**Annual / Sick negative balance (Q-B6 + C-14):**
13. Annual: enabled+`MaxNegativeDays>0` shortage within allowance accepted with warning; beyond allowance rejected (`:428-433`).
14. Policy Create/Update: non-Annual/Sick with `AllowNegativeBalance=true` → stored `false/0`; disabled ⇒ `MaxNegativeDays` forced 0; enabled with `0` → rejected (both Create and **merged-state** Update per §2.8).
15. Sick (pending §8.1): current cascade assertions — Sick→Emergency→Annual→Unpaid overflow, warning string, no negative Sick; **plus** the agreed behavior once clarified.
16. Sick-cascade approve sufficiency throw path (`:971-975`) rolls back, request stays Pending.

**C-05:**
17. Create Annual → Update dates → Approve → Annual `UsedDays` increased (currently 0 — must flip after Wave 1).
18. Same for Emergency; Sick update path unchanged (still redistributes).

**Manual CRUD / C-18:**
19. Manual create above `MaximumDaysPerYear` / for `RequiresBalance=false` type → rejected (after Wave 5); `TotalDays < UsedDays` update → rejected (current `:117-119`).
20. Hard-delete + regenerate: asserted behavior per chosen delete-guard semantics (Wave 5).
21. Self-service and report endpoints return values consistent with service-computed remaining/usage after read consolidation.

**Q-B7 (after contract):**
22. Entitlement reduction where `Used > New` → impact shown for exactly those employees; decline ⇒ balances unchanged; accept ⇒ `TotalDays = max(New − Used, 0)` with `UsedDays` byte-identical; no recalc without explicit approval; entitlement *increase* path; mid-year employee recalculation uses the clarified entitlement formula (§8.3).

**Architecture parity (Wave 3):**
23. Generator via `ILeavePolicyService` produces identical rows to pre-change behavior for all §5 scenarios (including `RequiresBalance=false` skip and clamp).

**Cross-writer (coordination asserts):**
24. Special-leave create/cancel overlapping restore/re-apply symmetry (Agent 1 waves) does not double-count against approve/cancel restores.
25. Cancel restore clamps ≥0 (current `:1245-1246` etc.) — assert drift handling remains until clamp asymmetry is decision-covered.

---

## 11. Window 1 dependencies (explicit)

| # | Dependency | Evidence / status |
|---|---|---|
| D1 | **§2.11 HR-choice interaction + integration contract for Q-B7** — W1 owns the trigger/choice side (`TODO.md:970`: "the actual bulk recalculation … belongs to Window 2 (LeaveBalanceService)"; W1 may implement the interaction "only if supported without directly implementing the balance service … otherwise document the required integration contract for Window 2"; default per `:1016` = document contract only, no simulated success) | **Owed/possibly outstanding:** Agent 3's report independently records "W1→W2 hand-off contracts still owed: §2.11/Q-B7 recalculation workflow contract" (`LeavePolicy-W2-Agent3-Seeder-Background-Architecture-Report.md` line 330). No W1 Phase 6 final report or §2.11 contract document was found at the frontend repo root (glob of `*.md`) → **[RFI] status of the hand-off**; `LeavePolicyController` (`:25-116`) has **no** choice/preview endpoint today, so any W1 interaction, if built, is not on this controller. Wave 6 (§9) cannot start until the contract is confirmed. |
| D2 | **`MaximumDaysPerRequest` field + contract (Q-B3)** — W1 owns entity/DTO/migration/validation/FE contract; "Window 2 consumes the field AFTER W1 provides the approved contract; W2 must NOT modify or redesign it" (`TODO.md:1043`) | **Delivered [VCI]:** entity `LeavePolicy.cs:17`; `CreateLeavePolicyDto.cs:22` / `UpdateLeavePolicyDto.cs:17`; migration `20261109230804_AddLeavePolicyMaximumDaysPerRequest`; validators `CreateLeavePolicyDtoValidator.cs:42-44` / `UpdateLeavePolicyDtoValidator.cs:40-45`; mapping `LeavePolicyMappings.cs:29`; snapshot defaults 0 for all 9 seed rows; W1 tests cover CRUD (`LeavePolicyServiceTests.cs:228-253, :493-520, :580-604`). **Consumption (per-request cap enforcement on the general path) is not yet assigned/implemented — [UTD] §8.6.** |
| D3 | **Q-B7-style recalculation trigger (HR choice) interaction** per Window 1 §2.11 (`TODO.md:970`, `:1016`) | Same as D1 — trigger = W1; **bulk recalculation workflow = this window's scope** (Wave 6), formula/clamp rules fully specified by the decision, execution semantics partially blocked by §8.3. |
| D4 | **W1-owned files this workstream must not edit:** Leave Policy feature (`LeavePolicies/**` incl. `LeavePolicyService`, DTOs, validators), `LeavePolicyController`, policy tests, FE leave-policy pages | Enforced by this report being documentation-only; Wave 6 must add recalculation capability **in the balance layer** (e.g. `IEmployeeLeaveBalanceService`/new balance-side service), consuming the W1 policy contract read-only. |
| D5 | **Negative-balance rules (§2.7) + `RequiresBalance` derivation** | Already landed by W1 and verified (§3, §7 "not gaps") — no W2 work; regression scenarios 14 only. |
| D6 | **Seeder corrections (Sick 22→24, Emergency 10, Unpaid cap)** — decision content exists; W1 Phase 0 §4 (`TODO.md:998`) deferred seeder behavior to Window 2, but the closeout assigns seeder workstream to **Agent 3** (`TODO.md:1061`) | Coordinate only: proration inputs (§5) depend on final `DaysPerMonth`/`MaximumDaysPerYear` values. |

---

## 12. Evidence gaps

1. **Static-only:** no build, test run, application startup, HTTP call, or DB access was permitted — every finding is static-confirmed; C-05's consumption-loss, validator execution, and TOCTOU races are code-path-confirmed but not runtime-reproduced.
2. **Live database state unknown:** actual policy rows (operator edits to `DaysPerMonth`/`MaximumDaysPerYear`/negative pair/`IsActive`), partial-year balance coverage, and whether any historical Annual/Emergency leaves were zeroed by C-05 — not queried [RFI].
3. **W1 hand-off artifacts not found:** no Window 1 Phase 6 final report / §2.11 integration contract located at the frontend repo root (glob `*.md`); whether W1 built any HR-choice UI/backend interaction is unverified beyond the CRUD-only controller [RFI] (D1).
4. **No runtime verification of JSON wire contracts** (camelCase inference only) for balance/policy DTOs.
5. **Frontend out of scope:** no inspection of Leave Balance pages/FE impact for Q-B7 "impact SHOWN" UI (Agent 2/Coordinator FE scope).
6. **Product clarifications pending are decision gaps, not evidence gaps:** §8.1 (Sick cascade vs negative) and §8.3 (recalculation date semantics) block Waves 4/6 respectively.
7. **Agent-boundary reads:** `EmployeeSpecialLeaveService`, `YearlyLeaveBalanceJob`, and the seeder were read only for interaction/line-verification; deep audits belong to Agents 1/3 (their reports exist: `LeavePolicy-W2-Agent3-Seeder-Background-Architecture-Report.md`).

---

**Final status:** **PASS WITH LIMITATIONS** — all five decision mappings, four audit reconciliations, the exact proration semantics, the `ILeavePolicyService` contract, ownership inventory, sequence, and test list are evidence-backed with file:line references; limitations are the static-only method and the W1 §2.11 hand-off/`NewEntitlementAsOfRecalculationDate` clarifications recorded in §8/§11.

**Explicit confirmation: NO IMPLEMENTATION, NO SOURCE/DTO/ENTITY/SERVICE/CONTROLLER/VALIDATOR/CONFIG/MIGRATION/SCHEMA/TEST/DOCUMENTATION/TODO.md MODIFICATIONS, NO BUILD, NO TEST EXECUTION, NO MIGRATION/SEEDER/DB OPERATION, NO APPLICATION STARTUP, NO GIT OPERATIONS. This report file is the only artifact created by this agent.**
