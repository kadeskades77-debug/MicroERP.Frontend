# Leave Policy & Special Leave Workflow — Backend Architecture Audit (Agent 3)

**Scope:** Special Leave creation and validation workflow end-to-end (creation, validation, approval, rejection, balance interaction, duration enforcement), plus leakage of Special types through the general EmployeeLeaves endpoint.
**Repository audited:** `C:\Users\Hashem\source\repos\Micro ERP` (backend). Solution `Micro ERP.sln` projects: `Micro ERP` (host), `MicroERP.Domin`, `MicroERP.Application`, `MicroERP.Infrastructure`, `MicroERP.Persistence`, `Tests\MicroERP.SelfServiceTests`. (`MicroERP.API` is an unreferenced WeatherForecast template — not in the solution; contains no leave code.)
**Mode:** READ-ONLY audit. No code, config, DTO, entity, validator, DI, schema, seeder, TODO.md, or documentation was modified. No builds/tests/migrations/seeders/git operations/application starts/endpoint calls were performed. This file is the only artifact created.

**Label legend (used throughout):**
- **[Verified current implementation]** — behavior proven by static reading of current source (confirmed unless marked potential).
- **[Approved product decision]** — reference decision from the approved product spec (audit baseline, NOT necessarily implemented).
- [Intended architecture] — target architecture from the approved decisions.
- [Unresolved decision] — open question that blocks or constrains safe implementation.
- [Recommended change] — recommendation only; NOT implemented by this audit.
- [Requires further investigation] — needs runtime/DB/product confirmation beyond this read-only pass.

Status tags on findings: **Confirmed** (directly evidenced in code) / **Potential** (statically derivable outcome, not runtime-executed).

---

## 1. Inventory — all relevant leave artifacts

### 1.1 Controllers / endpoints

| # | Endpoint | File : lines | Notes |
|---|---|---|---|
| E1 | `POST api/special-leaves` (Create) | `Micro ERP\Controllers\EmployeeLeave\EmployeeSpecialLeavesController.cs:28-42` | Policy `HRPermissions.EmployeeSpecialLeave.Create`; params: `employeeId` (query), `CreateSpecialLeaveDto` (body) |
| E2 | `GET api/special-leaves` / `GET api/special-leaves/{id}` | same file `:46-76` | read-only queries |
| E3 | `PUT api/special-leaves/{id}/cancel` | same file `:81-92` | Policy `...EmployeeSpecialLeave.Cancel` |
| E4 | `GET api/special-leave-reports` (+ `/summary`, 4 export routes) | `Micro ERP\Controllers\EmployeeLeave\EmployeeSpecialLeaveReportsController.cs:41-156` | read-only reports/exports |
| E5 | `POST api/employees/leaves` (general create — **Special-type leak path**) | `Micro ERP\Controllers\EmployeeLeave\EmployeeLeavesController.cs:41-59` | Policy `HRPermissions.EmployeeLeave.Create` |
| E6 | `PUT/DELETE api/employee-leaves/{id}` | same file `:79-105` | update/delete pending general leaves |
| E7 | `POST api/employee-leaves/{id}/approve` / `/reject` | same file `:110-148` | general-leave approval workflow |
| E8 | `POST api/employees/{employeeId}/{id}/cancel` | same file `:151-169` | general-leave cancel |
| E9 | `api/leave-policies` CRUD | `Micro ERP\Controllers\EmployeeLeave\LeavePolicyController.cs:9-102` | policy management |
| E10 | `api/leave-balances*` CRUD + reports | `EmployeeLeaveBalancesController.cs`, `LeaveBalanceReportsController.cs` | balance management |
| E11 | `POST api/employee-leave/{leaveId}` attachments (also for special leaves via `EmployeeSpecialLeaveId`) | `Micro ERP\Controllers\EmployeeLeave\LeaveAttachmentsController.cs:47-52` | uses `EmployeeSpecialLeave.Create` permission |

**[Verified current implementation] Confirmed** — There is **no** approve/reject endpoint, no update endpoint, and no Pending→Approved transition for Special Leaves. The only mutating operations are Create (E1) and Cancel (E3).

### 1.2 DTOs / Validators / Services / Entities

| Artifact | Path | Key lines |
|---|---|---|
| `CreateSpecialLeaveDto` (Type, StartDate, Reason — **no duration field**) | `Application\Features\Leaves\EmployeeSpecialLeaves\DTOs\CreateSpecialLeaveDto.cs` | `:5-13` |
| `CreateSpecialLeaveDtoValidator` (3-type allowlist) | `Application\Features\Leaves\EmployeeSpecialLeaves\Validators\CreateSpecialLeaveValidator.cs` | `:12-25` |
| `IEmployeeSpecialLeaveService` (CreateAsync, CancelAsync only) | `...\Interfaces\IEmployeeSpecialLeaveService.cs` | `:6-17` |
| `EmployeeSpecialLeaveService` (the only writer of special leaves) | `Application\Features\Leaves\EmployeeSpecialLeaves\Services\EmployeeSpecialLeaveService.cs` | full file, 528 lines |
| `RejectSpecialLeaveDto` (**orphan — referenced nowhere**) | `...\DTOs\RejectSpecialLeaveDto.cs` | `:3-6` |
| `SpecialLeaveDto`, `SpecialLeaveSummaryDto`, `SpecialLeaveReportDto`, `SpecialLeaveReportFilterDto` | `...\DTOs\` | read-only projections |
| Entity `EmployeeSpecialLeave` | `Domin\Entities\EmployeeLeaves\EmployeeSpecialLeave.cs` | `:7-46` (TotalDays `:23`, Status `:28`, approval/rejection audit fields `:31-41`) |
| Enum `SpecialLeaveType` (Maternity=5, Paternity=6, BereavementFirstDegree=7, BereavementSecondDegree=8, Marriage=9) | `Domin\Enums\SpecialLeaveType.cs` | `:3-14` |
| Enum `SpecialLeaveStatus` (Pending=1, Approved=2, Rejected=3, Cancelled=4) | `Domin\Enums\SpecialLeaveStatus.cs` | `:3-12` |
| Enum `LeaveType` (**contains the same 5 special values** 5–9) | `Domin\Enums\LeaveType.cs` | `:15-23` |
| EF config (non-unique index EmployeeId+Type+Status) | `MicroERP.Persistence\Configurations\EmployeeSpecialLeaveConfiguration.cs` | `:16-58` |
| Mapping | `Application\Common\Mappings\EmployeeSpecialLeaveMapping.cs` | `:9-59` |
| Queries | `MicroERP.Persistence\Queries\EmployeeSpecialLeaveQueries.cs` | `:20-57` |
| Report queries | `MicroERP.Persistence\Queries\EmployeeSpecialLeaveReportQueries.cs` | `:24-142` |
| General path: `EmployeeLeaveService` | `Application\Features\Leaves\EmployeeLeaves\Services\EmployeeLeaveService.cs` | 1609 lines (see §3) |
| General DTOs/validators | `CreateLeaveDto.cs`, `CreateLeaveDtoValidator.cs`, `UpdateLeaveDto.cs`, `UpdateLeaveDtoValidator.cs` | see §6 |
| Policy: `LeavePolicy` entity | `Domin\Entities\Policies\LeavePolicy.cs` | `:6-18` |
| Policy seeder values | `MicroERP.Persistence\Seed\LeavePolicySeeder.cs` | `:85-172` |
| Policy service/DTOs/validators | `Application\Features\Leaves\LeavePolicies\` | see §9 |
| Balance generator | `Application\Features\Leaves\EmployeeLeaveBalances\Services\LeaveBalanceGeneratorService.cs` | `:21-141` |
| Permissions | `Application\Authorization\Permissions\HRPermissions.cs:96-107`; `Application\Authorization\Providers\HRDefinitionProvider.cs:65-75, 389-414` | see §7.4 |
| Migration (table + policy seeds −7/−8/−9) | `MicroERP.Persistence\Migrations\20260720000520_AddEmployeeSpecialLeaves.cs` | `:16-73` |
| Migration (policy seeds −5 Maternity, −6 Paternity) | `MicroERP.Persistence\Migrations\20260719215637_AddLeavePolicyRequiresBalance.cs` | `:51-58` |

---

## 2. Verified end-to-end flow — dedicated Special Leave creation (E1)

**Method-by-method trace (all paths relative to backend root):**

1. **`EmployeeSpecialLeavesController.Create(int employeeId, CreateSpecialLeaveDto dto, ...)`** — `Micro ERP\Controllers\EmployeeLeave\EmployeeSpecialLeavesController.cs:30-42`
   - `[Authorize(Policy = HRPermissions.EmployeeSpecialLeave.Create)]` `:29`.
   - Calls `_service.CreateAsync(employeeId, User.GetUserId(), dto, ct)` `:34-38`, returns `Ok(result)` `:41` — **even `Result.Failure` returns HTTP 200** with a failure payload (both controllers; behavior noted, not judged).

2. **`EmployeeSpecialLeaveService.CreateAsync(...)`** — `Application\Features\Leaves\EmployeeSpecialLeaves\Services\EmployeeSpecialLeaveService.cs:35-224`
   - **Type guard** `:41-45`: `Enum.IsDefined(typeof(SpecialLeaveType), dto.Type)` → failure `"Invalid special leave type."` Accepts **all five** enum values (5–9).
   - **Employee existence** `:48-59`.
   - **Policy lookup** `:63-75`: `_context.LeavePolicies.FirstOrDefaultAsync(x => x.LeaveType == (LeaveType)dto.Type)` — explicit cast `SpecialLeaveType → LeaveType` works because values coincide (5–9). **No `IsActive` filter** (see §8). Failure message `"Leave policy not found"` `:71-75`.
   - **Marriage once-only rule** `:85-102`: for `SpecialLeaveType.Marriage`, rejects if any prior record with `Type == Marriage && Status != Cancelled` exists → `"Marriage leave can only be granted once during employment."`
   - **Duration calculation** `:111-130` — see §3.
   - **Overlap check** `:131-140` via `HasOverlappingSpecialLeaveAsync` `:345-360`: only against `EmployeeSpecialLeaves` rows with `Status == Approved` (Pending/Rejected unreachable, see §7.3). **Does not check general `EmployeeLeaves`** (asymmetric — see §6.4).
   - **Entity construction** `:147-169`: `StartDate = dto.StartDate`, `EndDate`/`TotalDays` from calculator, `Status = SpecialLeaveStatus.Approved` **hardcoded at `:163`** (comment `// حسب تصميمك الحالي` = "according to your current design"), `ApprovedByUserId = userId` `:166`, `ApprovedOn = DateTime.UtcNow` `:168`. **No Pending state, no separate approver — the creator is recorded as approver.**
   - **Persist** `_context.EmployeeSpecialLeaves.Add(leave)` `:173` + `SaveChangesAsync` `:177-178`.
   - **Balance side-effect** `RestoreOverlappingLeaveBalancesAsync(...)` `:180-184` + second save `:186` — see §4.
   - **Notification** (best-effort, catch-all) `:188-212`.
   - **Return** mapped DTO via `IEmployeeSpecialLeaveQueries.GetByIdAsync` `:215-223`.
   - **No audit log** (contrast: general path logs via `IAuditService`, `EmployeeLeaveService.cs:493-507`).

3. **Persistence** — table `EmployeeSpecialLeaves`, schema per `MicroERP.Persistence\Migrations\20260720000520_AddEmployeeSpecialLeaves.cs:16-63` (`TotalDays int :26`, `Status int :29`, `IsActive/IsDeleted :39-40`); global soft-delete query filter applied to all `BaseEntity` types in `MicroERP.Persistence\Context\ApplicationDbContext.cs:46-70`.

**Cancel flow — `EmployeeSpecialLeaveService.CancelAsync`** `:227-296`:
- Load row `:233-236`; only `Status == Approved` cancellable `:244-248`.
- `ReApplyOverlappingLeaveBalancesAsync` `:249-253` + save `:255` (see §4).
- `Status = Cancelled` `:257`, `ModifiedBy/ModifiedOn` `:259-261`, save `:263`.
- Notification `:265-289`, return DTO `:291-295`. **No duration re-validation on cancel** (none needed today because duration is stored, never recomputed).

**Approval / rejection — [Verified current implementation] Confirmed — does not exist for Special Leave.**
- `SpecialLeaveStatus.Pending` and `.Rejected` are referenced **only** in read-side code: `MicroERP.Persistence\Queries\EmployeeSpecialLeaveReportQueries.cs:117,125` (summary counts, will always be 0), `Application\...\Services\SpecialLeavePdfService.cs:612`, `SpecialLeaveExcelExportService.cs:135,141`. No service ever assigns them.
- `RejectSpecialLeaveDto` (`...\DTOs\RejectSpecialLeaveDto.cs:3-6`) has **zero references** repo-wide (grep confirmed) — orphan DTO.
- Approve/Reject **permissions exist and are seeded but unused by any endpoint**: `HRPermissions.EmployeeSpecialLeaveApproval.Approve/Reject` (`Application\Authorization\Permissions\HRPermissions.cs:103-107`), defined in `HRDefinitionProvider.cs:404-414`, group registered at `:71-75`. Grep shows no controller/action consuming them. **Why it matters:** the approval workflow was designed (permissions + enum statuses + entity rejection fields `EmployeeSpecialLeave.cs:37-41`) but never wired. Status: **Confirmed** (static); product intent requires confirmation — [Unresolved decision] U-NEW-1.

---

## 3. Where duration is calculated, and the exact location of duration validation

### 3.1 Dedicated Special Leave path — duration is *derived*, never *validated*

**[Verified current implementation] Confirmed** — `EmployeeSpecialLeaveService.cs:111-130`:

```csharp
// :117-123  Marriage branch
(endDate, totalDays) = CalculateMarriageLeavePeriod(startDate, policy.MaximumDaysPerYear);
// :124-130  every other type (BereavementFirst/Second, Maternity, Paternity)
(endDate, totalDays) = CalculateBereavementLeavePeriod(startDate, policy.MaximumDaysPerYear);
```

- **The user cannot request a duration** — `CreateSpecialLeaveDto` has only `Type`, `StartDate`, `Reason` (`CreateSpecialLeaveDto.cs:5-13`). `EndDate`/`TotalDays` are computed server-side.
- **Calculator bodies** — `CalculateBereavementLeavePeriod` `:301-321` and `CalculateMarriageLeavePeriod` `:323-343` are **byte-for-byte identical logic**: `policyDays <= 0 → (startDate, 0)`; otherwise `totalDays = policyDays; endDate = startDate.AddDays(totalDays - 1)`.
- **Duration unit = CALENDAR days.** No Friday/holiday/weekend exclusion anywhere in this path. (Contrast §5.)
- **"Maximum allowed duration" is enforced only by construction**: `TotalDays` is set *equal to* the policy value, so a dedicated-path request can never *exceed* it — but it can never be *less* either, and the field used is `MaximumDaysPerYear`, not `MaximumDaysPerRequest`.

**Exact answer to "where is maximum allowed duration validated":**
- Dedicated path: **no explicit validation call exists**. Implicit enforcement at `EmployeeSpecialLeaveService.cs:117-130` + `:301-343` (duration := `policy.MaximumDaysPerYear`).
- The only **explicit** max-duration check in the entire codebase is on the **general** path: `EmployeeLeaveService.cs:449-455`:

```csharp
if (!policy.RequiresBalance &&
    policy.MaximumDaysPerYear > 0 &&
    totalDays > policy.MaximumDaysPerYear)
    return Result<LeaveDto>.Failure(
        $"Maximum allowed days for {dto.LeaveType} is {policy.MaximumDaysPerYear}");
```

### 3.2 `MaximumDaysPerRequest` — does not exist

**[Verified current implementation] Confirmed** — repo-wide grep for `MaximumDaysPerRequest` = **0 matches**. `LeavePolicy` entity (`Domin\Entities\Policies\LeavePolicy.cs:6-18`) contains only: `LeaveType`, `DaysPerMonth`, `MaximumDaysPerYear`, `AllowNegativeBalance`, `MaxNegativeDays`, `RequiresBalance` (+ `IsActive`/`IsDeleted` from `Domin\Common\BaseEntity.cs:15-17`).

**[Approved product decision]** — Special duration validation MUST use `MaximumDaysPerRequest` (required, non-negative integer, zero valid), NOT `MaximumDaysPerYear`.
**[Intended architecture]** — per-type `MaximumDaysPerRequest` on Leave Policy records; Special requests use it for validation and never touch an annual balance.
**Gap status: Confirmed violation of the approved decision** (see Gap G1, §10).

---

## 4. Current balance interaction

**[Verified current implementation] Confirmed** — Special Leave **does not consume a balance for itself**, but it **does mutate other leave types' balances** through a "restore/re-apply" mechanism that has no counterpart in the approved decisions.

### 4.1 No self-consumption

- `EmployeeSpecialLeaveService` injects only `IApplicationDbContext`, `IEmployeeSpecialLeaveQueries`, `IFileStorageService`, `INotificationService` (`:16-31`) — **no `IEmployeeLeaveBalanceService`**. It touches balances only via raw `_context.EmployeeLeaveBalances`.
- All five special policies are seeded `RequiresBalance = false` (`LeavePolicySeeder.cs:99,117,135,153,171`; migrations `20260720000520...:70-72` and `20260719215637...:56-57`).
- `LeaveBalanceGeneratorService.GenerateForEmployeeAsync` skips `!policy.RequiresBalance` policies (`LeaveBalanceGeneratorService.cs:51-52`) → **no `EmployeeLeaveBalances` row is ever generated for the five special types** (given seeded flags).
- **Why it matters:** matches [Approved product decision] "Special requests must NOT consume an annual balance" for the *special record itself*. Status: **Confirmed compliant** (given current policy flags).

### 4.2 Create-time balance mutation of *overlapping general leaves* — `RestoreOverlappingLeaveBalancesAsync` (`EmployeeSpecialLeaveService.cs:362-450`)

For every **Approved** `EmployeeLeave` overlapping `[startDate, endDate]` (`:368-375`):
- Annual-type leave: `balance.UsedDays -= leave.TotalDays` clamped ≥0 (`:381-400`) — **uses the general leave's FULL `TotalDays`, not the prorated overlap window** (a 1-day overlap refunds all 30 days of an annual leave).
- `leave.SickDays > 0` → Sick balance `-= SickDays` clamp ≥0 (`:404-422`).
- `leave.EmergencyDays > 0` → Emergency balance `-= EmergencyDays` clamp ≥0 (`:426-444`).
- **Missing branch:** when `LeaveType == Sick` and `leave.AnnualDays > 0` (sick overflow consumed Annual at approval — `EmployeeLeaveService.cs:958-978`), **Annual is NOT refunded here** (`:381` guards on `LeaveType == Annual` only). Comment at `:448` only covers Unpaid.
- Runs **after** the special leave is saved (`:180-186`), outside any transaction (special path has no `BeginTransaction`; contrast general approve `EmployeeLeaveService.cs:887-889`).

### 4.3 Cancel-time re-application — `ReApplyOverlappingLeaveBalancesAsync` (`:453-527`)

Mirror operation: `UsedDays += leave.TotalDays` / `+= SickDays` / `+= EmergencyDays` with **no clamping** (`:485, 504, 523`), and the **same missing Sick→`AnnualDays` branch** (`:472` guards `LeaveType == Annual` only).

**[Verified current implementation] Potential (data-dependent, statically derived)** — asymmetry: restore clamps at 0 (`:397-398`), re-apply does not. If `UsedDays < leave.TotalDays` at create time (e.g., a prior cancel already partially restored), create clamps to 0, cancel adds back the full amount → **`UsedDays` inflation above what was ever consumed**. Likewise, two overlapping special leaves each refund the same general leave; cancelling only one re-charges it fully.

**Why it matters:** [Approved product decision] says Special must not consume an annual balance; current code *credits/debits* Annual/Sick/Emergency balances of unrelated general leaves as a side effect of special create/cancel. Whether this "overlap refund" behavior is intended product behavior is **not documented in the approved decisions** → [Unresolved decision] U-NEW-2. Status: mechanism **Confirmed**; correctness intent **Requires further investigation**.

### 4.4 General-path balance behavior for special types (leak path, §6.1)

- Create: special types with `RequiresBalance=false` fall into the `!policy.RequiresBalance` branch `EmployeeLeaveService.cs:196-202` → `unpaidDays = totalDays` **only when `LeaveType == Unpaid`**; for Maternity/Paternity/Bereavement/Marriage **all day-split counters stay 0** (`:176-183`).
- Approve (`:865-1066`): consumes balances only from `SickDays/EmergencyDays/AnnualDays` (`:898-979`) → **zero consumption for special-type general leaves** (their splits are 0). Unpaid comment at `:983-986`.
- Cancel (`:1185-1404`): restores only from those splits → nothing to restore.
- **Confirmed:** general-path special-type leaves also do not consume balances — but they *do* occupy `EmployeeLeaves` rows with a Pending→Approved workflow, bypassing all special rules (§6.1).

---

## 5. Weekends, holidays, working days — current semantics (documented, no proposals)

**[Verified current implementation] Confirmed** — two *different* duration semantics coexist:

| Path | Function | Semantics | Evidence |
|---|---|---|---|
| General leave (`EmployeeLeaves`) | `EmployeeLeaveService.CalculateLeaveDaysAsync` | **Working days**: iterates each date, **excludes Fridays only** (`:1479-1480`), excludes dates inside stored `Holidays` ranges (`:1485-1490`), excludes dates covered by **Approved** `EmployeeSpecialLeaves` (`:1494-1500`). **Saturday/Sunday are NOT excluded.** Zero working days → failure `"Selected period contains only weekends or holidays."` (`:155-159`). | `EmployeeLeaveService.cs:1444-1510` |
| General leave, per-year split (Annual approve/cancel) | `CalculateLeaveDaysByYearAsync` | identical rules (Friday + holidays + approved special) | `:1512-1586` |
| **Special leave (dedicated)** | `CalculateBereavementLeavePeriod` / `CalculateMarriageLeavePeriod` | **Calendar days**: `startDate + policyDays - 1`; **no Friday, no holiday, no special-leave exclusion** | `EmployeeSpecialLeaveService.cs:301-343` |

**Cross-effects (Confirmed):**
- A special leave's `TotalDays` **counts Fridays and holidays**; a general leave covering the same dates **excludes** them → same absence produces different numbers depending on endpoint.
- General leaves created *after* an approved special leave shrink by the special days (`:1494-1500`) — potentially to 0 (misleading failure message, since the cause is special overlap, not weekends).
- General leaves created *before* a special leave keep their stored `TotalDays` (never recomputed on special create; `Restore...` adjusts balances, not `TotalDays`) → stored durations can double-count overlapping days across the two tables.
- Attendance side reads both tables: `AttendanceCalculator.cs:41-48` checks special-leave overlap **without** `Status == Approved` filter (documented as a known production divergence in `docs\ATTENDANCE-DEMO-SEEDER-PLAN.md:310,512`); `AttendanceAbsentService` and the (removed) demo planner used Approved-only semantics (plan §12 `:306-309`). [Requires further investigation] — out of this workflow's control but a consumer dependency.

---

## 6. The general EmployeeLeaves path — Special-type leakage & bypasses

### 6.1 Leak: Special types accepted by `POST api/employees/leaves`

**[Verified current implementation] Confirmed** — `EmployeeLeavesController.Create` (`:41-59`) → `EmployeeLeaveService.CreateAsync` (`:97-572`):
- `CreateLeaveDto.LeaveType` is the full `LeaveType` enum (`CreateLeaveDto.cs:7`) — values 5–9 (Maternity…Marriage) are members (`LeaveType.cs:15-23`).
- **No type allowlist anywhere in `CreateAsync`** — only date order (`:102-104`), employee existence (`:121-129`), general-leave overlap (`:133-142` via `EmployeeLeaveQueries.HasOverlappingLeaveAsync` `EmployeeLeaveQueries.cs:55-78` — checks **only `EmployeeLeaves`**, not special leaves), day calc (`:146-151`), policy existence (`:163-172`), balance branches (`:196-446`), max check for no-balance types (`:449-455`).
- Result: a special type can be created as a regular `EmployeeLeave` with `Status = Pending` (`:481`), then approved via E7 — **bypassing**: the dedicated service's Marriage once-only rule, the special-vs-special overlap check, and the direct-Approved design; and receiving *working-day* (not calendar-day) duration.

**Why it matters:** [Approved product decision] — "Special is a **business classification, not a LeaveType enum value**"; [Intended architecture] — Special handled through Leave Policy records with its own rule set. Current `LeaveType` enum *contains* the special values and the general endpoint happily serves them. Status: **Confirmed**.

### 6.2 Bypass: `PUT api/employee-leaves/{id}` has zero duration/policy validation

**[Verified current implementation] Confirmed** — `EmployeeLeaveService.UpdateAsync` (`:577-806`):
- Allows changing `LeaveType` (incl. to 5–9) at `:626-627`, dates at `:631-637`.
- Recomputes `TotalDays` (`:646-652`) and re-checks zero-days (`:656-660`), redistributes day-splits **only when `LeaveType == Sick`** (`:672-772`).
- **No policy lookup, no `MaximumDaysPerYear` check, no balance-sufficiency re-check** — the max-duration rule exists only in `CreateAsync:449-455`.
- `UpdateLeaveDtoValidator` (`UpdateLeaveDtoValidator.cs:10-27`) has no duration rules (and, per §6.4, never executes anyway).
- **Why it matters:** the single explicit duration guard in the codebase can be sidestepped by create-then-update. Status: **Confirmed** (static); exploitability **Potential** (requires `HR.EmployeeLeave.Update` permission).

### 6.3 Bypass surface summary (question 12)

| Path | Validation applied to Special types |
|---|---|
| Dedicated `POST api/special-leaves` | Enum.IsDefined; employee; policy exists; Marriage once-only; special overlap; duration := `MaximumDaysPerYear` (calendar) |
| General `POST api/employees/leaves` | date order; general overlap; policy exists; **max = `MaximumDaysPerYear` in working days** (`:449-455`, only if `RequiresBalance=false` and `MaximumDaysPerYear>0`); **no special rules** |
| General `PUT api/employee-leaves/{id}` | date order only — **no max check at all** |
| Direct DB / other writers | none found: repo-wide grep `new EmployeeSpecialLeave` / `EmployeeSpecialLeaves.Add` matches only `EmployeeSpecialLeaveService.cs:147,173` — **Confirmed single writer for the special table** |

### 6.4 Overlap asymmetry (Confirmed)

- Dedicated create checks **special vs special** only (`:131-140`, `:345-360`).
- General create checks **general vs general** only (`EmployeeLeaveQueries.cs:55-78`).
- Consequence: a special leave and a general leave may coexist over the same dates; only the general leave's *day count* compensates (and only if the special leave existed first — §5).

### 6.5 Validators never execute — [Requires further investigation] (statically Confirmed)

**[Verified current implementation] Confirmed (static)** —
- Validators are registered: `Application\DependencyInjection.cs:105` `services.AddValidatorsFromAssembly(Assembly.GetExecutingAssembly())`.
- **No auto-validation is enabled anywhere**: repo-wide grep for `AddFluentValidation|AutoValidate|AddFluentValidationAutoValidation|ValidatorOptions` = 0 matches; `Micro ERP\Program.cs` (551 lines) contains no FluentValidation wiring — only `AddControllers()` (`:275`, `:371-377`).
- **No manual invocation in the leave feature**: grep `IValidator<` / `Validate(` under `Application\Features\Leaves` = 0 matches (other features — Tickets, Payroll, Loans, AttendanceCorrection — *do* inject `IValidator<T>` and call it; the leave features do not).
- Resolved package: `FluentValidation.AspNetCore 8.6.3` (`Micro ERP\obj\project.assets.json`) — in this version automatic MVC validation requires an explicit `AddFluentValidation(...)`/auto-validation registration, which is absent.
- Therefore **`CreateSpecialLeaveDtoValidator`, `CreateLeaveDtoValidator`, `UpdateLeaveDtoValidator`, `RejectLeaveDtoValidator`, and all LeavePolicy/LeaveBalance validators are dead code in the request pipeline** — the *service-level* checks (§2, §6.1) are what actually run.
- **Why it matters:** (a) the 3-type allowlist in `CreateSpecialLeaveValidator.cs:12-25` does **not** block Maternity/Paternity today — `Enum.IsDefined` at `EmployeeSpecialLeaveService.cs:41` accepts all five; (b) if auto-validation is ever switched on without fixing the allowlist, Maternity/Paternity creation would start failing — a latent behavior change; (c) `Reason` has no enforced 500-char limit on these paths (DB `nvarchar(500)` config `EmployeeSpecialLeaveConfiguration.cs:30-31` would throw at save → 500 via `ExceptionMiddleware`).
- Runtime confirmation was not performed (audit constraint) → tag **Potential** for the runtime aspect.

---

## 7. Current behavior per Special type (all five)

### 7.1 Type-by-type table

Policy seed values from `MicroERP.Persistence\Seed\LeavePolicySeeder.cs` (mirrored in migrations `20260720000520...:65-73` for −7/−8/−9 and `20260719215637...:51-58` for −5/−6).

| Type | Enum value | Dedicated endpoint accepts? | `CreateSpecialLeaveDtoValidator` (dead) | Policy `MaximumDaysPerYear` | Policy `RequiresBalance` | Dedicated duration (calendar days) | General-path max check (working days) | Special rules |
|---|---|---|---|---|---|---|---|---|
| **BereavementFirstDegree** | 7 | Yes (`Enum.IsDefined` `:41-45`) | ✅ allowed (`:22-24`) | **7** (`:127`) | false (`:135`) | 7 days via `CalculateBereavementLeavePeriod` (`:126-130`) | rejects >7 (`:449-455`) | overlap check |
| **BereavementSecondDegree** | 8 | Yes | ✅ allowed | **3** (`:145`) | false (`:153`) | 3 days (`:126-130`) | rejects >3 | overlap check |
| **Marriage** | 9 | Yes | ✅ allowed | **30** (`:163`) | false (`:171`) | 30 days via `CalculateMarriageLeavePeriod` (`:117-123`) — **identical body to bereavement calc** | rejects >30 | **once-ever** (`:85-102`, `Status != Cancelled`); overlap check |
| **Maternity** | 5 | Yes (service accepts) | ❌ **blocked by dead validator** (`:15, :22-24` list only 3 types) | **60** (`:91`) | false (`:99`) | 60 days via the *bereavement* branch (`:124-130`) | rejects >60 | overlap check |
| **Paternity** | 6 | Yes (service accepts) | ❌ **blocked by dead validator** | **5** (`:109`) | false (`:117`) | 5 days via bereavement branch (`:124-130`) | rejects >5 | overlap check |

Additional per-type notes (all **Confirmed**):
- **No per-type conditionals exist** in the dedicated service other than Marriage (`:85-102`) and the Marriage-vs-rest calculator split (`:117-130`) — which is functionally a no-op since both calculators are identical (`:301-343`).
- **No hardcoded duration numbers** exist for special types; all durations come from `LeavePolicy.MaximumDaysPerYear` rows.
- **Maternity/Paternity are not distinguished from Bereavement** anywhere in logic, duration, or validation.
- `policy.MaximumDaysPerYear <= 0` → calculator returns `(startDate, 0)` (`:306-307`, `:328-329`) → a **0-day Approved record** is created (no failure). [Approved product decision] says zero-valued `MaximumDaysPerRequest` is valid, but the current field/semantics differ (G1).
- The dead validator's error text (`CreateSpecialLeaveValidator.cs:15`) also disagrees with its own code: message says `BereavementFirstDegree, BereavementSecondDegree, Marriage` — consistent with `:22-24`, but inconsistent with the approved 5-type set.

### 7.2 Special vs other no-balance types (Unpaid, Emergency) — question 7

**[Verified current implementation] Confirmed — NOT distinguished on the general path; distinguished by table on the dedicated path.**

- **Dedicated path** can only produce the 5 `SpecialLeaveType` values (separate DTO/entity/table). Unpaid/Emergency cannot be created there.
- **General path treats all `RequiresBalance=false` types identically**: one branch for the no-balance split (`EmployeeLeaveService.cs:196-202`) and one max check (`:449-455`) covering Unpaid + all five special types together.
  - Unpaid: `unpaidDays = totalDays` (`:198-201`); seeded `MaximumDaysPerYear = 0` (`LeavePolicySeeder.cs:73`) → max check **disabled** for Unpaid (`policy.MaximumDaysPerYear > 0` fails).
  - Special types: `unpaidDays = 0` and all other splits 0 → the leave carries only `TotalDays`.
- Emergency (`RequiresBalance=true`, `LeavePolicySeeder.cs:63`) takes the balance branch (`:343-396`): requires Emergency remaining **and** Annual remaining coverage (`:362-391`) — an *extra* undocumented coupling; no max check runs for it (`:449` requires `!RequiresBalance`).
- The only special-specific behaviors anywhere: Marriage once-only (dedicated `:85-102`) and approved-special-day exclusion in general day counting (`:1494-1500`).
- **Why it matters:** [Approved product decision] "Not every no-balance type is Special" — but the code has **no classification mechanism** (no `IsSpecial`/`LeaveCategory` usage in these flows; `Domin\Enums\LeaveCategory.cs` exists but is not referenced by the leave services). Status: **Confirmed gap** (G7).

### 7.3 Status workflow reality

`SpecialLeaveStatus` has 4 values; reachable set today = **{Approved, Cancelled}** (created Approved `:163`; cancel → Cancelled `:257`). Pending/Rejected are read-only ghosts (§2). [Unresolved decision] U-NEW-1: is auto-approval the intended design, or is the unwired approval workflow (permissions `HRPermissions.cs:103-107`, entity rejection fields) the intended design?

---

## 8. Inactive policies (`LeavePolicy.IsActive = false`) — question 13

**[Verified current implementation] Confirmed — creation consults LeavePolicy but ignores `IsActive`.**
- `EmployeeSpecialLeaveService.CreateAsync` policy query `:63-67` filters **only** `LeaveType` — no `IsActive`, no `IsDeleted`.
- `LeavePolicy` inherits `IsActive` (`BaseEntity.cs:15`, default `true`; migration column present — `20260718225752_SeedLeavePolicies.cs:30` and seed data sets `IsActive = true`).
- `IsDeleted=false` **is** enforced implicitly by the global query filter (`ApplicationDbContext.cs:46-70`), so a soft-deleted policy behaves as missing → `"Leave policy not found"` (`:71-75`). A hard-deleted row (`LeavePolicyService.DeleteAsync:145-166` uses `Remove` = physical delete) does the same.
- **No code reads or writes `LeavePolicy.IsActive` anywhere** — repo grep `policy.IsActive` / `LeavePolicies.*IsActive` = 0 matches. `LeavePolicyService.CreateAsync/UpdateAsync` never set it (`LeavePolicyService.cs:60-141`).
- General path likewise ignores `IsActive` (`EmployeeLeaveService.cs:163-166`), as does the balance generator (`LeaveBalanceGeneratorService.cs:43-45`).
- **Why it matters:** an admin "deactivating" a policy via any future/DB-level `IsActive=false` would have **zero effect** on special leave creation — the inactive policy would still grant up to its `MaximumDaysPerYear`. Whether deactivation is even an intended feature is [Unresolved decision] U-NEW-3. Status: behavior **Confirmed**; intent **Requires further investigation**.

---

## 9. Leave Policy dependencies (question: dependencies on Leave Policy & Leave Balance Service)

### 9.1 LeavePolicy consumers in scope

| Consumer | Location | Fields read | IsActive? |
|---|---|---|---|
| Dedicated special create | `EmployeeSpecialLeaveService.cs:63-75, 117-130` | `LeaveType` (lookup), `MaximumDaysPerYear` (duration) | No |
| General leave create | `EmployeeLeaveService.cs:163-172, 196-455` | `RequiresBalance`, `MaximumDaysPerYear`, `AllowNegativeBalance`, `MaxNegativeDays`, day-split logic | No |
| General leave approve/cancel | `EmployeeLeaveService.cs:865-1404` | (none directly — uses stored splits) | n/a |
| Balance generation | `LeaveBalanceGeneratorService.cs:43-118` | `RequiresBalance`, `MaximumDaysPerYear`, `DaysPerMonth` | No |
| Policy CRUD API | `LeavePolicyService.cs` + `LeavePolicyController.cs` | full row incl. **user-settable `RequiresBalance`** (`CreateLeavePolicyDto.cs:22`, assigned `LeavePolicyService.cs:86, 132-133`) | n/a |

**[Approved product decision]** — `RequiresBalance` must be **derived from `LeaveType`, not user-editable**; negative-balance fields only for Annual/Sick.
**[Verified current implementation] Confirmed gap (G4/G5):** `CreateLeavePolicyDto`/`UpdateLeavePolicyDto` expose `RequiresBalance`, `AllowNegativeBalance`, `MaxNegativeDays` for **every** type with only generic numeric guards (`CreateLeavePolicyDtoValidator.cs:11-36`: `IsInEnum`, `DaysPerMonth ≥ 0`, `MaximumDaysPerYear ≥ 0`, `MaxNegativeDays ≥ 0`, and `MaxNegativeDays > 0` when negatives allowed). No per-type rules, no `RequiresBalance` derivation, no Special-type protection. An admin can flip Maternity to `RequiresBalance=true` — which, combined with `EmployeeLeaveService`'s branch structure, yields: balance rows generated for Maternity (generator no longer skips it), but create hits neither the Sick/Emergency/Annual branches (`:217-444`) nor the `!RequiresBalance` max check (`:449`) → **an unlimited, unvalidated special leave** (Potential outcome, static derivation).

### 9.2 Leave Balance Service dependencies

- Dedicated special service: **no service dependency**; raw `_context.EmployeeLeaveBalances` in `Restore...` (`:384-444`) and `ReApply...` (`:474-524`).
- General service: `IEmployeeLeaveBalanceService` is *not* injected either; it uses `GetBalanceAsync` (`:1409-1441`, with lazy `ILeaveBalanceGenerator.GenerateForEmployeeAsync` fallback `:1424-1435`) and direct balance mutation on approve/cancel.
- `IEmployeeLeaveBalanceService` (manual CRUD, `EmployeeLeaveBalancesController`) can create/adjust balances for **any** `LeaveType` including special values — [Requires further investigation]: whether the API validates type (not inspected in depth; out of the creation-path core).

---

## 10. Gaps against approved Special Leave rules

Legend: **[Approved product decision]** = baseline; status = how current code compares.

| ID | Approved decision | Current behavior (evidence) | Status |
|---|---|---|---|
| **G1** | Special duration validation MUST use `MaximumDaysPerRequest`, NOT `MaximumDaysPerYear` | `MaximumDaysPerRequest` **does not exist** (grep 0; `LeavePolicy.cs:6-18`). Dedicated duration derived from `policy.MaximumDaysPerYear` (`EmployeeSpecialLeaveService.cs:122,129`); general max check uses `MaximumDaysPerYear` (`EmployeeLeaveService.cs:449-455`) | **VIOLATED — Confirmed** |
| **G2** | Every Special type has its own **required, non-negative integer** `MaximumDaysPerRequest` (zero valid) | No such field; only shared `MaximumDaysPerYear int` (`≥0` enforced only by dead/other-path validator `CreateLeavePolicyDtoValidator.cs:21-23`) | **VIOLATED (schema) — Confirmed** |
| **G3** | Special set = exactly BereavementFirst, BereavementSecond, Marriage, Maternity, Paternity; Special is a classification, not a `LeaveType` value | `LeaveType` enum **contains** values 5–9 (`LeaveType.cs:15-23`); general endpoint serves them (`EmployeeLeaveService.cs:97-572`, no allowlist); dead validator lists only 3 types (`CreateSpecialLeaveValidator.cs:12-25`) | **VIOLATED — Confirmed** |
| **G4** | `RequiresBalance` derived from `LeaveType`, not user-editable | User-editable via policy Create/Update (`CreateLeavePolicyDto.cs:22`; `LeavePolicyService.cs:86,132-133`) | **VIOLATED — Confirmed** |
| **G5** | Special requests must NOT consume an annual balance | Special record itself consumes nothing (§4.1) ✅ — but create/cancel **mutate** Annual/Sick/Emergency `UsedDays` of overlapping general leaves (`EmployeeSpecialLeaveService.cs:362-527`) with proration/clamp/branch defects (§4.2-4.3) | **Partial — mechanism Confirmed; intent unresolved (U-NEW-2)** |
| **G6** | No annual cumulative cap for Special | **No annual summation/enforcement exists** for special types (report `Sum(TotalDays)` at `EmployeeSpecialLeaveReportQueries.cs:137-140` is reporting-only). Marriage once-ever is per-employment, not annual | **COMPLIANT — Confirmed** |
| **G7** | Not every no-balance type is Special; Special must be distinguishable from Unpaid/Emergency | General path shares one branch for all `!RequiresBalance` types (`EmployeeLeaveService.cs:196-202, 449-455`); no classification flag consumed | **VIOLATED — Confirmed** |
| **G8** | Special duration rule = per-request maximum (`MaximumDaysPerRequest`) | Per-request effect is achieved via `MaximumDaysPerYear` **misuse** — semantics collide with the annual field also used for Annual/Sick caps and balance generation (`LeaveBalanceGeneratorService.cs:79,108,115-118`) | **VIOLATED (field semantics) — Confirmed** |
| **G9** | Policy read from Leave Policy records | ✅ dedicated create reads policy (`:63-75`); general reads policy (`:163-172`) | **COMPLIANT — Confirmed** |
| **G10** | Negative balance fields only for Annual/Sick | Policy API allows `AllowNegativeBalance/MaxNegativeDays` for every type (`CreateLeavePolicyDto.cs:16-19`, no type guard in `CreateLeavePolicyDtoValidator.cs:31-36`); balance *consumer* only uses them for Annual (`EmployeeLeaveService.cs:428-433`) | **VIOLATED (API surface) — Confirmed** |
| **G11** | Annual & Sick use `MaximumDaysPerYear` + `MaximumDaysPerRequest` (≥0, 2 decimals; /12 & *12; backend validates relationship only; rounding U3) | Annual/Sick: `MaximumDaysPerYear` + `DaysPerMonth` (precision 5,2 — `LeavePolicyConfiguration.cs:13-14`); **no `MaximumDaysPerRequest`**, **no relationship validation** (`DaysPerMonth × 12 == MaximumDaysPerYear` unchecked anywhere), rounding only in generator (`LeaveBalanceGeneratorService.cs:97-100`) | **PARTIAL/VIOLATED — Confirmed; relationship rule unimplemented** |
| **G12** | Emergency: `RequiresBalance=true`, no limit fields; balance init U2 | Seeded `RequiresBalance=true`, `MaximumDaysPerYear=10` **present** (`LeavePolicySeeder.cs:55`); generator creates Emergency balances (`:104-109`) — U2 unresolved in repo | **PARTIAL — Confirmed; U2 unresolved** |
| **G13** | Unpaid: `RequiresBalance=false`, no `MaximumDaysPerRequest`; annual cap conflict U1 | Seeded `RequiresBalance=false`, `MaximumDaysPerYear=0` (check disabled) (`LeavePolicySeeder.cs:73,81`); if admin sets `MaximumDaysPerYear>0`, the no-balance max check (`:449-455`) **does** cap Unpaid annually — the U1 conflict is live in code | **PARTIAL — Confirmed; U1 unresolved** |
| **G14** | (Implied) duration enforced consistently across create/approve/later steps | Dedicated: enforced once by construction, no later step. General: enforced **only at create** (`:449-455`); **missing at Update** (`:577-806`) and **Approve** (`:865-1066`) | **VIOLATED — Confirmed** |
| **G15** | (Implied) validation actually runs | Leave validators registered (`DependencyInjection.cs:105`) but **never executed** (§6.5) | **VIOLATED — Confirmed statically / Potential at runtime** |

---

## 11. Unresolved decisions preventing safe implementation (question 11 + U5)

**[Unresolved decision] — repository evidence check (U5):**
- `TODO.md` (893+ lines) contains **no Leave Policy / Special Leave tracker**. Its U1/U2/U5 references belong to *other* workstreams (attendance seeder window `TODO.md:266`; loan window `TODO.md:841-843,893`).
- `docs\` contains only `DEPLOYMENT.md` and `ATTENDANCE-DEMO-SEEDER-PLAN.md` — neither records leave-policy decisions; the seeder plan §12 (`:306-311`) documents *attendance-side* dependence on Approved special leave.
- Therefore the approved decisions' **U1 (Unpaid annual cap conflict), U2 (Emergency balance init), U3 (Annual/Sick rounding)** are **NOT recorded anywhere in the backend repo** — evidence gap. They must be preserved as unresolved and must not be assumed resolved by this audit.

**Additional unresolved decisions surfaced by this audit (blockers for implementation):**

| ID | Question | Why it blocks |
|---|---|---|
| **U-NEW-1** | Should Special Leave have a Pending→Approve/Reject workflow (permissions `HRPermissions.cs:103-107`, statuses, `RejectSpecialLeaveDto`, entity rejection fields all exist) or stay auto-Approved-at-create (`EmployeeSpecialLeaveService.cs:163`)? | Any change to approval semantics alters notifications, overlap checks (Approved-only, `:355`), balance restore triggers, and attendance OnLeave eligibility |
| **U-NEW-2** | Is the create/cancel "restore/re-apply overlapping general-leave balances" behavior (`:362-527`) intended product behavior, a bug, or to be removed? | Approved decision only says "must NOT consume" — current code *credits*; removal vs formalization changes balances |
| **U-NEW-3** | Does `LeavePolicy.IsActive` mean anything? (never read, never written) | Determines whether creation queries must filter it (§8) |
| **U-NEW-4** | Duration unit for Special: calendar days (current dedicated, `:301-343`) vs working days (current general, `:1444-1510`)? | Audit forbids changing date semantics; the two paths disagree and any fix must pick one |
| **U-NEW-5** | Should the general endpoint accept special `LeaveType` values at all, and what happens to existing `EmployeeLeaves` rows with types 5–9 (data migration)? | Closing the bypass (§6.1) requires a legacy-data decision |
| **U1/U2/U3** | See above — absent from repo | Block Annual/Sick/Unpaid/Emergency rule work that shares the same `LeavePolicy` schema change |

---

## 12. Tests — found vs missing (question 14; read-only — none executed)

**Found: ZERO tests for this workflow.**
- Grep `Tests\` for `SpecialLeave|LeavePolicy|EmployeeLeave|LeaveType` in `*.cs` → no test files. Incidental only:
  - `Tests\MicroERP.ConcurrencyTests\TestInfrastructure.cs:13,153,165,305` — `NoOpLeaveBalanceGenerator` stub (infrastructure, not a leave test).
  - `Tests\MicroERP.SelfServiceTests\*` — `EmployeeStatus.OnLeave` payroll/lookup tests (unrelated).
- Historical: `DemoAttendancePlanGeneratorTests.ApprovedSpecialLeave_OverlapsExcluded_PendingNotExcluded` existed but the whole `DemoAttendancePlanGeneratorTests.cs` was **deleted** (TODO.md `:218`); only a stale `.trx` (`Tests\MicroERP.SelfServiceTests\TestResults\remediation.trx:38,1065-1067`) records it.
- Test-project hygiene notes from `TODO.md:150-151` (AC-TST-001/002): `Tests/` untracked & partially absent from sln — `Micro ERP.sln` currently includes only `MicroERP.SelfServiceTests` (verified in sln), not ConcurrencyTests/PublicCareersTests.

**Missing scenarios (recommended test matrix — see §13 R9):** per-type creation (all 5), duration/policy edge values, Marriage once-only, overlaps (special↔special, special↔general both orders), balance restore/re-apply asymmetry, bypass attempts (general endpoint with types 5–9, update-type change), inactive policy, missing policy, validator-execution behavior, zero-day policy, Reason>500, concurrent creates (TOCTOU), Friday/holiday start dates.

---

## 13. RECOMMENDATIONS (priority-ordered; NOT implemented)

> Labeled **[Recommended change]** per audit rules. None of the following was applied. Items marked **BLOCKED** need the listed decision/authorization first (schema changes and TODO.md edits are explicitly out of this audit's write scope).

1. **R1 — [Recommended change] P0 / BLOCKED (schema):** Add `MaximumDaysPerRequest` (int, required, `>= 0`, zero valid) to `LeavePolicy` + migration + seeder values per special type; switch `EmployeeSpecialLeaveService.cs:122,129` (and any special max check) from `MaximumDaysPerYear` to `MaximumDaysPerRequest`; keep Annual/Sick on `MaximumDaysPerYear` + `MaximumDaysPerRequest` relationship validation (backend validates relationship only — U3 rounding still unresolved). *Closes G1, G2, G8.*
2. **R2 — [Recommended change] P0:** Close the general-endpoint bypass: reject `LeaveType` 5–9 in `EmployeeLeaveService.CreateAsync` (and `UpdateAsync:626-627`) with a clear message, or route them to the special workflow; decide legacy rows first (**U-NEW-5**). *Closes G3/G7 leak (§6.1, §6.2).*
3. **R3 — [Recommended change] P1 / BLOCKED (U-NEW-1):** Resolve the approval-workflow question, then either wire Pending→Approve/Reject endpoints using the already-seeded `EmployeeSpecialLeaveApproval` permissions, or delete the dead permissions/statuses/DTO to prevent false assumptions. *Closes §2/§7.3 inconsistency.*
4. **R4 — [Recommended change] P1 / BLOCKED (U-NEW-2):** Decide the fate of `RestoreOverlappingLeaveBalancesAsync`/`ReApplyOverlappingLeaveBalancesAsync`. If retained: fix full-`TotalDays` refund without proration (`:381-400`), clamp asymmetry (`:397-398` vs `:485`), and the missing Sick→`AnnualDays` branch (`:381`, `:472`); wrap create+restore in a transaction (parity with `EmployeeLeaveService.cs:887-889`). If not intended: remove per "must NOT consume/mutate balances". *Addresses G5, §4.2-4.3.*
5. **R5 — [Recommended change] P1:** Derive `RequiresBalance` (and permitted negative-balance fields) server-side from `LeaveType`; remove them from `CreateLeavePolicyDto`/`UpdateLeavePolicyDto` (`LeavePolicyService.cs:86,132-133`). *Closes G4, G10.*
6. **R6 — [Recommended change] P2 / BLOCKED (U-NEW-3):** Decide `LeavePolicy.IsActive` semantics; if meaningful, add `x.IsActive` to policy lookups (`EmployeeSpecialLeaveService.cs:66`, `EmployeeLeaveService.cs:165`, `LeaveBalanceGeneratorService.cs:43`); if meaningless, document as unused. *Closes §8.*
7. **R7 — [Recommended change] P2:** Make validation actually run (manual `IValidator<T>` injection like `TicketService.cs:30-49`, or auto-validation registration), and first fix `CreateSpecialLeaveDtoValidator` to the approved 5-type set — **order matters**: enabling validation before fixing the list would break Maternity/Paternity (§6.5). Also add `Reason <= 500` and `StartDate` sanity rules. *Closes G15, validator/type mismatch.*
8. **R8 — [Recommended change] P2:** Enforce the no-balance max check on `UpdateAsync` (and re-check on Approve) for parity with create (`EmployeeLeaveService.cs:449-455` vs `:577-806`, `:865-1066`). *Closes G14, §6.2.*
9. **R9 — [Recommended change] P3:** Add the test matrix from §12 (service-level, InMemory style per `Tests\MicroERP.SelfServiceTests` conventions) — creation per type, duration boundaries (0/`MaximumDaysPerRequest`/+1), Marriage once-ever incl. post-cancel, overlaps both tables both orders, balance restore/re-apply invariants, bypass attempts, inactive/missing policy, validator wiring.
10. **R10 — [Recommended change] P3 / BLOCKED (TODO.md is single-owner per repo convention):** Record U1, U2, U3, U-NEW-1..5 in `TODO.md` so they stop being lost (§11 evidence gap). *This audit did not modify TODO.md.*
11. **R11 — [Recommended change] P3:** Remove/neutralize dead artifacts once U-NEW-1 is decided: `RejectSpecialLeaveDto`, unused approval permissions, orphan `AttachmentPath` migration column vs commented mapping (`EmployeeSpecialLeaveMapping.cs:41`), and the misleading validator message (`CreateSpecialLeaveValidator.cs:15`).

**Explicitly NOT recommended by this audit (out of scope):** any change to date calculations, Friday/holiday working-day semantics (§5), or approval workflow behavior — these are documented as-is, per audit constraints.

---

## 14. Regression & edge-case scenarios (for future implementation/testing)

**Creation & duration**
1. Create each of the 5 types → `EndDate = StartDate + policyDays − 1`, `TotalDays = policyDays` (calendar), `Status=Approved`, `ApprovedByUserId` = creator (`:117-169`).
2. `MaximumDaysPerYear = 0` policy → 0-day Approved record, no error (`:306-307`).
3. Invalid/undefined `Type` (e.g., `0`, `10`) → `"Invalid special leave type."` (`:41-45`); invalid enum *string* in JSON → model-binding 400 (`Program.cs:375-376` `JsonStringEnumConverter`).
4. `Reason` > 500 chars → DB exception → 500 (no running validator; config `EmployeeSpecialLeaveConfiguration.cs:30-31`) — Potential.
5. Missing policy row → `"Leave policy not found"` (`:71-75`); `IsActive=false` policy → **still succeeds** (`:63-67`, §8).
6. `StartDate` in the past / on a Friday / inside a holiday → accepted; duration unchanged (no validation, no exclusions).

**Marriage & overlap**
7. Second non-Cancelled Marriage → failure (`:85-102`); Marriage after Cancel → allowed; first Marriage Rejected/Pending (unreachable today) would also block (`:93` `!= Cancelled`).
8. Overlapping Approved special → failure (`:131-140`); overlapping Cancelled special → allowed; concurrent double-create → TOCTOU (no transaction; index `EmployeeId+Type+Status` non-unique, `EmployeeSpecialLeaveConfiguration.cs:53-58`) — Potential.
9. Special vs existing general leave same dates → **allowed** (no cross-table check, §6.4); general leave created later over the special → `TotalDays` excludes special days, possibly 0 → `"only weekends or holidays"` (`:155-159`).

**Balance interactions**
10. Special overlapping an Approved Annual leave → `Annual.UsedDays -= general.TotalDays` (full, clamped ≥0) (`:381-400`).
11. Cancel → `+= general.TotalDays` unclamped (`:485`); if UsedDays was lower → inflation (§4.3) — Potential.
12. Special overlapping Sick-type leave with `AnnualDays>0` → Annual **never** refunded/re-charged (`:381`, `:472`) — Potential defect.
13. Two specials overlapping one general leave → double refund; cancel one → full re-charge — Potential.

**Bypass / leak regressions**
14. `POST api/employees/leaves` with `LeaveType: "Maternity"` → accepted as Pending `EmployeeLeave`, no Marriage/overlap special rules (§6.1) — regression target for R2.
15. `PUT api/employee-leaves/{id}` changing type/dates → no max-duration check (§6.2).
16. If R7 enables validators **before** fixing the 3-type list → Maternity/Paternity dedicated creates start failing (latent trap, §6.5).
17. Policy `RequiresBalance=true` for a special type → general path: no max check, no balance allocation (all splits 0) → unlimited leave (Potential, §9.1).

**Workflow/consumers**
18. Special `Pending`/`Rejected` counts in `GET api/special-leave-reports/summary` remain 0 (`EmployeeSpecialLeaveReportQueries.cs:113-126`).
19. Attendance: `AttendanceCalculator.cs:41-48` treats *any-status* special leave as OnLeave (known divergence); `docs\ATTENDANCE-DEMO-SEEDER-PLAN.md:306-311` — Approved-only semantics elsewhere. Changes to special status flow ripple into attendance.
20. Export/PDF/Excel read stored `TotalDays` only (grep: `SpecialLeavePdfService.cs:371,536,592`; `SpecialLeaveExcelExportService.cs:121-123,246`) — duration changes will silently alter historical reports.

---

## 15. Evidence gaps & limits of this audit

- **No runtime execution** (per mandate): validator non-execution (§6.5) is *statically* confirmed (no registration/invocation found; package version verified) but not proven with an HTTP probe; no build/test/startup/DB access was performed.
- **No DB inspection:** actual `LeavePolicies.IsActive` values, existing `EmployeeLeaves` rows with types 5–9, and balance-row correctness (§4.3) were not queried.
- **U1/U2/U3 absent from repo** (§11): approved decisions' unresolved items have no backend on-disk record; only this report captures them.
- **Frontend contract** (which payloads the SPA sends to E1/E5) intentionally not audited — backend-only scope; the report's output location in the frontend repo is incidental.
- **`IEmployeeLeaveBalanceService` manual CRUD** type-validation not fully traced (noted §9.2).
- Files inspected: **~52 source/doc files** directly read (controllers, services, DTOs, validators, entities, enums, configurations, queries, mappings, DI/Program, seeder, migrations, permissions, balance generator, attendance calculator, TODO.md, docs, tests tree, sln, project.assets.json) plus ~25 targeted repo-wide greps (e.g., `MaximumDaysPerRequest`=0, `new EmployeeSpecialLeave`=1 site, `IValidator<` under Leaves=0, `policy.IsActive`=0).

---

## 16. Label index (quick reference)

| Label | Where used |
|---|---|
| **Verified current implementation** | §2, §3, §4, §5, §6, §7, §8, §10 (statuses), §14 |
| **Approved product decision** | §3.2, §4.1, §6.1, §7.2, §9.1, §10 (column 2) |
| **Intended architecture** | §3.2, §6.1 |
| **Unresolved decision** | U-NEW-1 (§2, §7.3), U-NEW-2 (§4.3), U-NEW-3 (§8), U-NEW-4 (§5), U-NEW-5 (§6.1, R2), U1/U2/U3 (§11) |
| **Recommended change** | §13 R1–R11 (explicitly not implemented) |
| **Requires further investigation** | §6.5 (runtime validator behavior), §7.3/§8 (intent), §9.2 (balance CRUD), §15 (DB state) |

*End of audit report — Agent 3, Special Leave workflow scope. No source, configuration, DTO, entity, service, interface, validator, controller, DI, schema, seeder, TODO.md, or documentation was modified.*
