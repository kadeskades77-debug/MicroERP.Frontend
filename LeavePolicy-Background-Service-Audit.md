# Leave Policy / Background Service Audit — Agent 1 (READ-ONLY)

**Scope:** Background services, hosted services, scheduled jobs related to leave balance creation, entitlement generation, policy retrieval, eligibility, duplicate prevention, and balance protection.
**Repo audited:** `C:\Users\Hashem\source\repos\Micro ERP` (backend)
**Method:** Static read-only inspection only. No builds, tests, migrations, seeders, git operations, or application starts were performed. No source files were modified.
**Report date:** 2026-11-10

**Label key (every finding carries one or more):**
- **[VCI]** = Verified current implementation (confirmed in code, file:line cited)
- **[APD]** = Approved product decision (audit reference; NOT necessarily implemented)
- **[IA]** = Intended architecture (target state; NOT necessarily implemented)
- **[UD]** = Unresolved decision (must not be closed/reinterpreted by this audit)
- **[RC]** = Recommended change (proposal only — NOT implemented, NOT authorized)
- **[RFI]** = Requires further investigation

---

## 1. Inventory of all background/hosted services and their triggers

No Hangfire, Quartz, Cronos, or any scheduler package exists anywhere in the solution (grep across all `.csproj` files returned zero matches). All scheduling is hand-rolled `BackgroundService` + `Task.Delay` loops. **[VCI]**

| # | Class | File | Registration | Trigger / cadence | In scope? |
|---|---|---|---|---|---|
| 1 | `YearlyLeaveBalanceJob` | `Infrastructure\BackgroundJobs\YearlyLeaveBalanceJob.cs` | `Infrastructure\DependencyInjection.cs:89` (`AddHostedService`) via `Micro ERP\Program.cs:69` (`AddInfrastructure`) | Runs immediately at host start, then every **24 h** (`YearlyLeaveBalanceJob.cs:34-36`); year = `DateTime.UtcNow.Year` evaluated each iteration (`:31`) | **YES — primary subject** |
| 2 | `WorkforceHistoryMonthlyJob` | `Infrastructure\BackgroundJobs\WorkforceHistoryMonthlyJob.cs` | `Infrastructure\DependencyInjection.cs:93` | Every 12 h; acts only when `today.Day == 1` (`:44`) | No (touches only `EmployeeStatus.OnLeave` in a count, `:57`) |
| 3 | `EvaluationPeriodAutoCloseJob` | `Infrastructure\BackgroundJobs\EvaluationPeriodAutoCloseJob.cs` | `Infrastructure\DependencyInjection.cs:97` | Every 12 h (`:59-61`) | No |
| 4 | `RecruitmentExpirationJob` | `Infrastructure\BackgroundJobs\RecruitmentExpirationJob.cs` | `Infrastructure\DependencyInjection.cs:101` | Every 12 h (`:71-73`) | No (does not touch leave) |
| 5 | `TrackingChallengeCleanupJob` | `Infrastructure\BackgroundJobs\TrackingChallengeCleanupJob.cs` | `Infrastructure\DependencyInjection.cs:105` | Every 6 h (`Interval`, `:17-18`) | No |
| 6 | `AttendancePerformanceMonthlyJob` | `Infrastructure\BackgroundJobs\AttendancePerformanceMonthlyJob.cs` | `Micro ERP\Program.cs:369` | Every 12 h; acts only on day 1 (`:57`) | No |
| 7 | `AttendanceDailyJob` | `Infrastructure\BackgroundJobs\AttendanceDailyJob.cs` | **Commented out** — `Micro ERP\Program.cs:366` | n/a (never runs) | No |
| 8 | `AttendanceRecalculateJob` | `Infrastructure\BackgroundJobs\AttendanceRecalculateJob.cs` | **Commented out** — `Micro ERP\Program.cs:367` | n/a (never runs) | No |

`MicroERP.API\` contains only a scaffold `WeatherForecastController` and no hosted-service registrations. **[VCI]**

**Conclusion:** `YearlyLeaveBalanceJob` is the ONLY background service that creates or updates leave balances. There is no monthly/periodic balance-update job, no renewal/reset job, and no separate entitlement job anywhere in the repo. **[VCI]**

---

## 2. Verified execution flow of `YearlyLeaveBalanceJob` (method-by-method)

**File:** `C:\Users\Hashem\source\repos\Micro ERP\Infrastructure\BackgroundJobs\YearlyLeaveBalanceJob.cs` (39 lines total)

1. **Registration** — `Infrastructure\DependencyInjection.cs:89`: `services.AddHostedService<YearlyLeaveBalanceJob>();` (comment block header `:87` "Leave Background Jobs"). Called from `Micro ERP\Program.cs:69` `builder.Services.AddInfrastructure(...)`. **[VCI]**
2. **Construction** — `YearlyLeaveBalanceJob.cs:12-16`: injects `IServiceScopeFactory` only (no logger, no options, no policy services). **[VCI]**
3. **`ExecuteAsync(CancellationToken)`** — `:20-38`:
   - `:23` `while (!stoppingToken.IsCancellationRequested)` — infinite loop.
   - `:25` `using var scope = _scopeFactory.CreateScope();` — new DI scope per iteration.
   - `:27-28` `scope.ServiceProvider.GetRequiredService<ILeaveBalanceGenerator>()` — resolves the generator (scoped, registered at `Application\DependencyInjection.cs:145` → `LeaveBalanceGeneratorService`).
   - `:30-32` `await generator.GenerateForYearAsync(DateTime.UtcNow.Year, stoppingToken)`.
   - `:34-36` `await Task.Delay(TimeSpan.FromHours(24), stoppingToken)`.
   - **No try/catch, no logging, no retry, no locking anywhere in this class.** **[VCI]**

**Downstream — `Application\Features\Leaves\EmployeeLeaveBalances\Services\LeaveBalanceGeneratorService.cs` (181 lines):**

4. **`GenerateForYearAsync(int year, ...)` — `:166-180`** (the job's entry point):
   - `:169-172` `AnyAsync(x => x.Year == year)` over `EmployeeLeaveBalances`.
   - `:174-175` **Year-level idempotency guard:** if ANY balance row exists for that year, `return` — nobody is processed.
   - `:177-179` else `GenerateForAllEmployeesAsync(year, ...)`.
5. **`GenerateForAllEmployeesAsync(int year, ...)` — `:145-163`**:
   - `:148-151` loads IDs of employees where `x.IsActive` (the `BaseEntity.IsActive` flag — **not** `EmployeeStatus`).
   - `:154-162` loops, `:156` `ThrowIfCancellationRequested()` per employee, calls `GenerateForEmployeeAsync(employeeId, year, ...)` sequentially.
6. **`GenerateForEmployeeAsync(int employeeId, int year, ...)` — `:21-141`**:
   - `:26-33` loads employee; throws bare `Exception("Employee not found")` if missing.
   - `:38-39` if `employee.HireDate.Year > year` → return (not yet hired that year).
   - `:43-45` **reads `LeavePolicies` directly** via `IApplicationDbContext`, `AsNoTracking()`, no `IsActive` filter (only the global `IsDeleted=false` query filter from `ApplicationDbContext.cs:46-70` applies).
   - `:49-52` **skips any policy where `!policy.RequiresBalance`** (this is how Unpaid + all 5 Special types are excluded).
   - `:56-67` **per-(employee, year, leaveType) duplicate guard:** `AnyAsync(...)` → `continue` if a balance already exists.
   - `:71-110` entitlement computation:
     - `:76-80` hired in a previous year → `totalDays = policy.MaximumDaysPerYear` (full year).
     - `:84-110` hired during the target year → `remainingMonths = 12 - HireDate.Month + 1` (`:86-87`);
       - `:94-101` **LeaveType conditional:** `Annual || Sick` → `totalDays = (int)Math.Round(remainingMonths * policy.DaysPerMonth, MidpointRounding.AwayFromZero)`.
       - `:104-109` **else (Emergency and any other RequiresBalance type)** → `totalDays = policy.MaximumDaysPerYear` (fixed, no proration — Arabic comment at `:104` "Emergency ثابت حسب البوليسي").
     - `:114-118` `totalDays = Math.Min(totalDays, policy.MaximumDaysPerYear)` (cap).
   - `:122-134` `Add(new EmployeeLeaveBalance { ..., TotalDays = totalDays, UsedDays = 0 })`.
   - `:139-140` `SaveChangesAsync` — one implicit EF transaction per employee; **no explicit `BeginTransactionAsync`** in the whole generator (grep confirmed zero matches).
7. **Job loop repeats** after 24 h with a freshly evaluated `DateTime.UtcNow.Year`.

**Other (non-background) callers of the same generator — shared entitlement logic:**
- `Application\Features\Leaves\EmployeeLeaves\Services\EmployeeLeaveService.cs:1424-1427` — lazy generation inside `GetBalanceAsync` (`:1409-1441`) when a leave request finds no balance row; re-queries `:1429-1435`; throws `Exception("Leave balance not found")` at `:1437-1438` if still missing.
- `Application\Features\Employees\Services\EmployeeService.cs:165-169` — on employee creation.
- `Application\Features\Recruitment\Hiring\Services\HiringService.cs:462-466` — on recruitment hire (recruitment→leave touchpoint; on-demand, not background).

**[VCI] for all of §2.**

---

## 3. Relevant files and methods (quick index)

| File | Classes / methods | Role |
|---|---|---|
| `Infrastructure\BackgroundJobs\YearlyLeaveBalanceJob.cs` | `YearlyLeaveBalanceJob.ExecuteAsync` (`:20-38`) | The background job (thin scheduler) |
| `Infrastructure\DependencyInjection.cs` | `AddInfrastructure` (`:89`) | Job registration |
| `Application\Features\Leaves\EmployeeLeaveBalances\Services\LeaveBalanceGeneratorService.cs` | `GenerateForEmployeeAsync` (`:21-141`), `GenerateForAllEmployeesAsync` (`:145-163`), `GenerateForYearAsync` (`:166-180`) | Owns ALL entitlement calculation |
| `Application\Features\Leaves\EmployeeLeaveBalances\Interfaces\ILeaveBalanceGenerator.cs` | interface (`:3-18`) | Contract consumed by job + 3 app services |
| `Application\DependencyInjection.cs` | `:145` `AddScoped<ILeaveBalanceGenerator, LeaveBalanceGeneratorService>` | DI wiring |
| `Application\Features\Leaves\EmployeeLeaveBalances\Services\EmployeeLeaveBalanceService.cs` | `CreateAsync` (`:44-98`), `UpdateAsync` (`:103-130`), `DeleteAsync` (`:135-155`) | Manual CRUD for balances (HR endpoint) |
| `MicroERP.Persistence\Queries\EmployeeLeaveBalanceQueries.cs` | `GetByEmployeeIdAsync` (`:23-34`), `GetAsync` (`:39-51`) | Balance reads |
| `Domin\Entities\Policies\LeavePolicy.cs` | entity (`:6-18`) | `DaysPerMonth`, `MaximumDaysPerYear`, `AllowNegativeBalance`, `MaxNegativeDays`, `RequiresBalance`; `IsActive` inherited from `Domin\Common\BaseEntity.cs:15` |
| `Domin\Entities\EmployeeLeaves\EmployeeLeaveBalance.cs` | entity (`:7-27`) | `Year`, `LeaveType`, `TotalDays` (int), `UsedDays` (int) |
| `MicroERP.Persistence\Seed\LeavePolicySeeder.cs` | `Seed` (`:9-175`) | 9 seeded policies (HasData) |
| `MicroERP.Persistence\Configurations\LeavePolicyConfiguration.cs` | `Configure` (`:10-19`) | Unique index on `LeaveType` (`:17-18`) |
| `MicroERP.Persistence\Configurations\EmployeeLeaveBalanceConfiguration.cs` | `Configure` (`:10-30`) | Unique index `(EmployeeId, Year, LeaveType)` (`:23-29`) |
| `MicroERP.Persistence\Migrations\20260718215042_AddEmployeeLeaveBalances.cs` | `Up` (`:12-48`) | Physical unique index (`:43-47`, `unique: true`) |
| `MicroERP.Persistence\Context\ApplicationDbContext.cs` | `OnModelCreating` (`:37-82`), `ApplyAuditRules` (`:95-127`) | Global `IsDeleted` filter (`:46-70`); `LeavePolicySeeder.Seed` (`:72`); forces `IsActive=true` on insert (`:110`) |
| `Application\Features\Leaves\LeavePolicies\Services\LeavePolicyService.cs` | `GetAllAsync`/`GetByIdAsync`/`CreateAsync` (`:60-98`)/`UpdateAsync` (`:102-141`)/`DeleteAsync` (`:145-166`) | Policy CRUD (does NOT compute entitlements) |
| `Application\Features\Leaves\EmployeeLeaves\Services\EmployeeLeaveService.cs` | `CreateAsync` (`:97+`), `ApproveAsync` (`:865+`), `CancelAsync` (`:1185+`), `GetBalanceAsync` (`:1409-1441`) | Allocation waterfall + balance consumption |
| `Application\Features\Leaves\EmployeeSpecialLeaves\Services\EmployeeSpecialLeaveService.cs` | `CreateAsync` (`:35+`), `RestoreOverlappingLeaveBalancesAsync` (`:362-450`), `ReApplyOverlappingLeaveBalancesAsync` (`:453-527`) | Special-leave duration + balance restore/reapply |
| `Micro ERP\Controllers\EmployeeControllers\MyEmployeeController.cs` | `GetMyLeaveBalance` (`:155-177`) | Self-service balance read (query only, no generation) |
| `Tests\MicroERP.ConcurrencyTests\TestInfrastructure.cs` | `NoOpLeaveBalanceGenerator` (`:305-321`) | Only test artifact referencing the interface |

---

## 4. Current policy calculation ownership (who owns what)

| Concern | Owner (file:method) | Notes |
|---|---|---|
| Seeded policy values (per type) | `LeavePolicySeeder.Seed` (`LeavePolicySeeder.cs:9-175`), invoked via `ApplicationDbContext.OnModelCreating:72` (EF HasData) | **[VCI]** |
| Policy persistence/CRUD, uniqueness per LeaveType | `LeavePolicyService` (`LeavePolicyService.cs`) + unique index `LeavePolicyConfiguration.cs:17-18` | **[VCI]** |
| **Entitlement computation** (proration, cap, RequiresBalance filter, type conditionals) | **`LeaveBalanceGeneratorService`** — shared by background job AND 3 on-demand callers | Single owner of entitlement math; **not** in the job itself. **[VCI]** |
| Allocation waterfall (Sick→Emergency→Annual→Unpaid), negative-balance enforcement, non-balance annual cap | `EmployeeLeaveService.CreateAsync` (`:196-455`) | Independent LeaveType conditionals. **[VCI]** |
| Balance consumption/restoration on approve/cancel | `EmployeeLeaveService.ApproveAsync` (`:898-979`), `CancelAsync` (`:1234-1318`) | Explicit transactions at `:887-889` / `:1222-1224`. **[VCI]** |
| Special-leave duration from policy | `EmployeeSpecialLeaveService.CreateAsync` (`:117-130`) uses `policy.MaximumDaysPerYear` | **[VCI]** — conflicts with APD (§7). |
| Manual balance CRUD | `EmployeeLeaveBalanceService` | **[VCI]** |

**[IA] Intended architecture (approved):** Seeder creates policies → Leave Balance Service reads them → Background Service depends on Leave Balance Service, not its own policy calc; policy calculations must not be duplicated in Background Service.

**Assessment vs [IA]:**
- The **job itself contains zero policy logic** — it only resolves `ILeaveBalanceGenerator` and calls `GenerateForYearAsync` (`YearlyLeaveBalanceJob.cs:27-32`). **Complies with [IA] at the job layer. [VCI]**
- The generator (the "Leave Balance" layer the job depends on) **reads `LeavePolicies` directly** (`LeaveBalanceGeneratorService.cs:43-45`) rather than through `ILeavePolicyService`, and contains the type-conditional entitlement math (`:94-109`). Whether direct-read violates [IA] is an interpretation question — [IA] says the *Background Service* must not do its own policy calc, which holds. **[RFI]** (architecture owner should confirm whether "Leave Balance Service reads them" permits direct DbContext reads — it currently does).
- There is **no second copy of entitlement math** in the job or elsewhere (grep: only `LeaveBalanceGeneratorService` computes `remainingMonths * DaysPerMonth`). **[VCI]**

---

## 5. Direct and indirect dependencies

**Direct dependencies of `YearlyLeaveBalanceJob`:**
- `IServiceScopeFactory` (ctor, `:12-16`) → creates scope → `ILeaveBalanceGenerator` (`:27-28`).

**Indirect (via `LeaveBalanceGeneratorService`):**
- `IApplicationDbContext` (`LeaveBalanceGeneratorService.cs:11-16`) → `ApplicationDbContext` → tables: `Employees`, `LeavePolicies`, `EmployeeLeaveBalances`.
- EF Core 8.0.28, SQL Server (migrations).
- `BaseEntity` audit rules (`ApplicationDbContext.ApplyAuditRules:106-112`) force `IsActive=true`, `IsDeleted=false` on every inserted balance.

**Upstream consumers that share the same generator (blast radius of any generator change):**
- `YearlyLeaveBalanceJob` (background), `EmployeeLeaveService.GetBalanceAsync` (every leave request), `EmployeeService.CreateAsync` (every employee hire), `HiringService` (every recruitment hire).

**Not dependencies (explicitly absent):** `ILeavePolicyService`, `IEmployeeLeaveBalanceService`, `ILogger`, `IHostedService` options, any distributed lock, any retry policy. **[VCI]**

---

## 6. Findings (labeled, with evidence)

### F-1 — Background job has no error handling; a single failure stops the host **[VCI] [RC]**
- **Where:** `Infrastructure\BackgroundJobs\YearlyLeaveBalanceJob.cs:20-38` (no `try`/`catch`); contrast every other registered job which wraps its body: `WorkforceHistoryMonthlyJob.cs:26-75`, `EvaluationPeriodAutoCloseJob.cs:24-57`, `RecruitmentExpirationJob.cs:20-69`, `TrackingChallengeCleanupJob.cs:35-73` (uses `ILogger`), `AttendancePerformanceMonthlyJob.cs:29-97`.
- **Actual behavior:** any exception from `GenerateForYearAsync` (DB outage, unique-index race, deadlock) propagates out of `ExecuteAsync`. On .NET 8 the default `HostOptions.BackgroundServiceExceptionBehavior` is `StopHost` — no override exists in `Program.cs` (grep for `HostOptions`/`BackgroundServiceExceptionBehavior` = 0 matches).
- **Why it matters:** a transient DB error during the first yearly run can terminate the whole API process, not just the job.
- **Status:** Confirmed statically (code); host-stop behavior is the framework default — **[RFI]** only in the sense that it was not runtime-observed (audit forbids running the app).

### F-2 — Year-level idempotency guard is extremely coarse **[VCI] [RC]**
- **Where:** `LeaveBalanceGeneratorService.GenerateForYearAsync:169-175` — `if (AnyAsync(x => x.Year == year)) return;`
- **Actual behavior:** once ANY balance row exists for the current year (even a single manually-created row via `EmployeeLeaveBalanceService.CreateAsync`, or an on-demand row created before the job's first run), the background job **skips every employee for the rest of that year**.
- **Why it matters:** the job's per-employee work (`GenerateForAllEmployeesAsync`) only ever runs on the first 24 h window of a year in which zero balances exist. Employees created by other paths (direct DB seed, admin import) will not be back-filled by the job; they rely on lazy generation (`EmployeeLeaveService.GetBalanceAsync:1422-1427`) or creation hooks (`EmployeeService:165`, `HiringService:462`). The self-service endpoint `MyEmployeeController.GetMyLeaveBalance:155-177` only queries — an employee could see an empty balance until a leave request triggers generation.
- **Status:** Confirmed.

### F-3 — Duplicate-prevention is layered but the check-then-insert race is real **[VCI] [RC]**
- **Layers:** (a) year guard `:169-175`; (b) per-(employee,year,type) `AnyAsync` `:56-67`; (c) **DB unique index** `EmployeeLeaveBalanceConfiguration.cs:23-29` + migration `20260718215042:43-47` (`unique: true`); (d) manual-create duplicate check `EmployeeLeaveBalanceService.CreateAsync:58-67`.
- **Actual behavior:** (a) and (b) are check-then-act with no transaction/lock. Concurrent runs (job vs. lazy generation from a leave request; two app instances; two simultaneous leave requests for the same employee) can both pass the check. The unique index then rejects the second insert with `DbUpdateException`.
- **Why it matters:** in the job the exception is unhandled (→ F-1); in `EmployeeLeaveService.CreateAsync` it bubbles to the controller as a 500 instead of a graceful result.
- **Status:** Confirmed (code); occurrence frequency **[RFI]** (requires runtime/concurrency observation).

### F-4 — Existing balances are protected from resets by "insert-only" behavior **[VCI]**
- **Where:** generator only `Add`s (`LeaveBalanceGeneratorService.cs:122-134`) and `continue`s on existing rows (`:66-67`); it never updates `TotalDays`/`UsedDays` of an existing row. `GenerateForYearAsync` early-returns if any row exists (`:174-175`).
- **Manual-update guard:** `EmployeeLeaveBalanceService.UpdateAsync:117-119` rejects `TotalDays < UsedDays`.
- **Caveats:** `EmployeeLeaveBalanceService.DeleteAsync:149` is a **hard delete** (`Remove`), after which the generator (or lazy generation) can re-create the balance with `UsedDays = 0` — a manual delete is therefore the one path that can silently "reset" a balance. `UsedDays` is otherwise only mutated by approve/cancel flows with negative-clamping (`EmployeeLeaveService.cs:1243-1316`, `EmployeeSpecialLeaveService.cs:395-443`).
- **Status:** Confirmed.

### F-5 — Inactive policies (`IsActive=false`) are NOT filtered by the generator **[VCI] [APD gap]**
- **Where:** `LeaveBalanceGeneratorService.cs:43-45` loads all `LeavePolicies` with only the global `IsDeleted` filter (`ApplicationDbContext.cs:46-70`). No `x.IsActive` predicate anywhere in the generator (grep confirmed). `LeavePolicyService.GetAllAsync:28-30` likewise does not filter `IsActive`.
- **Actual behavior:** a policy with `IsActive=false` still creates balances. Mitigating context: `UpdateLeavePolicyDto` (`UpdateLeavePolicyDto.cs:5-20`) has **no `IsActive` field**, so the API currently offers no way to deactivate a policy — the code path is latent, not reachable via HTTP today.
- **Why it matters:** [APD] says "IsActive not user-supplied on Create (defaults true); **editable on Update**". Create complies (`CreateLeavePolicyDto` has no `IsActive`; `ApplyAuditRules:110` forces `true`). **Update does not comply** — `LeavePolicyService.UpdateAsync:102-141` never touches `IsActive`.
- **Status:** Confirmed.

### F-6 — Idempotency guards make the job non-destructive, but there is no "renewal" concept **[VCI]**
- **Actual behavior:** no code anywhere resets `UsedDays`, rolls balances forward, or re-issues entitlements for a new year beyond creating fresh rows for the new `Year`. Carry-over of unused days does not exist (no such field/logic found).
- **Why it matters:** "leave balance renewal/reset" from the audit scope simply has **no implementation** — neither in the job nor elsewhere. Absence is the current behavior.
- **Status:** Confirmed (absence).

### F-7 — Employee eligibility = `BaseEntity.IsActive` only; `EmployeeStatus` ignored by generator **[VCI] [RFI]**
- **Where:** `LeaveBalanceGeneratorService.GenerateForAllEmployeesAsync:148-151` filters `x.IsActive`. `GenerateForEmployeeAsync` (`:21-141`) performs **no** `IsActive` check at all (only `HireDate.Year > year`, `:38-39`).
- **Context:** deactivation sets both `Status = Deactivated` and `IsActive = false` (`EmployeeService.cs:1604-1605`; also `:1399`, `:1627`, `:1649`), so the flags are currently aligned — but the generator depends on the flag, not the status. On-demand generation works for inactive employees.
- **Status:** Confirmed; whether `Status` and `IsActive` can diverge (e.g., `OnLeave`/`Suspended` employees) is **[RFI]**.

### F-8 — No transaction, no retry, no concurrency control in the job pipeline **[VCI]**
- **Where:** zero `BeginTransactionAsync` in `LeaveBalanceGeneratorService` (grep = 0 matches); one `SaveChangesAsync` per employee (`:139-140`) — atomic per employee, but a mid-loop crash leaves a partially generated year (then F-2's year guard blocks the next run from completing it, because some rows now exist).
- **Retry:** none (no Polly, no manual retry, no `Polly` package).
- **Status:** Confirmed.

### F-9 — `YearlyLeaveBalanceJob` runs at host start with no startup delay/lock **[VCI]**
- **Actual behavior:** first execution is immediate (no initial `Task.Delay`), so every app start re-attempts generation. Safe only because of F-3's guards. Multi-instance deployments run N concurrent jobs with no leader election (no `DistributedLock`/`IMemoryCache` gate in this job — contrast `AttendanceOperationCoordinator` used by the seeder).
- **Status:** Confirmed.

### F-10 — Test coverage: none for the generator or job **[VCI]**
- The only test artifact referencing `ILeaveBalanceGenerator` is the `NoOpLeaveBalanceGenerator` stub (`Tests\MicroERP.ConcurrencyTests\TestInfrastructure.cs:305-321`, used at `:153`, `:165`, `TriggerRejectionHandlingTests.cs:59`). No test exercises `GenerateForEmployeeAsync` proration, guards, or the job.
- **Status:** Confirmed.

---

## 7. Comparison against APPROVED product decisions

> Note: [APD] entries below are the approved reference text supplied to this audit. Where implementation differs, that is recorded as a gap — this audit does **not** resolve, close, or reinterpret any unresolved decision.

| # | Approved decision (reference) | Implementation evidence | Verdict |
|---|---|---|---|
| D1 | `RequiresBalance` derived from LeaveType, **not user-editable** | `CreateLeavePolicyDto.RequiresBalance` (`CreateLeavePolicyDto.cs:22`) and `UpdateLeavePolicyDto.RequiresBalance` (`UpdateLeavePolicyDto.cs:19`) are both settable; `LeavePolicyService.CreateAsync:86` / `UpdateAsync:132-133` persist them; validators contain no LeaveType↔RequiresBalance rule (`CreateLeavePolicyDtoValidator.cs:11-37`) | **GAP [VCI]** — currently user-editable |
| D2 | Special = BereavementFirst/Second, Marriage, Maternity, Paternity; all `RequiresBalance=false` | Seeder: Maternity `-4`… wait, seeder ids: Maternity `-5` (`:85-100`), Paternity `-6` (`:103-118`), BereavementFirst `-7` (`:121-136`), BereavementSecond `-8` (`:139-154`), Marriage `-9` (`:157-172`) — all `RequiresBalance = false`; generator skips them at `:51-52` | **COMPLIANT [VCI]** |
| D3 | Not every no-balance type is Special (Unpaid is no-balance but not Special) | Unpaid seeded `RequiresBalance=false` (`LeavePolicySeeder.cs:67-82`); generator treats it identically (skip) — no Special/Unpaid distinction in the generator | **COMPLIANT at generator level [VCI]**; distinction exists only in `EmployeeLeaveService:196-201` (`unpaidDays` only for `LeaveType.Unpaid`) |
| D4 | Annual & Sick: require `MaximumDaysPerYear` AND `MaximumDaysPerRequest`, ≥0, ≤2 decimals, zero valid; frontend does /12↔*12; **backend validates the relationship and rejects mismatches; backend must NOT independently recalculate**; >2-decimal rounding **UNRESOLVED (U3)** | `MaximumDaysPerRequest` **does not exist anywhere in the backend** (repo-wide grep = 0 matches). `DaysPerMonth` exists (precision 5,2, `LeavePolicyConfiguration.cs:13-14`). No validator checks `DaysPerMonth × 12 == MaximumDaysPerYear` (`CreateLeavePolicyDtoValidator.cs:16-23` only checks ≥0). The generator **does independently recalculate** proration from `DaysPerMonth` (`LeaveBalanceGeneratorService.cs:94-101`) — though for mid-year hires, not the /12 relationship | **LARGELY UNIMPLEMENTED [VCI]**; U3 untouched **[UD]** |
| D5 | Emergency: `RequiresBalance=true`; **no** `MaximumDaysPerYear`; **no** `MaximumDaysPerRequest`; balance init mechanism **UNRESOLVED (U2)** | Seeder: Emergency `RequiresBalance=true`, `MaximumDaysPerYear=10`, `DaysPerMonth=0` (`LeavePolicySeeder.cs:49-64`). Generator creates an Emergency balance of `MaximumDaysPerYear` (full 10 days even for mid-year hires, `:104-109` + cap `:114-118`). Entity has a single `MaximumDaysPerYear` for all types (`LeavePolicy.cs:12`) | **Implementation relies on "Emergency HAS MaximumDaysPerYear=10" as its balance-init mechanism** — i.e., it relies on the *earlier* interpretation. **U2 remains UNRESOLVED [UD]**; this audit documents the reliance and does not resolve it. Additionally `EmployeeLeaveService:343-396` requires Emergency requests to also be covered by Annual balance (`:387-391`) — an implementation behavior not mentioned in D5 **[RFI]** |
| D6 | Unpaid: `RequiresBalance=false`; no `MaximumDaysPerRequest`; annual-cap **UNRESOLVED (U1)** (earlier: has cap; later: no `MaximumDaysPerYear`) | Seeder: Unpaid `MaximumDaysPerYear = 0`, `RequiresBalance=false` (`LeavePolicySeeder.cs:67-82`). `EmployeeLeaveService:449-455` enforces the cap only `if (!policy.RequiresBalance && policy.MaximumDaysPerYear > 0 && ...)` → with `0`, the check is **skipped** | **Implementation relies on the "no annual cap" (later) interpretation** — a zero value disables the cap entirely. **U1 remains UNRESOLVED [UD]**; documented, not resolved |
| D7 | Special: `RequiresBalance=false`; no annual cumulative cap; **own independent `MaximumDaysPerRequest`** (required, non-negative integer, zero valid); duration validation must use `MaximumDaysPerRequest`, **NOT** `MaximumDaysPerYear`; special requests must not consume annual balance | `MaximumDaysPerRequest` absent repo-wide. `EmployeeSpecialLeaveService.CreateAsync:117-130` computes duration from **`policy.MaximumDaysPerYear`** (Marriage → `CalculateMarriageLeavePeriod(startDate, policy.MaximumDaysPerYear)`; Bereavement → `CalculateBereavementLeavePeriod(..., policy.MaximumDaysPerYear)`). No balance consumption for special leaves in the generator (skipped `:51-52`); `Restore/ReApplyOverlappingLeaveBalancesAsync` (`:362-527`) adjust balances only for overlapping **normal** leaves | **GAP on duration field [VCI]**; "special does not consume annual balance" **COMPLIANT [VCI]** |
| D8 | Only Annual & Sick support `AllowNegativeBalance`/`MaxNegativeDays`; MaxNegativeDays shown only when enabled; disabled ⇒ zero; enabling zero/positive OK; negatives prohibited; backend must enforce | Fields exist on `LeavePolicy` for all types (`LeavePolicy.cs:13-15`); seeded only for Annual (`true/10`, `:23-25`) and Sick (`false/0`, `:41-43`). Enforcement exists only in the **Annual** branch of `EmployeeLeaveService:428-433` (`!policy.AllowNegativeBalance || shortage > policy.MaxNegativeDays` → reject). `CreateLeavePolicyDtoValidator:31-36` requires `MaxNegativeDays > 0` when `AllowNegativeBalance=true` — i.e., **"enabling zero" is rejected**, contradicting "enabling zero/positive OK". Sick branch never consults `AllowNegativeBalance`. "Disabled ⇒ zero" not enforced (a disabled policy can retain `MaxNegativeDays=10`) | **PARTIAL / GAPS [VCI]**; backend does prohibit negatives (`:26-28`) |
| D9 | `IsActive` not user-supplied on Create (defaults true); editable on Update | Create: compliant (no field; `ApplyAuditRules:110` forces true). Update: **not editable** — no `IsActive` in `UpdateLeavePolicyDto` or `UpdateAsync` (`LeavePolicyService.cs:102-141`) | **Create COMPLIANT, Update GAP [VCI]** |
| D10 | **[IA]** Seeder → Leave Balance Service reads policies → Background Service depends on Leave Balance Service; no policy calc duplication in Background Service | Job → `ILeaveBalanceGenerator` only (`YearlyLeaveBalanceJob.cs:27-32`); zero policy logic in the job; single entitlement-math owner (`LeaveBalanceGeneratorService`); seeder via HasData (`ApplicationDbContext:72`) | **COMPLIANT at job layer [VCI]**; direct DbContext policy read in the generator noted in §4 **[RFI]** |

**Policy reads are duplicated across four services** (reads, not calculations): `LeavePolicyService` (`:28`, `:42`, `:63`, `:105`, `:148`), `LeaveBalanceGeneratorService` (`:43`), `EmployeeLeaveService` (`:163`), `EmployeeSpecialLeaveService` (`:64`). Each has its own null-check/failure semantics. **[VCI]**

---

## 8. Potential rule duplication (background-service perspective)

1. **LeaveType conditionals exist independently in two layers** — generator: `Annual || Sick` proration vs. else-fixed (`LeaveBalanceGeneratorService.cs:94-109`); leave service: full Sick→Emergency→Annual→Unpaid waterfall (`EmployeeLeaveService.cs:217-446`). Different concerns (entitlement vs. allocation), but both encode "which types have balances" from `RequiresBalance` + hardcoded type lists. A change to type semantics must be made in both. **[VCI]**
2. **Cap rule duplicated:** generator `Math.Min(totalDays, MaximumDaysPerYear)` (`:114-118`) vs. leave service `totalDays > policy.MaximumDaysPerYear` rejection (`EmployeeLeaveService.cs:449-455`). The second only runs for `!RequiresBalance` types; the first only for `RequiresBalance` types — they do not currently overlap, but they are two independent encodings of "annual cap". **[VCI]**
3. **DaysPerMonth-based proration** exists only in the generator (single copy) — no duplication found. **[VCI]**
4. **Seed-data inconsistency relevant to D4:** Annual `2.5 × 12 = 30 = MaximumDaysPerYear` ✓, but Sick `DaysPerMonth = 2` → `2 × 12 = 24 ≠ MaximumDaysPerYear = 22` (`LeavePolicySeeder.cs:35-46`). The /12 relationship does not hold for Sick in seed data (22/12 = 1.8333…, >2 decimals → touches **U3 [UD]**). The generator masks this via the `Math.Min` cap (`:114-118`), but a frontend /12 display would show a different number. **[VCI] [UD]**

---

## 9. How Emergency, Unpaid, and Special types are handled by the background path

| Type | Seeder policy | Generator behavior | Request-time behavior (context) |
|---|---|---|---|
| **Emergency** | `RequiresBalance=true`, `MaximumDaysPerYear=10` (`LeavePolicySeeder.cs:49-64`) | Balance **created**: full 10 days for pre-year hires (`:76-80`); for mid-year hires also full 10 (else-branch `:104-109`, no proration), capped `:114-118` | `EmployeeLeaveService:343-396`: requires Emergency balance **and** Annual balance to both cover the request (`:387-391`); consumes Emergency balance on approve (`:916-926`) |
| **Unpaid** | `RequiresBalance=false`, `MaximumDaysPerYear=0` (`:67-82`) | **Skipped** (`:51-52`) — no balance row ever created | `EmployeeLeaveService:196-201` marks `unpaidDays`; cap check disabled because value is 0 (`:449-455`) → relies on "no cap" reading of **U1 [UD]**; approve consumes nothing (`:983-986`) |
| **Maternity / Paternity** | `RequiresBalance=false`, `MaximumDaysPerYear=60`/`5` (`:85-118`) | **Skipped** (`:51-52`) | Not accepted by `CreateSpecialLeaveDtoValidator` (only Bereavement×2 + Marriage, `CreateSpecialLeaveValidator.cs:12-25`) → routed via regular `EmployeeLeave` where the non-balance cap (`EmployeeLeaveService:449-455`, 60/5) applies **[VCI]** |
| **BereavementFirst / Second / Marriage** | `RequiresBalance=false`, `MaximumDaysPerYear=7`/`3`/`30` (`:121-172`) | **Skipped** (`:51-52`) | `EmployeeSpecialLeaveService.CreateAsync` reads policy by `(LeaveType)dto.Type` (`:63-67`); duration from **`MaximumDaysPerYear`** (`:117-130`) — conflicts with D7 **[VCI]**; Marriage once-only guard `:85-102`; balances of overlapping normal leaves restored/reapplied (`:362-527`) |

**No-balance types never receive an `EmployeeLeaveBalance` row from any code path** (generator skips; manual `CreateAsync` could force one but nothing consumes it for these types). **[VCI]**

---

## 10. Unresolved decisions (U5 check of `TODO.md` and `docs\`)

- **`TODO.md`** (9 sections: SP-6 Payslip, Attendance Correction, Attendance Demo Seeder, Attendance Log Seeder, Employee Loans W1, SuperAdmin Phase 1, My Evaluation, Employee Loans G6, SuperAdmin Wave 3): **no leave-policy, leave-balance, or entitlement section exists**; no U1/U2/U3 leave decisions are recorded there. **[VCI]**
- **`docs\`**: only `DEPLOYMENT.md` and `ATTENDANCE-DEMO-SEEDER-PLAN.md` — no leave content. **[VCI]**
- **Repo-level READMEs:** `Application\Features\EmployeeEvaluations\README.md`, `Application\Features\Payrolls\EmployeeLoans\README.md` — unrelated. **[VCI]**
- Therefore the unresolved decisions **U1 (Unpaid annual cap), U2 (Emergency balance init), U3 (>2-decimal rounding)** supplied as audit reference are **not documented anywhere in the backend repo**. This audit preserves them as **[UD]** and does not close or reinterpret them. Recommendation to record them is in §12 (R-6).

---

## 11. Risks and regression scenarios

| ID | Risk / regression scenario | Trigger | Impact | Confidence |
|---|---|---|---|---|
| RK-1 | **Host shutdown on first-run failure** (F-1) | DB unavailable at startup / unique-index race | Whole API process stops; all modules down | High (code + framework default) |
| RK-2 | **Year silently skipped** (F-2) | Any balance row exists for the year before job's first run | Employees missing balances until lazy/on-demand path; self-service view empty | High |
| RK-3 | **Partial year permanently incomplete** (F-2+F-8) | Job crashes mid-loop after some employees saved | Next run sees `AnyAsync == true` and aborts; remaining employees never back-filled by job | High |
| RK-4 | **Unique-violation 500 on concurrent leave requests** (F-3) | Two requests for same employee/type/year hit `GetBalanceAsync` simultaneously | User-facing 500 instead of graceful retry | Medium (race window small) |
| RK-5 | **Manual balance delete → silent re-creation with `UsedDays=0`** (F-4) | HR deletes a consumed balance; later leave request or (next-year) job runs | Lost consumption history; over-grant | Medium |
| RK-6 | **Multi-instance double execution** (F-9) | ≥2 app instances | Concurrent generation → RK-4; wasted work; no leader election | Medium (deployment-dependent) |
| RK-7 | **Inactive policy still grants** (F-5) | Deactivation implemented in future (DB edit today) | Balances created from retired policy | Low today (no API path), High if IsActive made editable per D9 |
| RK-8 | **Proration change regressions** (F-10, §8) | Any edit to `:76-118` with no tests | Wrong entitlements for mid-year hires; Sick masked by `Math.Min` | High (zero test coverage) |
| RK-9 | **Sick /12 mismatch surfaced to users** (§8.4) | Frontend shows `MaximumDaysPerYear/12` for Sick (1.83) while `DaysPerMonth=2` | UI/backend inconsistency; touches U3 | Medium |
| RK-10 | **Emergency requires Annual coverage** (`EmployeeLeaveService:387-391`) | Emergency request with low Annual balance | Rejected despite Emergency balance — behavior not in any approved decision | Confirmed behavior; product reaction **[RFI]** |

---

## 12. RECOMMENDATIONS (priority-ordered; proposals ONLY — nothing below is implemented or authorized)

> **[RC]** All items are recommendations for a future change-approval process. They do not represent existing behavior.

- **R-1 (P1) — Add failure isolation to `YearlyLeaveBalanceJob`:** wrap the loop body in `try/catch` with `ILogger` (mirror `TrackingChallengeCleanupJob.cs:35-73`), continue the 24 h cadence on failure, and rethrow/stop only on `OperationCanceledException` when `stoppingToken.IsCancellationRequested`. Addresses RK-1/F-1. *(Touches: `YearlyLeaveBalanceJob.cs` only.)*
- **R-2 (P1) — Replace the year-level `AnyAsync` guard with per-employee completion:** in `GenerateForYearAsync` (`LeaveBalanceGeneratorService.cs:166-180`), either remove the early return and rely on the existing per-row guard (`:56-67`) + unique index, or compute the missing `(employee, type)` set. Fixes RK-2/RK-3/F-2. Requires concurrency-safety discussion first (see R-3).
- **R-3 (P1) — Make duplicate-insert races non-fatal:** catch `DbUpdateException` for unique-index violations in `GenerateForEmployeeAsync` (treat as "already exists", skip) and/or in `EmployeeLeaveService.GetBalanceAsync`. Addresses RK-4/F-3.
- **R-4 (P2) — Enforce the approved `RequiresBalance` derivation (D1):** derive from `LeaveType` server-side; remove `RequiresBalance` from Create/Update DTOs or make them read-only. *(Blocked on nothing — D1 is approved.)*
- **R-5 (P2) — Implement D9 Update-side `IsActive`:** add `IsActive` to `UpdateLeavePolicyDto` + `UpdateAsync`, and add `IsActive` filtering to the generator (`LeaveBalanceGeneratorService.cs:43-45`) and `LeavePolicyService.GetAllAsync` so inactive policies stop granting. Decide read-side filtering for HR list endpoints at the same time.
- **R-6 (P2) — Record U1/U2/U3 in `TODO.md` (or a decisions doc)** exactly as supplied (unresolved), since no leave section exists in the repo (§10). Do not resolve them here.
- **R-7 (P3) — Add tests for `LeaveBalanceGeneratorService`:** proration for Jan/Dec hires, `Math.Min` cap, `RequiresBalance=false` skipping, duplicate-skip behavior, year-guard behavior, Emergency fixed-amount branch. Addresses RK-8/F-10.
- **R-8 (P3) — Clarify D4's "backend must NOT independently recalculate":** decide whether mid-year proration in `:76-118` is sanctioned (it recomputes from `DaysPerMonth`) and whether Sick seed `DaysPerMonth=2` vs `MaximumDaysPerYear=22` is intended — **this decision interacts with U3 [UD] and must not be closed without the product owner.**
- **R-9 (P3) — Evaluate D7 for `EmployeeSpecialLeaveService`:** once `MaximumDaysPerRequest` exists (it does not today), switch `:117-130` off `MaximumDaysPerYear`. **Blocked on the field existing — do not invent it.**
- **R-10 (P4) — Multi-instance safety:** document single-instance assumption or add a lightweight in-process/distributed guard before the first run (pattern: `AttendanceOperationCoordinator` used by the attendance seeder). Addresses RK-6.
- **R-11 (P4) — Replace bare `Exception` throws** in `LeaveBalanceGeneratorService.cs:33` and `EmployeeLeaveService.cs:1438` with typed failures so callers can map to 4xx.

**Explicitly NOT recommended without further evidence:** replacing the `BackgroundService`+`Task.Delay` pattern with Hangfire/Quartz (no evidence of a need — current cadence is adequate; adoption cost unproven); moving entitlement math out of `LeaveBalanceGeneratorService` (it is already the single shared owner — moving it would *create* duplication).

---

## 13. Questions that cannot be answered without resolving product decisions

1. **U1 (Unpaid annual cap):** should Unpaid leave have an annual cap? Implementation currently relies on "no cap" (`MaximumDaysPerYear=0` disables the check, `EmployeeLeaveService:449-455`). Resolving U1 either way may require seeder and validator changes. **[UD]**
2. **U2 (Emergency balance initialization):** implementation relies on `MaximumDaysPerYear=10` seeding an Emergency balance. If the approved "no `MaximumDaysPerYear` for Emergency" stands, the initialization mechanism must be designed — this audit will not invent one. **[UD]**
3. **U3 (>2-decimal rounding):** the Sick seed mismatch (22 vs 2×12=24, 22/12=1.8333…) cannot be judged correct or incorrect until U3 is resolved. **[UD]**
4. **D4 scope:** does "backend must NOT independently recalculate" forbid the mid-year proration in `LeaveBalanceGeneratorService.cs:76-118`, or only the /12↔*12 relationship check? **[RFI] [APD gap]**
5. **D5 extra rule:** why does Emergency require Annual coverage (`EmployeeLeaveService:387-391`), and is it approved? Not in the supplied decision list. **[RFI]**
6. **D7 field:** when (if ever) will `MaximumDaysPerRequest` be added? All D4/D7 validation recommendations are blocked on it. **[RFI]**
7. **[IA] interpretation:** is a direct `IApplicationDbContext.LeavePolicies` read inside `LeaveBalanceGeneratorService` consistent with "Leave Balance Service reads them", or must reads go through `ILeavePolicyService`? **[RFI]**
8. **D3 distinction:** should the generator distinguish Unpaid from Special (both currently identical skips), e.g., for future reporting? **[RFI]**

---

## 14. Evidence gaps

- **No runtime verification** (audit forbids running the app/tests): host-stop-on-exception (RK-1), race occurrence (RK-4), and actual 24 h timing are static conclusions.
- **No test evidence exists** for the generator/job (F-10) — behavior claims rest solely on source reading.
- **Database state unknown:** whether `LeavePolicy.IsActive` is ever `false` in the live DB, and whether partial-year balance rows exist, was not queried (read-only SQL was out of scope for this agent's instructions).
- **Frontend behavior** (the /12 and *12 two-way calculation per D4) was not inspected — outside this agent's exclusive backend scope; the backend side of D4 is reported as unimplemented regardless.
- **`MaximumDaysPerRequest` absence** is based on repo-wide grep (0 matches) — confirmed absence in backend source, but no design doc explains when/whether it is planned.

---

## 15. Files inspected (count)

**45 files** read in full or in substantial part:
`YearlyLeaveBalanceJob.cs`, `Infrastructure\DependencyInjection.cs`, `Infrastructure\MicroERP.Infrastructure.csproj`, `LeaveBalanceGeneratorService.cs`, `ILeaveBalanceGenerator.cs`, `EmployeeLeaveBalanceService.cs`, `EmployeeLeaveBalanceQueries.cs`, `LeavePolicy.cs`, `EmployeeLeaveBalance.cs`, `BaseEntity.cs`, `LeaveType.cs`, `SpecialLeaveType.cs`, `LeavePolicySeeder.cs`, `LeavePolicyConfiguration.cs`, `EmployeeLeaveBalanceConfiguration.cs`, `20260718215042_AddEmployeeLeaveBalances.cs`, `ApplicationDbContext.cs`, `LeavePolicyService.cs`, `CreateLeavePolicyDto.cs`, `UpdateLeavePolicyDto.cs`, `LeavePolicyDto.cs`, `CreateLeavePolicyDtoValidator.cs`, `UpdateLeavePolicyDtoValidator.cs`, `CreateLeaveBalanceDtoValidator.cs`, `UpdateLeaveBalanceDtoValidator.cs`, `CreateLeaveDtoValidator.cs`, `CreateSpecialLeaveValidator.cs`, `WorkforceHistoryMonthlyJob.cs`, `EvaluationPeriodAutoCloseJob.cs`, `RecruitmentExpirationJob.cs`, `TrackingChallengeCleanupJob.cs`, `AttendancePerformanceMonthlyJob.cs`, `AttendanceDailyJob.cs` (partial), `Program.cs` (partial), `EmployeeService.cs` (partial), `HiringService.cs` (partial), `EmployeeLeaveService.cs` (multiple ranges: 1-140, 140-469, 690-759, 865-1004, 1150-1329, 1380-1459), `EmployeeSpecialLeaveService.cs` (55-144, 360-528), `TODO.md` (partial), `docs\` (glob + grep), `MicroERP.API` (glob), `Application\DependencyInjection.cs` (grep), `MicroERP.API.csproj`/all csproj (grep).

Plus repo-wide greps for: `IHostedService|BackgroundService|AddHostedService|Hangfire|Quartz|Cron`, `MaximumDaysPerRequest` (0 hits), `LeaveBalanceGenerator` callers, `UsedDays` mutations, `DaysPerMonth` usages, `IsActive`+LeavePolic*, `Task.Delay|PeriodicTimer|Timer(|cron`, `Entitlement` (0 hits), `HostOptions|BackgroundServiceExceptionBehavior` (0 hits).
