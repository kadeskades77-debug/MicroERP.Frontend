# Leave Balance Service Audit — MicroERP Backend (Agent 2 of 4, READ-ONLY)

**Date:** 2026-11-10
**Scope:** Complete Leave Balance lifecycle and every service that calculates, creates, updates, consumes, or retrieves leave balances, plus the LeavePolicy dependency surface.
**Constraints honored:** No source, config, DTO, entity, service, interface, validator, controller, DI, schema, seed, TODO.md, or documentation file was modified. No builds, tests, formatters, migrations, seeders, git operations, application start, or endpoint calls. Only this one report file was created.

**Label legend (used inline throughout):**
- **[VERIFIED CURRENT IMPLEMENTATION]** — read directly in code, behavior stated as-is.
- **[APPROVED PRODUCT DECISION]** — approved decision text supplied by the audit prompt; compared against code, never presented as existing implementation.
- **[INTENDED ARCHITECTURE]** — target architecture from the audit prompt.
- **[UNRESOLVED DECISION]** — U1/U2/U3/U5-style open questions; preserved, not resolved here.
- **[RECOMMENDATION]** — proposed change, **NOT implemented**, ordered by priority in §7.
- **[REQUIRES FURTHER INVESTIGATION]** — evidence gap or runtime-only question.

---

## 1. Component inventory (verified)

### 1.1 Entity & domain
| Artifact | Path | Notes |
|---|---|---|
| `EmployeeLeaveBalance` | `Domin\Entities\EmployeeLeaves\EmployeeLeaveBalance.cs:7-27` | `EmployeeId, Year, LeaveType, TotalDays (int), UsedDays (int)`, computed `RemainingDays => TotalDays - UsedDays` (`:25-26`). **All integers — no decimal/2-dp storage.** Inherits `BaseEntity` (`Domin\Common\BaseEntity.cs:4-18`: `Id, CreatedOn, ModifiedOn, CreatedBy, ModifiedBy, IsActive = true, IsDeleted = false`). |
| `LeavePolicy` | `Domin\Entities\Policies\LeavePolicy.cs:6-18` | `LeaveType, DaysPerMonth (decimal), MaximumDaysPerYear (int), AllowNegativeBalance, MaxNegativeDays, RequiresBalance`. **No local `IsActive`** — comes from `BaseEntity:15`. **No `MaximumDaysPerRequest` field exists.** |
| `EmployeeLeave` (consumption carrier) | `Domin\Entities\EmployeeLeaves\EmployeeLeave.cs:8-47` | Carries `SickDays, EmergencyDays, AnnualDays, UnpaidDays, TotalDays, Status`. |
| `LeaveType` enum | `Domin\Enums\LeaveType.cs:3-25` | `Unknown=0, Annual=1, Sick=2, Emergency=3, Unpaid=4, Maternity=5, Paternity=6, BereavementFirstDegree=7, BereavementSecondDegree=8, Marriage=9`. |

### 1.2 Feature folder `Application\Features\Leaves\EmployeeLeaveBalances\`
- **DTOs:** `CreateLeaveBalanceDto.cs` (`Year, LeaveType, TotalDays:int`), `UpdateLeaveBalanceDto.cs` (`TotalDays:int` only), `LeaveBalanceDto.cs`, `LeaveBalanceReportDto.cs`, `LeaveBalanceReportFilterDto.cs`, `LeaveBalanceSummaryDto.cs`, `LeavePolicyDto.cs` (**no `IsActive`**).
- **Interfaces:** `IEmployeeLeaveBalanceService.cs`, `IEmployeeLeaveBalanceQueries.cs`, `ILeaveBalanceGenerator.cs` (3 methods: `GenerateForEmployeeAsync/ForAllEmployeesAsync/ForYearAsync`), `ILeaveBalanceReportQueries.cs`, `ILeaveBalanceExcelExportService.cs`, `ILeaveBalancePdfService.cs`.
- **Services:** `EmployeeLeaveBalanceService.cs` (CRUD), `LeaveBalanceGeneratorService.cs` (initialization), `LeaveBalanceReportQueries` (in Persistence, §1.4), `LeaveBalanceExcelExportService.cs`, `LeaveBalancePdfService.cs` (report-only, no balance mutation).
- **Validators:** `CreateLeaveBalanceDtoValidator.cs` (`Year >= UtcNow.Year`, `IsInEnum`, `TotalDays > 0`), `UpdateLeaveBalanceDtoValidator.cs` (`TotalDays >= 0`).

### 1.3 Feature folder `Application\Features\Leaves\LeavePolicies\` (dependency)
`CreateLeavePolicyDto.cs` / `UpdateLeavePolicyDto.cs` (**no `IsActive` in either**), `ILeavePolicyService.cs`, `LeavePolicyService.cs`, `CreateLeavePolicyDtoValidator.cs`, `UpdateLeavePolicyDtoValidator.cs`.

### 1.4 Persistence
- `MicroERP.Persistence\Queries\EmployeeLeaveBalanceQueries.cs` (`GetByEmployeeIdAsync :23-34`, `GetAsync :39-51`).
- `MicroERP.Persistence\Queries\LeaveBalanceReportQueries.cs` (report projections, §11).
- `MicroERP.Persistence\Configurations\EmployeeLeaveBalanceConfiguration.cs` (`:13-16` FK Restrict; **`:23-29` unique index `(EmployeeId, Year, LeaveType)`**).
- `MicroERP.Persistence\Configurations\LeavePolicyConfiguration.cs` (`:13-14` `DaysPerMonth` precision(5,2); **`:17-18` unique index on `LeaveType`**).
- `MicroERP.Persistence\Seed\LeavePolicySeeder.cs:11-176` (9 policies, §6).
- `MicroERP.Persistence\Context\ApplicationDbContext.cs` (`:46-70` global `IsDeleted=false` query filter on all `BaseEntity` types; `:72` `LeavePolicySeeder.Seed`; `:145-146` DbSets).
- Migrations: `20260718215042_AddEmployeeLeaveBalances.cs:43-47` (unique index), `20260718225752_SeedLeavePolicies.cs`, `20260719215637_AddLeavePolicyRequiresBalance.cs`, `ApplicationDbContextModelSnapshot.cs:2592-2762` (LeavePolicy model + seed incl. `IsActive = true`).

### 1.5 Controllers (endpoints)
- `Micro ERP\Controllers\EmployeeLeave\EmployeeLeaveBalancesController.cs` — route `api/employees/{employeeId}/leave-balances`: GET `:26-38`, POST `:43-59`, PUT `:64-81`, DELETE `:86-101`; policies `HRPermissions.EmployeeLeaveBalance.View/Create/Update/Delete` (`Application\Authorization\Permissions\HRPermissions.cs:81-86`). **No "generate" endpoint exists.**
- `Micro ERP\Controllers\EmployeeLeave\LeavePolicyController.cs` — `api/leave-policies` CRUD (`:25-116`), `HRPermissions.LeavePolicy.*` (`HRPermissions.cs:89-94`).
- `Micro ERP\Controllers\EmployeeLeave\LeaveBalanceReportsController.cs` — `api/leave-balance-reports` (`:35-…`), class-level `HRPermissions.EmployeeLeave.View` (`:12`).
- `Micro ERP\Controllers\EmployeeControllers\MyEmployeeController.cs:155-178` — `GET my-employee/leave-balance` self-service, **calls `IEmployeeLeaveBalanceQueries` directly, bypassing `IEmployeeLeaveBalanceService`**.

### 1.6 DI registrations
- `Application\DependencyInjection.cs:144-153` — `IEmployeeLeaveBalanceService→EmployeeLeaveBalanceService`, `ILeaveBalanceGenerator→LeaveBalanceGeneratorService`, `ILeavePolicyService→LeavePolicyService`, report/export services (scoped).
- `MicroERP.Persistence\DependencyInjection.cs:53,62` — `IEmployeeLeaveBalanceQueries`, `ILeaveBalanceReportQueries`.
- `Infrastructure\DependencyInjection.cs:89` — `AddHostedService<YearlyLeaveBalanceJob>()`.

### 1.7 Consumers outside the feature (cross-boundary)
`Application\Features\Leaves\EmployeeLeaves\Services\EmployeeLeaveService.cs`, `Application\Features\Leaves\EmployeeSpecialLeaves\Services\EmployeeSpecialLeaveService.cs`, `Application\Features\Employees\Services\EmployeeService.cs:165-169`, `Application\Features\Recruitment\Hiring\Services\HiringService.cs:462-466`, `Infrastructure\BackgroundJobs\YearlyLeaveBalanceJob.cs`.

---

## 2. Complete verified lifecycle (step-by-step)

### 2.1 Initial balance acquisition — four distinct paths (all verified)

**Path A — Employee creation (HR create).**
1. `EmployeeService.CreateAsync` (`Application\Features\Employees\Services\EmployeeService.cs:165-169`) calls `ILeaveBalanceGenerator.GenerateForEmployeeAsync(employee.Id, DateTime.UtcNow.Year, …)` immediately after `SaveChangesAsync` (`:162-163`).
2. Generator → §2.2.

**Path B — Recruitment hire.**
1. `HiringService` (`Application\Features\Recruitment\Hiring\Services\HiringService.cs:462-466`) calls `GenerateForEmployeeAsync(employee.Id, DateTime.UtcNow.Year, …)` inside the hire transaction scope after `SaveChangesAsync` (`:459-460`).

**Path C — Lazy generation on first balance read during leave processing.**
1. `EmployeeLeaveService.GetBalanceAsync` (`Application\Features\Leaves\EmployeeLeaves\Services\EmployeeLeaveService.cs:1409-1441`): queries `_context.EmployeeLeaveBalances` directly (`:1415-1420`); if null, calls `_leaveBalanceGenerator.GenerateForEmployeeAsync` (`:1424-1427`), re-queries (`:1429-1434`); if still null throws bare `Exception("Leave balance not found")` (`:1437-1438`) → unhandled → HTTP 500. **[VERIFIED CURRENT IMPLEMENTATION]** — this is the only lazy-init path; it bypasses `IEmployeeLeaveBalanceService`.

**Path D — Background job (yearly).**
1. `Infrastructure\BackgroundJobs\YearlyLeaveBalanceJob.cs:20-38`: `BackgroundService` loop → scoped `ILeaveBalanceGenerator.GenerateForYearAsync(DateTime.UtcNow.Year)` (`:30-32`) → `Task.Delay(24h)` (`:34-36`). Registered at `Infrastructure\DependencyInjection.cs:89`. **Interaction only — deep audit belongs to Agent 1.**

**Path E — Manual HR create (not policy-driven).**
1. `POST api/employees/{id}/leave-balances` → `EmployeeLeaveBalanceService.CreateAsync` (`EmployeeLeaveBalanceService.cs:44-98`): employee existence `:47-55`; duplicate check via `queries.GetAsync` `:58-67` (app-level, **TOCTOU — no transaction**; DB unique index `EmployeeLeaveBalanceConfiguration.cs:23-29` is the backstop → concurrent duplicate = raw `DbUpdateException` → 500); inserts with `UsedDays = 0` (`:70-84`); **no LeavePolicy lookup, no cap check, no `RequiresBalance` check**.

### 2.2 Generator algorithm — `LeaveBalanceGeneratorService.GenerateForEmployeeAsync`
File: `Application\Features\Leaves\EmployeeLeaveBalances\Services\LeaveBalanceGeneratorService.cs:21-141`. **[VERIFIED CURRENT IMPLEMENTATION]**

1. Load employee; throw if missing (`:26-33`).
2. Skip if `employee.HireDate.Year > year` (`:38-39`).
3. Load **all** LeavePolicies, `AsNoTracking`, **no `IsActive` filter, no `LeaveType` filter** (`:43-45`).
4. Per policy: `if (!policy.RequiresBalance) continue;` (`:51-52`) → **only Annual, Sick, Emergency (per seeder) get balances.**
5. Idempotency: `AnyAsync(EmployeeId && Year && LeaveType)` → skip if exists (`:56-67`).
6. Total-days calculation:
   - Employee hired **before** the year: `totalDays = policy.MaximumDaysPerYear` (`:76-80`).
   - Employee hired **during** the year: `remainingMonths = 12 - HireDate.Month + 1` (`:86-87`); **Annual or Sick** → `totalDays = (int)Math.Round(remainingMonths * policy.DaysPerMonth, MidpointRounding.AwayFromZero)` (`:94-101`); **any other balance type (i.e., Emergency)** → `totalDays = policy.MaximumDaysPerYear` — **full amount, NOT prorated** (`:104-109`, comment "Emergency ثابت حسب البوليسي").
7. Clamp: `totalDays = Math.Min(totalDays, policy.MaximumDaysPerYear)` (`:115-118`).
8. Insert `EmployeeLeaveBalance { UsedDays = 0 }` (`:122-134`), single `SaveChangesAsync` (`:139-141`).

**`GenerateForAllEmployeesAsync`** (`:145-163`): only `Employees.Where(x => x.IsActive)` (`:148-151`) — note this `IsActive` is the **employee's**, not the policy's.
**`GenerateForYearAsync`** (`:166-180`): **global gate — `if (AnyAsync(x => x.Year == year)) return;` (`:169-175`).** If ANY balance row exists for the year (e.g., the first employee created this year, or Path C fired once), the job **skips backfilling every other employee for that whole year**. **[VERIFIED CURRENT IMPLEMENTATION]** — this makes the background job a near no-op in steady state (see §8, R-04).

### 2.3 Policy selection/matching — **[VERIFIED CURRENT IMPLEMENTATION]**
Selection is **by `LeaveType` only**, in three places, none filtered by `IsActive`:
1. `EmployeeLeaveService.CreateAsync:163-166` — `LeavePolicies.FirstOrDefaultAsync(x => x.LeaveType == dto.LeaveType)` (regular leave request).
2. `EmployeeSpecialLeaveService.CreateAsync:63-67` — `LeavePolicies.FirstOrDefaultAsync(x => x.LeaveType == (LeaveType)dto.Type)` (special leave duration).
3. `LeaveBalanceGeneratorService.GenerateForEmployeeAsync:43-45` — loads all, iterates.
Global `IsDeleted=false` filter (`ApplicationDbContext.cs:46-70`) is the only filter that applies. **`policy.IsActive` is never read anywhere in the codebase** (repo-wide grep over non-Migrations `.cs`: zero `LeavePolicy`-scoped `IsActive` reads; only `Employee.IsActive` at generator `:149` and `leave.IsActive` at `EmployeeLeaveService.cs:835`).

### 2.4 Consumption (regular leave) — `EmployeeLeaveService`
**Create (allocation, pre-approval):** `CreateAsync :97-572`
1. Date order `:102-104`; overlap check `:133-142`; working-day count `CalculateLeaveDaysAsync :1444-1510` (excludes Fridays `:1479-1480`, holidays `:1485-1490`, **and approved special leaves `:1494-1500`**).
2. Policy fetch `:163-172`.
3. `if (!policy.RequiresBalance)` → only `unpaidDays` set for `LeaveType.Unpaid` (`:196-202`).
4. **Sick** (`:217-336`): cascade allocation Sick → Emergency → Annual → Unpaid (`:217-320`), each capped by that balance's remaining (`TotalDays - UsedDays`, clamped ≥0); warning string `:324-335`.
5. **Emergency** (`:343-396`): requires **Emergency balance** remaining ≥ totalDays (`:362-366`, else failure "Emergency leave balance is not enough.") **AND requires Annual balance remaining ≥ totalDays** (`:370-391`, failure "Annual leave balance must cover emergency leave days.") — **but only `emergencyDays = totalDays` is recorded (`:395`); `annualDays` stays 0.** The annual balance is a **validation gate that is never consumed** (approve consumes only `EmergencyDays`, see below).
6. **Annual** (`:404-444`): shortage allowed only `if (!policy.AllowNegativeBalance || shortage > policy.MaxNegativeDays) → failure` (`:428-433`); otherwise warning `:436-439`; `annualDays = totalDays` (`:443`).
7. **Cap check — only for no-balance types:** `if (!policy.RequiresBalance && policy.MaximumDaysPerYear > 0 && totalDays > policy.MaximumDaysPerYear) → failure` (`:449-455`). Because the seeder sets Unpaid's cap to 0, **Unpaid has NO enforced annual cap in current code** (see U1, §10).
8. Insert `EmployeeLeave` Pending `:459-491`.

**Update (pending):** `UpdateAsync :577-806`
- Recalculates `TotalDays` (`:647-652`); **zeroes all four allocations (`:665-668`) and redistributes ONLY if `leave.LeaveType == LeaveType.Sick` (`:672-772`).**
- **For Annual or Emergency leaves (or any non-Sick type), the update leaves `SickDays=EmergencyDays=AnnualDays=UnpaidDays = 0` and never recomputes them.** On approve, consumption is driven purely by those fields (`:898, :916, :934`) → **an updated-then-approved Annual/Emergency leave consumes ZERO balance.** **[VERIFIED CURRENT IMPLEMENTATION — statically confirmed code path; not runtime-executed — REQUIRES FURTHER INVESTIGATION for runtime confirmation]**
- No policy lookup at all in the update path (no cap, no negative-balance revalidation).

**Approve (consumption):** `ApproveAsync :865-1066` — explicit transaction `:887-889`
- `SickDays > 0` → `sickBalance.UsedDays += leave.SickDays` (`:898-908`).
- `EmergencyDays > 0` → `emergencyBalance.UsedDays += leave.EmergencyDays` (`:916-926`).
- `AnnualDays > 0` → if `leave.LeaveType == Annual`: split by year via `CalculateLeaveDaysByYearAsync` (`:1512-1586`, same Friday/holiday/special-leave exclusions) and add per-year (`:937-957`); else (sick-cascade annual portion): sufficiency re-check, `throw new InvalidOperationException("Annual leave balance is not enough…")` on failure (`:967-975`) → rollback → 500, then `annualBalance.UsedDays += leave.AnnualDays` (`:977`).
- Unpaid: explicitly no deduction (`:983-986`).
- **No revalidation** of `AllowNegativeBalance`/`MaxNegativeDays`/`MaximumDaysPerYear`/`RequiresBalance` at approve time — the precomputed day fields are trusted.
- Commit `:1018-1019`.

**Cancel (restore):** `CancelAsync :1185-1404` — transaction `:1222-1224`
- `UsedDays -=` for Sick (`:1234-1247`), Emergency (`:1255-1268`), Annual (`:1276-1318`, multi-year split `:1288-1301`), **each clamped to ≥ 0** (`:1245-1246, :1266-1267, :1299-1300, :1315-1316`) — clamping can silently absorb drift and under-restore.

### 2.5 Consumption (special leave) — `EmployeeSpecialLeaveService` **balance touchpoints**
File: `Application\Features\Leaves\EmployeeSpecialLeaves\Services\EmployeeSpecialLeaveService.cs`. **[VERIFIED CURRENT IMPLEMENTATION]**
- Create: policy by LeaveType `:63-75`; **Marriage once-ever guard** `:85-102`; **duration = `policy.MaximumDaysPerYear`** via `CalculateMarriageLeavePeriod`/`CalculateBereavementLeavePeriod` (`:117-130`, helpers `:301-343` — `policyDays <= 0 → 0-day leave`); status forced `Approved` `:163`; insert `:173-178`; then **`RestoreOverlappingLeaveBalancesAsync` `:180-184` + second `SaveChangesAsync` `:186` (no transaction)**.
- `RestoreOverlappingLeaveBalancesAsync` (`:362-450`): for every overlapping **approved** `EmployeeLeave`: Annual-type → `balance.UsedDays -= leave.TotalDays` (Year = `leave.StartDate.Year` only) `:381-400`; `SickDays > 0` → Sick balance `-= SickDays` `:404-422`; `EmergencyDays > 0` → Emergency balance `-= EmergencyDays` `:426-444`; all clamped ≥0; unpaid explicitly untouched (`:448`).
- Cancel: **`ReApplyOverlappingLeaveBalancesAsync` `:249-253` then status change `:257-263` (no transaction)** — `UsedDays +=` Annual (again `leave.TotalDays` @ `StartDate.Year` `:472-487`), Sick `:491-506`, Emergency `:510-525`; **no clamp on increase**.
- **Asymmetries (confirmed statically):** approve/cancel of Annual-type leaves use `AnnualDays` **split by year** (`EmployeeLeaveService.cs:937-957, :1279-1301`), but special-leave restore/reapply uses **`leave.TotalDays` at `StartDate.Year` only** (`:381-399, :472-487`) → multi-year annual leaves are restored into the wrong year and with the wrong amount; if the leave was updated-then-approved with `AnnualDays == 0` (§2.4), restore subtracts usage that was never added (clamped at 0).
- **Answer to audit item 14:** Yes — Special leave requests **do touch balances**, but *indirectly*: they never consume (special leaves have no balance row of their own) yet they **release/re-consume** Annual/Sick/Emergency usage for overlapping regular leaves, and they **shorten** regular-leave day counts via the exclusion at `EmployeeLeaveService.cs:1494-1500`.

### 2.6 Retrieval paths
1. `IEmployeeLeaveBalanceQueries.GetByEmployeeIdAsync/GetAsync` — `EmployeeLeaveBalanceQueries.cs:23-51` (used by balance service and MyEmployee self-service).
2. `IEmployeeLeaveBalanceService.GetByEmployeeAsync` — `EmployeeLeaveBalanceService.cs:28-39`.
3. Self-service `MyEmployeeController.GetMyLeaveBalance` `:155-178` — **queries directly, bypasses service** (no policy enrichment, no lazy generation: an employee with no rows gets `[]`, not generated balances).
4. Reports: `LeaveBalanceReportQueries.GetReportAsync/GetSummaryAsync` (§11) consumed by `LeaveBalanceReportsController` and Excel/PDF exporters.
5. Internal read: `EmployeeLeaveService.GetBalanceAsync :1409-1441` (§2.1 Path C).

### 2.7 Adjustment / renewal / accrual
- **Adjustment:** only via `PUT …/leave-balances/{id}` → `EmployeeLeaveBalanceService.UpdateAsync :103-130` — guard `dto.TotalDays < balance.UsedDays → failure` (`:117-119`), else overwrite `TotalDays` (`:122`). **No policy cap, no audit, no UsedDays protection beyond that one guard.**
- **Renewal:** **there is no renewal/rollover/accrual logic anywhere.** New calendar year = new rows with `UsedDays = 0`, generated by Path A/B/C/D. Old-year rows are never touched. (Grep over non-Migrations `.cs` for balance mutation: only the sites listed in §2.4/§2.5/§2.1.)
- **Accrual:** none (no periodic increments; `DaysPerMonth` is used only at initial proration, generator `:94-101`).
- **Deletion:** `EmployeeLeaveBalanceService.DeleteAsync :135-155` — **hard `Remove`**; deleting a balance with `UsedDays > 0` then triggering regeneration (Path C) recreates it with `UsedDays = 0` → prior approved usage is silently forgotten (over-grant risk, §8 R-06).

---

## 3. Calculation and policy ownership — **[INTENDED ARCHITECTURE] vs actual**

**Intended:** Seeder creates policies → **Leave Balance Service is the SINGLE OWNER of balance calculations**, reads policies → Background Service depends on Leave Balance Service. No duplicate policy calc.

**Actual owners today (verified):**
| Calculation | Owner (actual) | File:lines |
|---|---|---|
| Initial TotalDays (proration/clamp) | `LeaveBalanceGeneratorService` | `LeaveBalanceGeneratorService.cs:71-118` |
| Manual TotalDays set/overwrite | `EmployeeLeaveBalanceService` | `EmployeeLeaveBalanceService.cs:70-122` |
| Available-remaining read (`Total-Used`) | duplicated inline ≥10× | e.g. `EmployeeLeaveService.cs:233-237, 264-268, 296-300, 354-358, 379-383, 414-418, 687-691, 717-721, 748-752, 967-969` |
| Policy consumption decisions (RequiresBalance/caps/negative rules) | `EmployeeLeaveService` (not balance service) | `EmployeeLeaveService.cs:163-455` |
| UsedDays mutation (consume/restore) | `EmployeeLeaveService` + `EmployeeSpecialLeaveService` (two services, no shared API) | `EmployeeLeaveService.cs:898-979, 1234-1318`; `EmployeeSpecialLeaveService.cs:362-527` |
| Special duration from policy | `EmployeeSpecialLeaveService` (duplicates policy consumption outside balance layer) | `EmployeeSpecialLeaveService.cs:117-130` |
| Derived balance math (Remaining, Usage%) | `LeaveBalanceReportQueries` in SQL projection | `LeaveBalanceReportQueries.cs:68-81, 101-135` |
| Policy CRUD | `LeavePolicyService` | `LeavePolicyService.cs:60-166` |

**Finding (confirmed):** the single-owner architecture is **not** in place. The balance *service* (`EmployeeLeaveBalanceService`) owns only manual CRUD; the generator, two leave services, two query classes, and a controller all mutate or interpret balances independently. **[VERIFIED CURRENT IMPLEMENTATION]**

---

## 4. Current LeaveType-specific behavior table **[VERIFIED CURRENT IMPLEMENTATION]**

| LeaveType | Seeder `RequiresBalance` (`LeavePolicySeeder.cs`) | Balance row created? | Init amount (generator) | Request-path handling (`EmployeeLeaveService.CreateAsync`) | Approved → balance mutation | Special path |
|---|---|---|---|---|---|---|
| **Annual** (1) | `true` (`:27`) | Yes | Prorated if mid-year hire (`:94-101`), else full 30 (`:78-80`), clamp 30 (`:115-118`) | Branch `:404-444`; shortage allowed if `AllowNegativeBalance` (true, 10) `:428-433`; `annualDays=totalDays` | `AnnualDays` split by year added `:937-957`; cancel restores `:1276-1318` | Overlap days excluded from other leaves (`:1494-1500`); restored/reapplied by special-leave create/cancel (`:381-399/:472-487`) |
| **Sick** (2) | `true` (`:45`) | Yes | Prorated (`:94-101`), else 22, clamp 22 | Cascade `:217-336`: Sick→Emergency→Annual→Unpaid with warning | `SickDays` added `:898-908`; cascade Emergency/Annual portions added `:916-926/:960-977` (sufficiency throw `:971-975`) | Sick portion restored/reapplied (`:404-422/:491-506`) |
| **Emergency** (3) | `true` (`:63`) | Yes | **Full 10 even for mid-year hires** (`:104-109`), clamp 10 | `:343-396`: needs Emergency remaining ≥ total **and Annual remaining ≥ total** (`:362-366, :387-391`); only `emergencyDays` recorded (`:395`) | `EmergencyDays` added `:916-926`; **annual gate never consumed** | Emergency portion restored/reapplied (`:426-444/:510-525`) |
| **Unpaid** (4) | `false` (`:81`) | No | — | `:196-202` sets `unpaidDays`; cap check skipped because seeder cap = 0 (`:449-455`) → **no annual cap** (U1) | No balance mutation (`:983-986, :1322-1325`) | Overlap days still excluded (`:1494-1500`); payroll uses `EmployeeLeave.UnpaidDays`, not balances (`UnpaidLeavePayrollCalculator.cs:33-58`) |
| **Maternity** (5) | `false` (`:99`) | No | — | If sent through regular endpoint: no-balance branch `:196-202` + cap 60 (`:449-455`) → accepted up to 60 days, consumes nothing | None | Duration forced to 60 by service (`:117-130` via `MaximumDaysPerYear`); once-only guard is Marriage-only (`:85-102`) |
| **Paternity** (6) | `false` (`:117`) | No | — | cap 5 (`:449-455`) | None | Duration = 5 (`:117-130`) |
| **BereavementFirstDegree** (7) | `false` (`:135`) | No | — | cap 7 | None | Duration = 7 (`:117-130`) |
| **BereavementSecondDegree** (8) | `false` (`:153`) | No | — | cap 3 | None | Duration = 3 (`:117-130`) |
| **Marriage** (9) | `false` (`:171`) | No | — | cap 30 | None | Duration = 30 + **granted once during employment** (`:85-102`) |
| **Unknown** (0) | not seeded | No | — | `IsInEnum` blocks it (`CreateLeaveDtoValidator.cs:10-12`) | — | blocked (`EmployeeSpecialLeaveService.cs:41-45`) |

**Emergency-specific initialization search (audit item 9):** the only emergency-specific balance code is the generator's non-prorated else-branch (`LeaveBalanceGeneratorService.cs:104-109`, comment "Emergency ثابت حسب البوليسي") and the Emergency request branch (`EmployeeLeaveService.cs:343-396`). **There is no dedicated emergency initialization mechanism** (no special table, no per-request grants, no zeroing). Emergency gets a normal annual balance row like Annual/Sick. **[UNRESOLVED DECISION U2 — current code behavior documented; do not invent a default.]**

---

## 5. Policy field usage matrix (balance logic scope)

| Field | Exists? | Where consumed (file:lines) | Actual effect on balances |
|---|---|---|---|
| **`MaximumDaysPerYear`** (int) | Yes — `LeavePolicy.cs:12` | (a) Generator clamp `LeaveBalanceGeneratorService.cs:115-118`; (b) pre-year-hire full grant `:78-80`; (c) mid-year non-prorated (Emergency) grant `:107-108`; (d) no-balance cap `EmployeeLeaveService.cs:449-455`; (e) **special-leave duration** `EmployeeSpecialLeaveService.cs:122,129`; (f) manual balance create/update: **never checked** (`EmployeeLeaveBalanceService.cs:44-130`) | Sets initial `TotalDays`; caps no-balance requests; defines special-leave length. **Not re-read at approve time.** |
| **`MaximumDaysPerRequest`** | **NO — 0 matches repo-wide (backend `*.cs` and frontend `src`) [VERIFIED]** | — | **Unused anywhere.** Special duration currently uses `MaximumDaysPerYear` instead (`EmployeeSpecialLeaveService.cs:117-130`). |
| **`RequiresBalance`** (bool) | Yes — `LeavePolicy.cs:17` | (a) Generator skip `LeaveBalanceGeneratorService.cs:51-52`; (b) request branch selection `EmployeeLeaveService.cs:196` vs `:210`; (c) cap-check gate `:449`; (d) **user-editable** via `LeavePolicyService.CreateAsync:86` / `UpdateAsync:132-133` | Controls row existence and which code path a request takes. Editing it to `false` for Annual makes `GetBalanceAsync` eventually throw (generator no longer creates the row → `:1437-1438` → 500). |
| **`AllowNegativeBalance`** (bool) | Yes — `LeavePolicy.cs:13` | Only `EmployeeLeaveService.cs:428` (Annual create branch). Seeder: Annual=`true` (`:23`), all others `false` | Shortage ≤ `MaxNegativeDays` permitted at **create** only; **not re-checked at approve** (`:934-979` just adds). Not type-restricted — validators allow enabling it for any LeaveType (`CreateLeavePolicyDtoValidator.cs:31-36`). |
| **`MaxNegativeDays`** (int) | Yes — `LeavePolicy.cs:15` | Only `EmployeeLeaveService.cs:429`. Seeder: Annual=10 (`:25`), rest 0 | Upper bound on allowed shortage at create. Zero for all non-Annual seeded policies ⇒ negatives prohibited there (via `!AllowNegativeBalance` short-circuit). |
| **`IsActive`** (from `BaseEntity`) | Yes — `BaseEntity.cs:15` | **Never read for policies** (repo grep: 0 `LeavePolicy.IsActive` reads). Not exposed in `LeavePolicyDto.cs`; not present in `CreateLeavePolicyDto`/`UpdateLeavePolicyDto`; `LeavePolicyService.CreateAsync:74-87` never sets it explicitly (defaults `true`); `UpdateAsync:102-141` cannot change it | **Dead column for LeavePolicy.** Setting `IsActive=false` in DB changes nothing: generator (`:43-45`), request (`:163-166`), special (`:63-67`) all still use the row. Frontend type expects `isActive` (`leavePolicy.types.ts:12,31`) — contract drift. |
| `DaysPerMonth` (decimal 5,2) | Yes — `LeavePolicy.cs:10` | Generator proration only `:94-101` | Mid-year Annual/Sick proration input. Never validated against `MaximumDaysPerYear` (no `DaysPerMonth*12 ≟ max` relationship check anywhere). |

---

## 6. Seeder baseline (dependency) — `MicroERP.Persistence\Seed\LeavePolicySeeder.cs` **[VERIFIED CURRENT IMPLEMENTATION]**
Invoked from `ApplicationDbContext.OnModelCreating` (`ApplicationDbContext.cs:72`); rows mirrored in `ApplicationDbContextModelSnapshot.cs:2644-2761` with `IsActive = true`, `IsDeleted = false`:

| Id | LeaveType | Max/Year | DaysPerMonth | AllowNegative | MaxNeg | RequiresBalance |
|---|---|---|---|---|---|---|
| -1 | Annual | 30 | 2.5 | **true** | **10** | **true** |
| -2 | Sick | 22 | 2 | false | 0 | **true** |
| -3 | Emergency | **10** | 0 | false | 0 | **true** |
| -4 | Unpaid | **0** | 0 | false | 0 | false |
| -5 | Maternity | 60 | 0 | false | 0 | false |
| -6 | Paternity | 5 | 0 | false | 0 | false |
| -7 | BereavementFirst | 7 | 0 | false | 0 | false |
| -8 | BereavementSecond | 3 | 0 | false | 0 | false |
| -9 | Marriage | 30 | 0 | false | 0 | false |

Unique `LeaveType` index: `LeavePolicyConfiguration.cs:17-18`. EF `HasData` = one-way seed (changing the seeder does not update existing DB rows without a migration).

---

## 7. Mismatches with approved decisions **[APPROVED PRODUCT DECISION] vs [VERIFIED CURRENT IMPLEMENTATION]**

| # | Approved decision | Actual code | Status |
|---|---|---|---|
| M1 | `RequiresBalance` derived from LeaveType, **not user-editable** | Exposed in `CreateLeavePolicyDto.cs:22`, `UpdateLeavePolicyDto.cs:19`, written at `LeavePolicyService.cs:86,132-133`; frontend toggle `LeavePoliciesPage`/schemas | **MISMATCH (confirmed)** |
| M2 | Annual & Sick require **`MaximumDaysPerRequest`** (≥0, ≤2 dp, zero valid) alongside `MaximumDaysPerYear`; backend validates relationship and rejects mismatches | Field **does not exist** in entity/DTOs/validators (0 grep matches); no relationship validation exists anywhere | **MISMATCH — feature absent** |
| M3 | Frontend does `/12 & *12` two-way calc; backend validates, does NOT recalc | Backend never sees a per-request field; no cross-check of `DaysPerMonth*12` vs `MaximumDaysPerYear` | **MISMATCH — validation absent** |
| M4 | Emergency: **no `MaximumDaysPerYear`**, no `MaximumDaysPerRequest`, no negative fields; balance init **U2 unresolved** | Seeder sets Emergency `MaximumDaysPerYear = 10` (`:55`); generator relies on it (`:107-108, :115-118`); cap check also uses it if `RequiresBalance` were false | **MISMATCH (confirmed)**; U2 stays unresolved — current behavior documented in §4, not endorsed |
| M5 | Unpaid: `RequiresBalance=false`, no `MaximumDaysPerRequest`; annual cap **U1 conflict** | Matches RequiresBalance; cap check `:449-455` requires `MaximumDaysPerYear > 0`, seeder cap = 0 ⇒ **current code effectively implements "cap = 0 means NO cap"** for Unpaid | **U1: current interpretation documented** (see §10) |
| M6 | Special: own `MaximumDaysPerRequest` (required non-negative int, zero valid); duration validation must use it; no annual cumulative cap; must not consume annual balance | No `MaximumDaysPerRequest`; duration = `MaximumDaysPerYear` (`EmployeeSpecialLeaveService.cs:117-130`); no annual cumulative cap exists (only Marriage once-guard `:85-102`); special creates consume no balance but **do release/re-consume other balances** (`:362-527`) | **MISMATCH (confirmed)** for field/duration; "not consuming annual balance" holds for the special request itself, but indirect balance mutation exists (§2.5) |
| M7 | `AllowNegativeBalance`/`MaxNegativeDays` **only for Annual & Sick** (disabled ⇒ zero, negatives prohibited, backend enforces) | Fields exist on the shared entity for **all 9 types**; validators permit enabling for any type (`CreateLeavePolicyDtoValidator.cs:31-36`); enforcement exists only in the Annual create branch (`:428-433`); Sick/Emergency paths never allow negatives (clamped by `Math.Max(0,…)`/failure); approve never re-enforces | **PARTIAL** — runtime negatives only possible for Annual today (by seed), but the type restriction is not enforced by schema/validators |
| M8 | `IsActive` defaults true on Create, **editable on Update** | Default true ✓ (`BaseEntity.cs:15`); **not editable** — absent from both policy DTOs and `LeavePolicyService.UpdateAsync:102-141`; never read anywhere | **MISMATCH (confirmed)** |
| M9 | Single-owner balance service; background job depends on it; no duplicate policy calc | Background job → `ILeaveBalanceGenerator` ✓ (`YearlyLeaveBalanceJob.cs:27-32`); seeder ✓; **but consumption/restore/duration logic lives in 2 other services + queries** (§3) | **MISMATCH (confirmed)** |
| M10 | Special request types = the five Special enum values, `RequiresBalance=false`; not every no-balance type is Special | Seeder: exactly those five are `false`, Unpaid also `false` ✓; **but `RequiresBalance` is editable (M1)**, so the invariant can be broken at runtime | **MISMATCH via M1** |
| M11 | Rounding rule **U3 unresolved** (backend validates relationship, does not recalc) | Mid-year proration rounds `AwayFromZero` (`:97-100`); balances are `int` (no 2-dp anywhere in balance storage); no relationship validation (M2/M3) | **U3 unresolved**; current rounding only affects initial proration |

---

## 8. Data integrity and regression risks (prioritized)

| ID | Risk | Evidence (file:lines) | Confirmed vs potential |
|---|---|---|---|
| R-01 | **Update-then-approve loses consumption for Annual/Emergency leaves** — update zeroes allocations, redistribution only for Sick; approve trusts the fields | `EmployeeLeaveService.cs:665-672` (zero + Sick-only branch), `:934/:916` (approve gates) | **Confirmed by static code path**; runtime repro not executed (audit is read-only) |
| R-02 | **`GenerateForYearAsync` global gate** — one existing row for the year disables all backfill (new hires created while app down, partially failed generations, employees created outside the two hooked paths) | `LeaveBalanceGeneratorService.cs:169-175` | **Confirmed** |
| R-03 | **Manual balance create/update ignores policy caps and `RequiresBalance`** — HR can set `TotalDays` above `MaximumDaysPerYear`, or create rows for Special/Unpaid types; update can raise caps arbitrarily (only guard: `Total >= Used`) | `EmployeeLeaveBalanceService.cs:44-98, :103-130`; validators only `>0`/`>=0` | **Confirmed** |
| R-04 | **Hard delete of balance destroys usage history** — regeneration resets `UsedDays = 0`, approved past leave no longer reflected → over-grant; unique-index race on concurrent create → unhandled 500 | `EmployeeLeaveBalanceService.cs:135-155`; generator `:133`; duplicate check TOCTOU `:58-67` vs unique index `EmployeeLeaveBalanceConfiguration.cs:23-29` | **Confirmed (code)**; race = potential |
| R-05 | **Special-leave restore/reapply not transactional and asymmetric with approve** — non-atomic two-phase saves; `TotalDays` vs `AnnualDays`; single-year restore for multi-year annual; clamp ≥0 swallows drift; reapply has no upper guard | `EmployeeSpecialLeaveService.cs:180-186, :249-263, :381-399, :472-487` vs `EmployeeLeaveService.cs:937-957, :1279-1301` | **Confirmed (code)**; magnitude = potential (needs data sample) |
| R-06 | **Sick-cascade approve can 500** — `InvalidOperationException` if balances changed between create and approve (transaction rolls back, request stuck Pending with allocations set) | `EmployeeLeaveService.cs:971-975` | Potential (drift-dependent) |
| R-07 | **Editing `RequiresBalance=false` on Annual/Sick breaks all leave requests** — `GetBalanceAsync` throws bare `Exception` → 500; no `Result` failure | `LeaveBalanceGeneratorService.cs:51-52`; `EmployeeLeaveService.cs:1437-1438` | Potential (config-dependent) |
| R-08 | **Hard-delete of a LeavePolicy** (`LeavePolicyService.cs:159`) orphans existing balances, blocks new requests of that type ("Leave policy not found" `:170-172`), stops future generation; EF seed rows can be deleted (negative Ids are ordinary rows) | `LeavePolicyService.cs:145-166`; `EmployeeLeaveService.cs:163-172` | Potential (operator action) |
| R-09 | **Emergency double-gate can strand requests** — needs both Emergency and Annual remaining ≥ totalDays but consumes only Emergency; changing either balance between create/approve is unchecked at approve | `EmployeeLeaveService.cs:343-396` vs `:916-926` | Confirmed (logic); user impact potential |
| R-10 | **No tests cover any balance behavior** — grep of `Tests\` shows zero leave-balance/leave-policy facts; only `NoOpLeaveBalanceGenerator` stub (`Tests\MicroERP.ConcurrencyTests\TestInfrastructure.cs:305-322`) | Tests tree listing | **Confirmed** |
| R-11 | **Self-service and report reads bypass the service** — drift if service later gains logic (enrichment, lazy generation); reports compute `RemainingDays`/`UsagePercentage` in SQL independently | `MyEmployeeController.cs:171-177`; `LeaveBalanceReportQueries.cs:68-81` | Confirmed (structure) |
| R-12 | **`IsActive=false` silently ignored** — operator believes policy disabled; generator/requests continue using it | §5 `IsActive` row | Confirmed |

---

## 9. Dependencies on Background Service and Seeder

**Seeder dependency:** all policy rows originate from `LeavePolicySeeder` via `ApplicationDbContext.cs:72` + `HasData` migrations. The balance generator reads **whatever is in the table** (generator `:43-45`) — if the table is empty (fresh DB without migrations applied, or all rows deleted per R-08), **zero balances are ever generated** and every balance-requiring request 500s at `GetBalanceAsync :1437-1438`. Seeder edits require a new migration to reach existing databases (EF `HasData` semantics).

**Background Service dependency (`Infrastructure\BackgroundJobs\YearlyLeaveBalanceJob.cs`):**
- Depends on `ILeaveBalanceGenerator` (`:27-28`) — **aligned with intended architecture** (job → balance layer, not its own calc).
- Cadence: on host start + every 24 h (`:30-36`), always `DateTime.UtcNow.Year` — no configurable year, no catch-up for prior years, no per-employee reporting.
- Effectiveness is gated by `GenerateForYearAsync`'s global existence check (R-02) — in practice the job only acts in the first moments of a new year (or after full-year data loss), and even then only if no other path created a row first (Paths A/B/C race it).
- Job has **no error handling** around `GenerateForYearAsync` — an exception inside `ExecuteAsync` stops the `BackgroundService` loop permanently (no try/catch in `:20-38`). **[Agent 1 owns deep background audit; noted for interaction only.]**

**Other runtime dependencies:** employee create (`EmployeeService.cs:165-169`) and hire (`HiringService.cs:462-466`) hard-wire the generator for `UtcNow.Year`; `EmployeeLeaveService` holds `ILeaveBalanceGenerator` (`:24, :41`); DI: `Application\DependencyInjection.cs:144-146`, `MicroERP.Persistence\DependencyInjection.cs:53,62`, `Infrastructure\DependencyInjection.cs:89`.

---

## 10. Unresolved questions blocking safe implementation

**Preserved from the audit brief — NOT found in repo docs:** `TODO.md` and `docs\` were searched for leave-balance decisions (`LeavePolicy|Leave Balance|accrual|Special Leave|Emergency|MaximumDays`): **no leave-balance U-decisions exist in either** (`TODO.md` contains only SP-6 payslip, Attendance Correction, Attendance Demo Seeder, self-eval, and loan-G6 sections; `docs\` = `ATTENDANCE-DEMO-SEEDER-PLAN.md` + `DEPLOYMENT.md` only). The leave U1/U2/U3/U5 items exist **only in the audit prompt** and must be carried forward verbatim:

- **[UNRESOLVED DECISION U1 — Unpaid annual cap conflict.]** Current code's operative interpretation: `EmployeeLeaveService.cs:449-455` enforces `MaximumDaysPerYear` only when `> 0`; seeder value 0 (`LeavePolicySeeder.cs:73`) ⇒ **Unpaid currently has NO annual cap**. Any other interpretation (e.g., cap=0 ⇒ reject all) would immediately start rejecting Unpaid requests.
- **[UNRESOLVED DECISION U2 — Emergency balance initialization.]** Current behavior (documented, not endorsed): full `MaximumDaysPerYear` (10) even for mid-year hires, no proration (`LeaveBalanceGeneratorService.cs:104-109`), clamp `:115-118`. No other mechanism exists (§4).
- **[UNRESOLVED DECISION U3 — rounding rule.]** Current: initial proration uses `Math.Round(…, MidpointRounding.AwayFromZero)` on `remainingMonths * DaysPerMonth` (`:97-100`); storage is integer days; **no backend validation of any /12·*12 relationship exists** (M2/M3). The approved two-way frontend calc has no backend counterpart to validate against until `MaximumDaysPerRequest` exists.
- **[UNRESOLVED DECISION U5 — TODO/docs traceability.]** No leave decisions are recorded in `TODO.md`/`docs\`; any implementation session must first establish where U1–U5 get durably recorded (editing `TODO.md` requires its own authorization — out of scope here).

**New unresolved questions surfaced by this audit (must be answered before implementation):**
- **Q-B1:** Emergency's annual-balance gate (`EmployeeLeaveService.cs:387-391`) — intentional product rule or bug? It validates against Annual but never consumes it (§2.4 step 5).
- **Q-B2:** If approved decision says Emergency has no `MaximumDaysPerYear`, what replaces it as the generator's grant source (`:107-108, :115-118`) and the request cap?
- **Q-B3:** Introducing `MaximumDaysPerRequest` requires schema + migration + backfill for existing policy rows (currently 9 seeded rows; live rows unverified — **REQUIRES FURTHER INVESTIGATION** on DB state, not performed).
- **Q-B4:** Should the regular `EmployeeLeave` endpoint reject the five Special LeaveTypes outright (today it accepts them up to the no-balance cap, `:449-455`)?
- **Q-B5:** `IsActive=false` semantics for policies: block new requests only? new balance generation only? what happens to existing balances/entitlements? (No code reads it today — §5.)
- **Q-B6:** `AllowNegativeBalance`/`MaxNegativeDays` for Sick — approved decision grants the field pair to Annual & Sick, but seed has Sick disabled with `MaxNegativeDays = 0`; is Sick intended to ever go negative?
- **Q-B7:** Should `EmployeeLeaveBalanceService.UpdateAsync` be allowed to change `TotalDays` at all once `UsedDays > 0`, and should every adjustment be capped by policy (R-03)?

---

## 11. Direct database calculations bypassing the service **[VERIFIED CURRENT IMPLEMENTATION]**

No raw SQL touches balances (repo grep `FromSqlRaw|ExecuteSql*`: zero balance-related hits; only unrelated sites in `PayrollPolicySeeder`, `PublicApplicationTrackingService`, test infra). Bypasses are EF-side:

1. **`LeaveBalanceReportQueries.cs`** (`MicroERP.Persistence\Queries\`):
   - `GetReportAsync :34-85` — projection computes `RemainingDays = TotalDays - UsedDays` (`:68-70`) and `UsagePercentage = Round(Used/Total*100, 2)` with `TotalDays==0 → 0` (`:73-80`) **in SQL**, duplicating the entity's `RemainingDays` and inventing a second derived metric.
   - `GetSummaryAsync :101-135` — `Sum(TotalDays)`, `Sum(UsedDays)`, `Remaining = total - used`, distinct employee count (`:117-134`).
   - `ApplyFilters :142-206` — reads `_context.EmployeeLeaveBalances` with includes, no policy join (reports cannot show policy caps).
2. **`EmployeeLeaveBalanceQueries.cs:23-51`** — direct reads (used by self-service controller `MyEmployeeController.cs:171-175`).
3. **`EmployeeLeaveService.GetBalanceAsync :1415-1434`** and **`EmployeeSpecialLeaveService` :385, :407, :429, :475, :494, :513** — direct `DbSet` mutation of `UsedDays`, entirely outside `IEmployeeLeaveBalanceService`.
4. **`LeaveBalanceExcelExportService` / `LeaveBalancePdfService`** — consume the report projections (aggregation duplicated a third time: Excel grand totals at `LeaveBalanceExcelExportService.cs` total-row construction; PDF totals in `LeaveBalancePdfService.ComposeReportTotals`).

Why it matters: any future change to `RemainingDays` semantics (e.g., clamping negatives for no-negative policies) must be replicated in ≥4 places or reports will disagree with the API.

---

## 12. RECOMMENDATIONS (NOT implemented; priority-ordered) **[RECOMMENDATION]**

**P0 — correctness/data-loss (do first, each with regression tests):**
1. **R-01 fix:** make `EmployeeLeaveService.UpdateAsync` recompute allocations for **all** leave types (extract the create-time allocation block `:192-446` into a shared method) or refuse updates that would zero them; add a test proving update→approve still consumes Annual/Emergency.
2. **R-02 fix:** change `GenerateForYearAsync` (`LeaveBalanceGeneratorService.cs:166-180`) from a global year gate to per-employee/per-type existence checks (the per-row check at `:56-67` already exists — delete the outer gate or make it per-employee).
3. **R-03 fix:** policy-validate manual balance Create/Update (cap ≤ `MaximumDaysPerYear` unless explicitly overridden; reject rows for `RequiresBalance=false` types or document the exception).
4. **R-05 fix:** wrap special-leave create/cancel balance restore in the same transaction as the special-leave row; align restore amounts/years with approve/cancel (`AnnualDays` + year split).

**P1 — approved-decision alignment (schema/contract changes; each needs its own authorization):**
5. **M1/M8:** remove `RequiresBalance` from create/update policy DTOs and derive it from `LeaveType` server-side; add `IsActive` to `LeavePolicyDto`/`UpdateLeavePolicyDto` (default true on create, editable on update) and **add `IsActive` filters** to generator `:43-45`, request policy fetch `:163-166`, special fetch `:63-67`.
6. **M2/M3:** introduce `MaximumDaysPerRequest` (entity + migration + DTOs + validators: required ≥0 for Annual/Sick/Special, absent for Emergency/Unpaid) and relationship validation vs `MaximumDaysPerYear`/`DaysPerMonth` — **only after U3 rounding rule is decided**; do not invent the rule.
7. **M4/Q-B2:** resolve Emergency field set (U2/Q-B1/Q-B2) before touching generator `:104-118`.
8. **M6:** switch special duration (`EmployeeSpecialLeaveService.cs:117-130`) to `MaximumDaysPerRequest` once it exists; keep Marriage once-guard.
9. **M7:** constrain `AllowNegativeBalance`/`MaxNegativeDays` to Annual & Sick in policy validators (reject `true` for other types).

**P2 — architecture consolidation (single owner):**
10. **M9:** move all `UsedDays` mutation (approve/cancel `EmployeeLeaveService.cs:898-979, :1234-1318` and special restore/reapply `EmployeeSpecialLeaveService.cs:362-527`) behind `IEmployeeLeaveBalanceService` methods (e.g., `ConsumeAsync`/`ReleaseAsync` with policy checks and transactions); have `GetBalanceAsync` and `MyEmployeeController` go through the service (R-11).
11. Replace bare `Exception` throws (`EmployeeLeaveService.cs:1437-1438`, generator `:33`) with `Result` failures mapped to 400/404 (R-07).
12. Decide delete semantics: soft-delete + audit for balances; block deletion when `UsedDays > 0` (R-04).

**P3 — hygiene:**
13. Add the missing test suite for §2 (generator proration/clamp/idempotency, cascade allocation, approve/cancel symmetry, special restore asymmetry, policy `IsActive`/`RequiresBalance` gating) — currently zero coverage (R-10).
14. Reconcile frontend contract drift observed as secondary evidence: frontend `leavePolicy.types.ts` expects `maxDaysPerYear`, `leaveTypeName`, `isActive` while backend `LeavePolicyDto` serializes `maximumDaysPerYear`, `leaveType` (string), `leaveTypeId`, and no `isActive` — verify at runtime before any policy DTO change (**[REQUIRES FURTHER INVESTIGATION]**; frontend is out of audit scope).
15. Record U1/U2/U3/U5 + Q-B1…Q-B7 in `TODO.md`/`docs` in an authorized documentation session (U5; this audit could not write them).

---

## 13. Evidence gaps / limitations

- **No runtime, DB, build, or test execution** (per mandate) — all findings are static code reads; R-01, R-02 are code-confirmed but not runtime-reproduced.
- **Live database state unknown** — actual policy rows (any operator edits to `RequiresBalance`/`MaximumDaysPerYear`/`IsActive`), partial-year balance coverage, and duplicate-row history were not queried.
- **U1/U2/U3/U5 source documents absent from repo** — preserved from the prompt only (§10).
- **No leave-specific tests exist** to validate any behavior claim empirically (R-10).
- **Frontend pages audited only for contract context** (`leavePolicy.types.ts`, `leavePolicySchemas.ts`, `leavePolicyApi.ts`, route/nav references) — not audited for correctness.
- **JSON wire names not runtime-verified** (camelCase inference only) — P3 item 14.
- **Agent 1 territory:** deep `YearlyLeaveBalanceJob`/host-lifecycle audit (error handling, startup races) was read only for interaction (§9).

---

*Report produced by Agent 2 (Leave Balance Service), read-only four-agent architecture audit. Files inspected: **63** (53 read in full or in substantial part, 10 via targeted grep/listing only). This is the only file created by this agent.*
