# Leave Policy Window 2 — Agent 3 Report: Seeder, Background Service, Architecture, Tests (READ-ONLY)

**Agent:** Window 2 Agent 3 · **Date:** 2026-11-10
**Backend repository inspected:** `C:\Users\Hashem\source\repos\Micro ERP` (read-only)
**Deliverable:** this file only. `C:\Users\Hashem\source\repos\MicroERP.Frontend\LeavePolicy-W2-Agent3-Seeder-Background-Architecture-Report.md`

**Mode:** READ-ONLY documentation/planning. No application source, DTO, entity, service, controller, validator, configuration, migration, schema, test, or documentation file was created or modified (this report is the sole artifact). No builds, tests, migrations, seeders, database operations, application startup, endpoint calls, or git operations were performed. `scripts/i18n-pending/TODO.md` was read only (Coordinator-owned; not edited).

**Label key:**
- **[CD]** Confirmed product decision (authoritative; does NOT authorize implementation)
- **[VCI]** Verified current implementation (read from code on disk this window)
- **[RIC]** Required implementation change (derived from decisions/defects; NOT implemented)
- **[UTD]** Unresolved technical detail
- **[W1]** Work owned/deferred to Window 1
- **[W2-defer]** Work deferred by Window 1 to Window 2
- **[RFI]** Requires further investigation / evidence gap

Every significant finding cites file path + method + line numbers + actual behavior + confirmed-vs-potential status.

---

## 1. Scope & method

**Scope (this agent):** (1) `LeavePolicySeeder`; (2) `YearlyLeaveBalanceJob` + `LeaveBalanceGeneratorService.GenerateForYearAsync` gate; (3) DI registrations (Application/Infrastructure); (4) validator execution paths; (5) existing leave-domain tests; (6) Seeder → LeavePolicies → Generator → Background job architecture/integration.

**Inputs read (prior artifacts, not re-audited from scratch):**
- `LeavePolicy-Architecture-Audit-Final.md` (coordinator consolidation, C-01…C-19) — read in full.
- `LeavePolicy-Seeder-Audit.md` (Agent 4) — read in full.
- `LeavePolicy-Background-Service-Audit.md` (Agent 1) — read in full.
- `scripts/i18n-pending/TODO.md` sections: `## Leave Policy confirmed LeaveType rules (2026-11-08)` (line 895+), `## Leave Policy Window 1 — Multi-Agent Implementation (2026-11-10)` (line 943+), `## Leave Policy Window 2 — Decision closeout (2026-11-10)` (line 1029+) — read-only.

**Method:** static read-only inspection of current backend code (post-Window-1 state), targeted greps/globs, plus frontend spot-checks strictly limited to contract-integration questions (C-19). Prior audit findings were reused as baseline and **re-verified where they fall in scope**; several have materially changed because Window 1 implementation has landed in the backend (entity/DTO/migration/service/tests), which the audit reports (written before W1 implementation) do not reflect.

**Files inspected:** 27 files read in full or in targeted sections (backend 24, frontend 2, TODO/audit inputs counted separately below), plus ~15 targeted greps/globs touching ~25 additional files (migrations list, Tests tree, Validators folder, frontend `src` greps, backend `TODO.md`/`docs`). Total distinct files touched ≈ **50** (audit reports and TODO sections counted as inputs).

---

## 2. Verified seeder current state (value table + line refs) — [VCI]

**Execution model (unchanged from audit):** `LeavePolicySeeder.Seed(ModelBuilder)` (`MicroERP.Persistence\Seed\LeavePolicySeeder.cs:9-175`) is pure EF **`HasData`**, invoked from `ApplicationDbContext.OnModelCreating` (`MicroERP.Persistence\Context\ApplicationDbContext.cs:37` method, **`:72` call**). It reaches a database only via manual `dotnet ef database update` or test `EnsureCreated`; **never at startup** (`Program.cs` has no `Migrate`/`EnsureCreated`/`LeavePolicySeeder` call — re-verified this window: `Program.cs` contains no `Migrate|EnsureCreated` matches). Only HasData seeder in the repo.

**Field-by-field current values (all [VCI], read this window):**

| LeaveType | Id | DaysPerMonth | MaximumDaysPerYear | AllowNegativeBalance | MaxNegativeDays | RequiresBalance | MaximumDaysPerRequest | IsActive | Seeder lines |
|---|---|---|---|---|---|---|---|---|---|
| Annual (1) | -1 | 2.5 | **30** | true | 10 | true | **not in seeder → CLR default 0** | true (implicit) | `LeavePolicySeeder.cs:13-28` (MDY `:19`, DPM `:21`) |
| Sick (2) | -2 | **2** | **22** ← violates ×12 | false | 0 | true | not in seeder → 0 | true | `:31-46` (MDY `:37`, DPM `:39`) |
| Emergency (3) | -3 | 0 | **10** (load-bearing) | false | 0 | true | not in seeder → 0 | true | `:49-64` (MDY `:55`) |
| Unpaid (4) | -4 | 0 | **0** (= no cap) | false | 0 | false | not in seeder → 0 | true | `:67-82` (MDY `:73`) |
| Maternity (5) | -5 | 0 | 60 | false | 0 | false | not in seeder → 0 | true | `:85-100` (MDY `:91`) |
| Paternity (6) | -6 | 0 | 5 | false | 0 | false | not in seeder → 0 | true | `:103-118` (MDY `:109`) |
| BereavementFirstDegree (7) | -7 | 0 | 7 | false | 0 | false | not in seeder → 0 | true | `:121-136` (MDY `:127`) |
| BereavementSecondDegree (8) | -8 | 0 | 3 | false | 0 | false | not in seeder → 0 | true | `:139-154` (MDY `:145`) |
| Marriage (9) | -9 | 0 | 30 | false | 0 | false | not in seeder → 0 | true | `:157-172` (MDY `:163`) |
| Unknown (0) | — | — | — | — | — | — | — | — | not seeded (correct) |

**Corroborating evidence:**
- Model snapshot `MicroERP.Persistence\Migrations\ApplicationDbContextModelSnapshot.cs:2647-2773`: all 9 `HasData` rows carry `MaximumDaysPerRequest = 0` (`:2658, 2672, 2686, 2700, 2714, 2728, 2742, 2756, 2770`); Sick row = `DaysPerMonth = 2m`, `MaximumDaysPerYear = 22` (`:2667`, `:2673`); `IsActive = true` on all rows.
- Entity `Domin\Entities\Policies\LeavePolicy.cs:17` now declares `public int MaximumDaysPerRequest { get; set; }` — **Window 1 added this field** (audit baseline said "absent repo-wide"; that baseline is now stale).
- Seeder was **not modified by Window 1** (Sick still 22 at `:37`) — consistent with W1 Phase 0 §4 deferral of "Leave Policy Seeder behavior" to Window 2 (`TODO.md:998`).
- Seeder writes no `IsActive`/`CreatedOn`/`IsDeleted` literals; CLR initializers in `BaseEntity` supply `IsActive=true`, `IsDeleted=false` (audit-verified `BaseEntity.cs:15,17`; implicit values captured in snapshot).

**Execution-path nuance [VCI]:** W1's test fixture explicitly anticipates HasData rows: `Tests\MicroERP.LeavePolicyTests\LeavePolicyServiceTests.cs:30-34` reads `_context.LeavePolicies.ToList()` and `RemoveRange`s them in the constructor (InMemory provider, `:19-23`). Whether the InMemory store actually applied `HasData` without an explicit `EnsureCreated` is **[RFI] runtime behavior** (not executed this window).

---

## 3. Exact required seeder corrections + ownership (W1 vs W2) — [RIC] / [W2-defer]

> **No seeder edit, migration, backfill, or existing-record update is authorized by this report. Requirements only.**

### 3.1 Supersession reconciliation: D-I7 "Wave-1 BE code change" vs Window 1 Phase 0 §4 deferral

Two statements in `scripts/i18n-pending/TODO.md` conflict on *ownership timing*; both are preserved here precisely:

1. **D-I7 (2026-11-08, `TODO.md:885`, restated `:911`):** "fix the **seeder code constant** so Sick `MaximumDaysPerYear = DaysPerMonth x 12` (**22 → 24**, `LeavePolicySeeder.cs:35-39`) as a **Wave-1 BE code change**; **NO backfill** — no existing database record may be modified; existing policies retain their persisted values; **NO changes** to employee balances, entitlements, or historical records."
2. **Window 1 Phase 0 §4 (2026-11-10, `TODO.md:998`):** explicitly deferred to Window 2, do NOT repair in W1: "**(1) Leave Policy Seeder behavior**; (2) EmployeeSpecialLeaveService; (3) LeaveBalanceService…; (4) Background leave balance service/job; (5) cross-service accrual…". Reinforced by mission §2.4 (`TODO.md:956`): "actual **Seeder** and EmployeeLeaveBalance creation repairs belong to **Window 2**", and §2.6 (`:960`) for the Special service.

**Reconciliation (recorded exactly):** the **newer Window 1 Phase 0 deferral (2026-11-10) supersedes the earlier Wave-1 assignment (2026-11-08) for ownership/scheduling** — the seeder fix is now **Window 2 work**. The **decision content is unchanged and still authoritative**: Sick `MaximumDaysPerYear = DaysPerMonth × 12` (22 → 24), NO backfill, no existing record/balance/entitlement touched. Window 1's own supersession rule supports this reading (`TODO.md:1023`: "where they conflict with §1–§2 above, this section governs"). Empirical corroboration [VCI]: Window 1 did **not** edit `LeavePolicySeeder.cs` (Sick remains 22 at `:37`).

### 3.2 Field-by-field seeder requirement table

| # | Field / row | Current [VCI] | Required change [RIC] | Owner | Decision basis | Migration? |
|---|---|---|---|---|---|---|
| S1 | Sick `MaximumDaysPerYear` (`:37`) | **22** | **→ 24** (2 × 12), `DaysPerMonth` stays 2 (`:39`) | **Window 2** (content from D-I7; timing per W1 Phase 0 §4) | D-I7 `TODO.md:885/:911`; deferral `:998` | Any literal edit implies a future scaffolded migration (see §3.3) — **NOT authorized now** |
| S2 | Annual `:19/:21` | 2.5 / 30 | **none** (2.5×12=30 holds) | — | W1 §2.2 auto-calc model | no |
| S3 | Emergency `:55` (MDY=10), `:57` (DPM=0) | 10 / 0 | **none — keep 10** (manual MDY; load-bearing as balance grant source) | W1 owns the rule; seeder value retained | W1 §2.4 `TODO.md:956` ("Seeder's initial Emergency policy entitlement is 10 days") | no |
| S4 | Unpaid `:73` (MDY=0) | 0 | **none — keep 0** ("no annual cap"; do not invent another cap) | — | W1 §2.5 `TODO.md:958` (U1 resolved) | no |
| S5 | `RequiresBalance` (all 9 rows: `:27, :45, :63, :81, :99, :117, :135, :153, :171`) | Annual/Sick/Emergency=true; rest=false | **none — already matches the derived map** | — | `TODO.md:913` (derivation map); audit C-02 seeder half already PASS | no |
| S6 | `AllowNegativeBalance`/`MaxNegativeDays` | Annual true/10; Sick false/0; all others false/0 | **none** (Sick *may* be enabled by HR at runtime per Q-B6 `TODO.md:1044` — a service-level rule, not a seed change) | — | Q-B6; W1 §2.7 | no |
| S7 | `MaximumDaysPerRequest` (absent from all 9 objects; snapshot=0) | 0 everywhere | **UNRESOLVED — see §3.3** | **Ownership split / ruling needed** | Q-B3 `TODO.md:1043` vs W1 Phase 0 §4 `:998` vs Special value rules `:918/:960` | any value change ⇒ future migration |
| S8 | `IsActive` implicit true | true | none | — | D-I2 Option A (`TODO.md:884`) | no |
| S9 | Unknown(0) not seeded | absent | none (correct) | — | U4 Option C (`TODO.md:964`) | no |

### 3.3 `MaximumDaysPerRequest` seeding — which side does it fall on? (Q-B3 determination)

**What Window 1 delivered (Q-B3's W1 half) [VCI]:**
- Entity: `LeavePolicy.cs:17`.
- DTOs: `CreateLeavePolicyDto.cs:22`, `UpdateLeavePolicyDto.cs:17`, response `LeavePolicyDto.cs:28`.
- Migration: `Migrations\20261109230804_AddLeavePolicyMaximumDaysPerRequest.cs` — `AddColumn … nullable:false, defaultValue: 0` (`:13-18`) **plus explicit `UpdateData … value: 0` for rows -1…-9** (`:20-81`) = W1's "existing-record defaults + backfill" delivered as **0 for every row**.
- CRUD validation: `CreateLeavePolicyDtoValidator.cs:42-44` (≥0), `UpdateLeavePolicyDtoValidator.cs:40-45` (≥0 when supplied).
- Service persistence: `LeavePolicyService.cs:110` (create), `:251-253` (update, only when supplied).
- Mapping: `LeavePolicyMappings.cs:29`. Tests: `LeavePolicyServiceTests.cs:228-253, 493-520, 580-604`.

**Seeder-side facts [VCI]:** the seeder sets **no** `MaximumDaysPerRequest` literal for any of the 9 objects; EF captures the CLR default 0 into `HasData` (snapshot `:2658…:2770` = 0), consistent with the migration's default-0 backfill.

**Determination:**
- The **field, its contract, its migration, its existing-record default/backfill, and its CRUD validation = Window 1 ownership, already delivered** (Q-B3, `TODO.md:1043`). W2 must consume the field and must **not** modify or redesign it.
- The **seeder-literal question** is split by the two governing statements: W1 Phase 0 §4 (`:998`) defers "Leave Policy Seeder behavior" to Window 2, while Q-B3 assigns W1 only "existing-record defaults + backfill" (done: 0). **Recording the boundary precisely:** keeping the seeder at implicit-0 is *currently consistent* with W1's delivered defaults; **changing** seeder MDPR literals (e.g., seeding the five Special values) is a *seeder-behavior change* and therefore falls in **Window 2**, but the **values themselves are not defined by any approved decision** [UTD] — the audit's candidates (60/5/7/3/30, from current `MaximumDaysPerYear`) are recommendations only (audit §9 R4).
- **Risk if unresolved [VCI mechanism, potential impact]:** approved rules require the Special service to use `MaximumDaysPerRequest` as per-request duration (`TODO.md:918` rule 11; `:960` §2.6), but current Special duration still reads `MaximumDaysPerYear` (`EmployeeSpecialLeaveService.cs:122, :129` — [VCI]). When W2 (Agent 1) switches that read to `MaximumDaysPerRequest` while seed/backfill = 0, **every Special request would derive a 0-day maximum** → broken grants. The value question must be ruled before/with that switch.

### 3.4 Migration / backfill constraints (requirements only — nothing authorized)

- Any seeder literal change (S1, and S7 if values are approved) becomes effective only through a **new scaffolded EF migration**; EF diffs `HasData` vs snapshot and emits unconditional `UpdateData` on rows -1…-9, **reverting any manual API edits** on every environment where it is applied (mechanism confirmed by precedent `AddLeavePolicyRequiresBalance.cs` and W1's own `20261109230804:20-81`; not executed).
- **NO backfill** of existing records, balances, entitlements, or history is authorized (D-I7 `TODO.md:885`; audit §13.2).
- Already-persisted `EmployeeLeaveBalances` are unaffected by seed edits (generator per-row skip `LeaveBalanceGeneratorService.cs:56-67`) → future cohorts only; silent old/new cohort divergence is inherent and accepted by the "no backfill" rule.

---

## 4. Background job & gate inspection (file:line, failure scenarios) — [VCI]

### 4.1 Job (unchanged since audit — re-verified this window)

`Infrastructure\BackgroundJobs\YearlyLeaveBalanceJob.cs` (39 lines):
- ctor `:12-16` — injects `IServiceScopeFactory` **only** (no `ILogger`, no options).
- `ExecuteAsync` `:20-38`: loop `:23`; new scope per iteration `:25`; resolve `ILeaveBalanceGenerator` `:27-28`; `await GenerateForYearAsync(DateTime.UtcNow.Year, stoppingToken)` `:30-32`; `Task.Delay(24h)` `:34-36`.
- **No try/catch, no logging, no retry, no lock — confirmed [VCI].**

Registration: `Infrastructure\DependencyInjection.cs:89` (`AddHostedService<YearlyLeaveBalanceJob>`), reached from `Program.cs:69` (`AddInfrastructure`). Siblings registered at `:93, :97, :101, :105` (WorkforceHistory, EvaluationPeriodAutoClose, RecruitmentExpiration, TrackingChallengeCleanup); `AttendancePerformanceMonthlyJob` at `Program.cs:369`; two attendance jobs commented out `Program.cs:366-367`.

**Sibling contrast [VCI]:** `TrackingChallengeCleanupJob.cs:37-83` wraps scope+work in nested `try/catch`, logs via `ILogger` (`:58-61`, `:70-73`), rethrows/`break`s only on `OperationCanceledException when stoppingToken.IsCancellationRequested`. `YearlyLeaveBalanceJob` has none of this — the asymmetry the audit flagged (C-07) still exists.

**Host-failure mechanics [VCI code / potential behavior]:** `Program.cs` contains **no** `HostOptions` / `BackgroundServiceExceptionBehavior` override (grep = 0 matches) → .NET 8 default `StopHost` applies: any non-cancellation exception escaping `ExecuteAsync` stops the whole API host. Not runtime-observed (**[RFI]**, audit constraint).

### 4.2 Generator gate (`LeaveBalanceGeneratorService.GenerateForYearAsync`)

`Application\Features\Leaves\EmployeeLeaveBalances\Services\LeaveBalanceGeneratorService.cs` (181 lines):
- `GenerateForYearAsync` `:166-180`: `AnyAsync(x => x.Year == year)` `:169-172`; **`if (hasBalances) return;` `:174-175`** → year-level idempotency gate; else `GenerateForAllEmployeesAsync` `:177-179`.
- `GenerateForAllEmployeesAsync` `:145-163`: active-employee ID list (`x.IsActive`, BaseEntity flag) `:148-151`; sequential loop `:154-162` with `ThrowIfCancellationRequested` `:156`.
- `GenerateForEmployeeAsync` `:21-141`: employee load `:26-33` (bare `Exception("Employee not found")` `:33`); `HireDate.Year > year` early return `:38-39`; **policy read via `_context.LeavePolicies.AsNoTracking()` `:43-45`** (direct DbContext, no `IsActive` filter); `!RequiresBalance` skip `:51-52`; per-(employee,year,type) existence skip `:56-67`; full-year grant `:76-80`; mid-year proration for Annual/Sick `:86-101` (`Math.Round … AwayFromZero`); else fixed `MaximumDaysPerYear` (Emergency) `:104-109`; clamp `Math.Min(…, MaximumDaysPerYear)` `:115-118`; `Add` balance `:122-134`; **one `SaveChangesAsync` per employee `:139-140`** (no `BeginTransactionAsync` anywhere in the generator — grep confirmed).

### 4.3 Failure scenarios (exact mechanics)

| ID | Scenario | Code path | Outcome | Status |
|---|---|---|---|---|
| FS-1 | Any exception (DB outage, deadlock, unique-index race) on first run | `YearlyLeaveBalanceJob.cs:30-32` → propagates out of `ExecuteAsync:20-38`; no `HostOptions` override | **Whole API host stops** (.NET 8 default) | [VCI] code / potential runtime (C-07, RK-1) |
| FS-2 | Year already has ≥1 balance row (manual CRUD row, on-demand row, or prior partial run) | gate `:169-175` returns before any employee processed | Job is a **no-op for the rest of that year**; no backfill (C-06, RK-2) | [VCI] confirmed |
| FS-3 | Mid-loop crash after some employees saved (per-employee commits `:139-140`, no cross-employee transaction) | partial rows exist → next run hits FS-2 gate | **Year permanently incomplete**; remaining employees rely on lazy/on-demand paths only (RK-3) | [VCI] mechanism confirmed |
| FS-4 | Concurrent insert race (job vs lazy `GetBalanceAsync` `:1424`, two instances) passes check-then-insert `:56-67` | unique index `EmployeeLeaveBalanceConfiguration.cs:23-29` rejects → `DbUpdateException` from `:139-140` | In job: FS-1 (host stop). In request path: HTTP 500 | [VCI] code / race frequency [RFI] |
| FS-5 | Employee deleted between ID-list `:148-151` and per-employee call `:158` | bare `Exception` `:33` | FS-1 (host stop) | [VCI] code / potential |
| FS-6 | Employees created after the year's first successful run (gate now closed) | creation hooks `EmployeeService.cs:165-169`, `HiringService.cs:462-466`, lazy `GetBalanceAsync:1424` still work; **job never fills them** | partial coverage by design; self-service balance view can stay empty until a leave request | [VCI] (audit F-2) |
| FS-7 | Shutdown during `Task.Delay` `:34-36` | `OperationCanceledException` with `stoppingToken` | host treats cancellation-path exception as normal stop (framework) — **not** the FS-1 risk | [VCI] code / framework behavior [RFI] |
| FS-8 | Multi-instance deployment (no lock/leader election; contrast `AttendanceOperationCoordinator` singleton pattern, `Application\DependencyInjection.cs:160`) | N concurrent `GenerateForYearAsync` | duplicated work + FS-4 races | [VCI] mechanism / deployment-dependent |

**Also confirmed:** job contains **zero policy logic** (only resolves `ILeaveBalanceGenerator`) → intended-architecture compliance **at the job layer** holds [VCI]; all entitlement math lives in `LeaveBalanceGeneratorService` (single copy — audit §8 verified, no duplicate found this window).

---

## 5. DI & architecture integration view (incl. `ILeavePolicyService`-on-generator note)

### 5.1 Registrations [VCI]

- `Application\DependencyInjection.cs`: `AddValidatorsFromAssembly(Assembly.GetExecutingAssembly())` **`:105`**; Leaves region `:140-154`: `IEmployeeLeaveService` `:142`, `IEmployeeSpecialLeaveService` `:143`, `IEmployeeLeaveBalanceService` `:144`, **`ILeaveBalanceGenerator → LeaveBalanceGeneratorService` (scoped) `:145`**, **`ILeavePolicyService → LeavePolicyService` (scoped) `:146`**; `ILeaveAttachmentService` registered **twice** (`:147` and `:149` — last-wins duplicate, harmless but sloppy) [VCI].
- `Infrastructure\DependencyInjection.cs`: hosted jobs `:89-105` (see §4.1).
- `Program.cs`: `AddApplication()` `:67`, `AddInfrastructure()` `:69`; no `HostOptions`; no `AddFluentValidationAutoValidation` anywhere (grep 0).
- No circular DI: `LeavePolicyService` depends only on `IApplicationDbContext` + the two validators (`LeavePolicyService.cs:16-29`); `LeaveBalanceGeneratorService` depends only on `IApplicationDbContext` (`LeaveBalanceGeneratorService.cs:11-17`).

### 5.2 Verified chain (Seeder → LeavePolicies → Generator → Background job)

```
LeavePolicySeeder.Seed (HasData)                LeavePolicySeeder.cs:9-175
  └─ ApplicationDbContext.OnModelCreating:72      (build-time model; DB via manual migration)
       └─ LeavePolicies rows (unique index LeaveType; snapshot :2647-2773)
            ├─ LeaveBalanceGeneratorService.GenerateForEmployeeAsync:43-45  (direct DbContext read)
            │     └─ called by: YearlyLeaveBalanceJob:30-32 (24h loop)
            │                  EmployeeService.CreateAsync:165-169
            │                  HiringService:462-466
            │                  EmployeeLeaveService.GetBalanceAsync:1424 (lazy)
            ├─ EmployeeLeaveService.CreateAsync policy fetch (audit:163-172)
            ├─ EmployeeSpecialLeaveService.CreateAsync policy fetch (audit:63-75; duration :122,:129)
            └─ LeavePolicyService (CRUD; validators executed :71-83/:178-190)
```
Chain **confirmed** [VCI]; matches audit §9.

### 5.3 Architecture Interpretation RFI — Option B (generator must use `ILeavePolicyService`) — [CD] + integration note

**Decision (Window 2 closeout, `TODO.md:1047`):** "`LeaveBalanceGenerator` must obtain policies through `ILeavePolicyService`, NOT directly through `DbContext`; the policy service must own meaningful policy retrieval and domain validation responsibilities; do NOT create a duplicate service or superficial DbContext wrapper; inspect existing service contracts before proposing changes." (Agent 2 owns the service-contract inspection; below is the **generator-side/DI-side integration view**.)

**Current state [VCI]:** generator ctor takes only `IApplicationDbContext` (`LeaveBalanceGeneratorService.cs:11-17`) and reads `_context.LeavePolicies` directly at `:43-45` (no `IsActive` filter; only the global `IsDeleted` query filter applies).

**Integration facts for the change (generator/DI side):**
1. **Wiring is trivial and cycle-free [VCI]:** inject `ILeavePolicyService` (already scoped, `Application\DependencyInjection.cs:146`) into `LeaveBalanceGeneratorService`; both live in the Application layer; job resolves the generator inside a per-iteration scope (`YearlyLeaveBalanceJob.cs:25-28`) — scoped resolution works unchanged.
2. **Contract friction [VCI]:** `ILeavePolicyService` (`Interfaces\ILeavePolicyService.cs:7-27`) exposes only CRUD; `GetAllAsync`/`GetByIdAsync` return `Result<LeavePolicyDto>` where **`LeaveType` is a `string`** (`EmployeeLeaveBalances\DTOs\LeavePolicyDto.cs:10`) plus `LeaveTypeId:int` (`:8`). The generator needs the **enum** for the Annual/Sick branch (`LeaveBalanceGeneratorService.cs:94-95`) and for the per-row equality `x.LeaveType == policy.LeaveType` (`:61`). Minimum viable integration = map `(LeaveType)LeaveTypeId`; a typed read method (e.g., "policies for calculation") would be cleaner and is Agent 2's contract call [UTD].
3. **DTO carries everything else needed [VCI]:** `DaysPerMonth :16`, `MaximumDaysPerYear :19`, `RequiresBalance :31`, `IsActive :34`, `MaximumDaysPerRequest :28` — sufficient for skip logic, clamps, and a future `IsActive` gate.
4. **Failure semantics change [VCI]:** today a missing policy simply yields no row (generator iterates rows); `GetAllAsync` (`LeavePolicyService.cs:33-43`) returns `Result` with an empty list and never throws — same net behavior, but Option B makes the policy service the natural home for "meaningful retrieval + domain validation" (e.g., excluding `IsActive=false`).
5. **`IsActive` filtering placement [UTD]:** D-I8 Option A (`TODO.md:912`) says `IsActive=false` blocks **new entitlements** → generator must not create balances from inactive policies; the generator currently has no such filter (`:43-45`) and `LeavePolicyService.GetAllAsync` doesn't either (`:36-38`). Per Option B, the retrieval/filter belongs on the policy-service side; exact API shape = Agent 2 + W2 decision.
6. **Do not duplicate [RIC]:** do **not** add a second policy-reading path or move entitlement math out of `LeaveBalanceGeneratorService` (audit §12 explicit negative recommendation).

### 5.4 U-NEW-5 / Q-B4 integration view (general endpoint must reject new Special creation)

**Decision [CD]:** `TODO.md:1041` — Special types are created exclusively through the dedicated HR Special Leave workflow; the general endpoint must **reject** new Special creation; historical records remain intact.
**Current state [VCI]:** `EmployeeLeaveService.CreateAsync` has **no LeaveType allowlist** — repo grep of `EmployeeLeaves\Services\EmployeeLeaveService.cs` for `Special|Maternity|Bereavement|Marriage` returns only two unrelated `EmployeeSpecialLeaves` balance-restore queries (`:1460-1463`, `:1528-1531`). The dedicated path accepts all five via `Enum.IsDefined` (audit-verified). → **[RIC] implementation gap owned by Window 2 (Agent 1), visible from this architecture view.** Integration note: the rejection must land together with (a) the dead `CreateSpecialLeaveDtoValidator` 3-type list fix (§6) if validators are ever wired, and (b) legacy-row tolerance (existing rows untouched per decision).

### 5.5 C-18 (multiple balance writers) — DI-side view [VCI]

Unchanged from audit: writers = generator (insert-only), `EmployeeLeaveService` approve/cancel (raw `DbSet` mutation, explicit transactions), `EmployeeSpecialLeaveService` restore/re-apply (raw `DbSet`, no transaction), `EmployeeLeaveBalanceService` manual CRUD (**still zero references to `LeavePolicies`/`RequiresBalance`/`MaximumDays*`** — grep this window = 0 matches → no policy-cap enforcement there). Reads: report queries + self-service bypass the service (audit). Option B only fixes the *policy read* of one writer; **balance-writer consolidation remains an open Window 2 implementation concern.**

---

## 6. Validator execution-path inspection — [VCI]

**Registration:** `Application\DependencyInjection.cs:105` `AddValidatorsFromAssembly(...)` → every `AbstractValidator<T>` in the Application assembly is resolvable as `IValidator<T>`.

**Auto-validation:** **absent.** Grep across the backend for `AddFluentValidation|AutoValidate|AutoValidateValidators` = **0 matches**; `Program.cs` never calls any FluentValidation ASP.NET Core integration extension (only `AddApplication`/`AddInfrastructure`, `:67/:69`). `Micro ERP.csproj:12` references `FluentValidation.AspNetCore 8.6.3` but the package is inert without the registration call.

**Manual invocation — the ONLY leave-domain execution path [VCI]:**
- `LeavePolicyService.CreateAsync` injects `IValidator<CreateLeavePolicyDto>` (`:17, :23`) and calls `ValidateAsync` at `:71-83` (failure → `Result.Failure` with joined messages).
- `LeavePolicyService.UpdateAsync` injects `IValidator<UpdateLeavePolicyDto>` (`:18, :24`) and calls it at `:178-190`.

**Never executed (dead) leave validators [VCI]** — grep of `Application\Features\Leaves` for `IValidator|ValidateAsync` matches **only** `LeavePolicyService`:
1. `EmployeeLeaves\Validators\CreateLeaveDtoValidator.cs` (rules: IsInEnum `:10-12`, dates `:15-23`, start≤end `:25-28`, reason ≤500 `:30-33`)
2. `EmployeeLeaves\Validators\UpdateLeaveDtoValidator.cs`
3. `EmployeeLeaves\Validators\RejectLeaveDtoValidator.cs`
4. `EmployeeSpecialLeaves\Validators\CreateSpecialLeaveValidator.cs` — **dead 3-type allowlist** (`:12-25`: only BereavementFirst/Second/Marriage; **Maternity/Paternity excluded**) — latent trap: enabling validation before fixing this list would break Maternity/Paternity creation (audit §6.5 still valid)
5. `EmployeeLeaveBalances\Validators\CreateLeaveBalanceDtoValidator.cs`
6. `EmployeeLeaveBalances\Validators\UpdateLeaveBalanceDtoValidator.cs` (manual balance CRUD — service also has no policy-cap checks, §5.5)

**Leave-policy validators (now live) content [VCI]:** `CreateLeavePolicyDtoValidator.cs` — `IsInEnum :12-14`, **`NotEqual(Unknown)` `:17-19`**, DPM ≥0 `:22-24`, DPM ≤2 dp `:27-29`, MDY ≥0 `:32-34`, MaxNegative ≥0 `:37-39`, **MDPR ≥0 `:42-44`**, `When(AllowNegativeBalance)` MaxNegative >0 `:47-52`. `UpdateLeavePolicyDtoValidator.cs` — conditional rules `:11-53` incl. **MDPR ≥0 `:40-45`**; merged-state negative-balance validation is enforced in the **service** instead (`LeavePolicyService.cs:216-229`, W1 §2.8 Option C).

**Answer to "why leave validators never execute":** registration alone only makes `IValidator<T>` *resolvable*; execution requires either (a) MVC auto-validation (not registered), (b) explicit injection+call (done only by `LeavePolicyService`), or (c) explicit `Validate` in controller (absent — `LeavePolicyController` delegates straight to the service, `:62-84`). For every leave feature except Leave Policy CRUD, none of the three exists.

---

## 7. Audit-finding reconciliation (post-decision status)

| ID | Audit finding | Evidence re-checked this window | Status after approved decisions |
|---|---|---|---|
| **C-04** | Sick seed 2/22 violates ×12; no backend relationship validation | Seeder `:37/:39` still 22/2; snapshot `:2667/:2673` = 2/22. Backend relationship *validation* replaced by **service auto-calc**: `LeavePolicyService.CreateAsync:120-128` and `UpdateAsync:232-242` recompute `MDY = round(DPM×12)` for Annual/Sick and **ignore client MDY** for those types (tests `Create_Sick_WithClientMaximumDaysPerYear_IgnoresClientValue` `:646`, `Update_Annual_Recomputes…` `:313`) | **Split:** seed half = **implementation gap [W2-defer]** (fix 22→24 per D-I7 content; §3.1); API half = **resolved-by-decision + implemented differently** (relationship can no longer diverge for API-created/updated Annual/Sick; an explicit `DPM×12==MDY` validator rule is unnecessary for API traffic but seeder/HasData rows bypass it entirely) |
| **C-06** | Year-level idempotency gate skips backfill; mid-loop crash → permanently incomplete year | `LeaveBalanceGeneratorService.cs:169-175` unchanged; per-employee commits `:139-140`; no transaction | **Implementation gap [W2-defer]** (no product decision blocks it; D4-scope RFI resolution `TODO.md:1046` keeps proration but does not bless the gate) |
| **C-07** | Job has no try/catch → host stop risk | `YearlyLeaveBalanceJob.cs:20-38` unchanged (no try/catch/logger); `Program.cs` grep `HostOptions|BackgroundServiceExceptionBehavior` = 0; sibling `TrackingChallengeCleanupJob.cs:37-83` shows the target pattern; registration `Infrastructure\DependencyInjection.cs:89` | **Implementation gap [W2-defer]** — pure safety, zero product dependencies |
| **C-12** | Validators registered but never execute | Registration `Application\DependencyInjection.cs:105`; auto-validation absent (grep 0); manual invocation **now exists** for Leave Policy CRUD (`LeavePolicyService.cs:71-83, :178-190`); 6 leave-domain validators still dead (§6) | **Partially obsolete:** Leave Policy CRUD validators **execute** (Window 1 delivered). **Remaining gap:** request/balance validators still dead; dead 3-type Special allowlist still latent |
| **C-16** | Zero leave-domain tests | New: `Tests\MicroERP.LeavePolicyTests\LeavePolicyServiceTests.cs` (662 lines, ~24 `[Fact]/[Theory]` methods covering W1 CRUD contract: auto-calc, derived RequiresBalance `:151`, Unknown rejection `:109`, MDPR store/update/reject-negative `:228/:493/:580`, IsActive update `:451`, negative-balance merged state `:347`, Emergency manual MDY `:174`, duplicate guard `:291`); project + compiled artifacts (`bin\Debug\net8.0\MicroERP.LeavePolicyTests.dll`) exist. Grep Tests for `LeaveBalanceGenerator|YearlyLeaveBalanceJob|LeavePolicySeeder|GenerateForYear` → only the `NoOpLeaveBalanceGenerator` stub (`ConcurrencyTests\TestInfrastructure.cs:305-321`) | **Partially obsolete:** CRUD-layer coverage exists (W1). **Remaining gap:** zero tests for generator, yearly job, seeder values, special workflow, balance services, leave-request flows |
| **C-17** | Decision records absent from backend repo docs | Backend `TODO.md` re-grep for `leave/LeavePolicy` → only attendance/loan contexts (5 matches, unrelated); `docs\` grep for LeavePolicy/MaximumDaysPerRequest → no matches | **Still open for the backend repo** (decisions live only in frontend `scripts/i18n-pending/TODO.md` `:895/:943/:1029` + planned W2 docs `:1056-1066`). Backend-side recording remains a documentation-authorization item |
| **C-18** | Balance lifecycle split across ≥4 writers; manual CRUD bypasses policy caps | Re-confirmed: `EmployeeLeaveBalanceService` has **0** references to `LeavePolicies`/`RequiresBalance`/`MaximumDays*`; generator direct-DbContext policy read `:43-45`; job thin `:27-32`; report/self-service bypasses unchanged (audit) | **Implementation gap** (policy-read half is addressed by Option B decision `:1047` — still to implement; writer consolidation + cap enforcement remain open W2 work) |
| **C-19** (integration-relevant parts) | Frontend contract drift | Frontend `src` grep: **0** matches for `maximumDaysPerRequest`/`maxDaysPerRequest` and **0** for `maximumDaysPerYear`; FE types still declare `maxDaysPerYear` (`leavePolicy.types.ts:8, :18, :27`) and `requiresBalance` (`:11, :21, :30`); Create page still **sends** `requiresBalance` (`CreateLeavePolicyPage.tsx:98`), Update sends `requiresBalance`+`isActive` (`UpdateLeavePolicyPage.tsx:133-134`) — BE `CreateLeavePolicyDto` no longer has `RequiresBalance` (extra key ignored by default JSON binding) and BE emits `maximumDaysPerYear` (property `MaximumDaysPerYear`) | **Still open — integration dependency on the Window 1 frontend track** (status unknown to this agent). Static-confirmed drift; runtime unverified [RFI]. W2 backend work must not be sequenced as if the FE contract were aligned |

**Related decisions whose implementation status matters to this scope:**
- **RequiresBalance derivation (audit C-02)** — seeder already correct (S5); service-side derivation now implemented (`LeavePolicyService.RequiresBalanceFor :310-316`, DTO field removed from `CreateLeavePolicyDto.cs`); **[VCI]**.
- **D-I8 / IsActive** — Update-side editable delivered (`LeavePolicyService.cs:264-266`; `UpdateLeavePolicyDto.cs:20`); **consumer filtering (incl. generator) NOT implemented** → [RIC] for W2 (§5.3.5).

---

## 8. Missing tests + regression matrix (scenarios only — no tests written or run)

**Current coverage:** CRUD contract only (`LeavePolicyServiceTests`, in-memory, constructor wipes seeded rows `:30-34`). **Missing entirely:** seeder-value tests, generator tests, job tests, DI/architecture tests, validator-wiring tests, special-workflow tests, balance-writer tests, FE↔BE contract tests.

**Proposed regression matrix (scenarios; execution deferred):**

**A. Seeder / HasData**
- A1: Sick seed satisfies `DaysPerMonth × 12 == MaximumDaysPerYear` (2 → 24) after the W2 fix; fails if reverted to 22.
- A2: Annual 2.5/30 relationship holds; Emergency = 10/0 (manual MDY preserved); Unpaid MDY = 0 and `RequiresBalance=false`.
- A3: `RequiresBalance` map across all 9 rows equals the approved derivation (`TODO.md:913`).
- A4: Negative-balance fields: Annual true/10 only; Sick false/0; all others false/0.
- A5: `MaximumDaysPerRequest` seed values match the coordinator ruling (currently 0 everywhere — assert *whatever* is ruled; include the "Special values ≠ 0" case if approved).
- A6: No `Unknown(0)` row; all rows implicit `IsActive=true`, `IsDeleted=false`.
- A7: Model snapshot ↔ seeder consistency: scaffolding a migration after a seeder edit emits `UpdateData` **only** for the intended rows/fields (clobber list documented).

**B. Generator (`LeaveBalanceGeneratorService`)**
- B1: Prior-year hire → full `MaximumDaysPerYear`; mid-year hire Annual/Sick → `round(remainingMonths × DaysPerMonth, AwayFromZero)`; Emergency mid-year → fixed MDY (no proration); clamp `Math.Min` applies.
- B2: `RequiresBalance=false` types (Unpaid + 5 Special) never receive balances; existing `(employee,year,type)` rows skipped (insert-only).
- B3: **Gate behavior after C-06 fix:** year with *some* rows → remaining employees still processed (backfill works); year with all rows → no-op.
- B4: `HireDate.Year > year` early return; missing employee → typed error (not bare `Exception`).
- B5: **Option B:** policies obtained via `ILeavePolicyService` (assert no direct `LeavePolicies` DbSet read); `IsActive=false` policy excluded (once D-I8 filtering lands).
- B6: Unique-race: concurrent generation for same key → handled as "already exists", no 500/host stop.

**C. Background job**
- C1: simulated exception inside `GenerateForYearAsync` → logged, loop continues, host stays alive (C-07 regression).
- C2: cancellation during delay/work → clean shutdown, no error noise.
- C3: first-run DB failure at startup does not stop the API process; next cycle retries.
- C4: two concurrent scopes/instances → no host crash; duplicates handled (multi-instance note).

**D. Seeder → Generator → Job integration**
- D1: With HasData rows present (via `EnsureCreated` fixture), first year-run creates balances **only** for Annual/Sick/Emergency employees, values matching §2 table (post-fix Sick=24 for full-year hires).
- D2: After a seeder value change, already-existing `EmployeeLeaveBalances` are **not** modified (no-backfill guarantee).
- D3: Missing policy row for a type → graceful "Leave policy not found" on request; no balance row silently created.

**E. Special / endpoint integration (Agent 1 coupled)**
- E1: Dedicated endpoint accepts all 5 Special types; general endpoint **rejects** types 5–9 on Create (U-NEW-5) while legacy rows remain untouched.
- E2: Special duration derives from `MaximumDaysPerRequest` (post-switch), including boundary cases 0 / limit / limit+1 — with explicit coverage of the **seed=0** scenario until §3.3 is ruled.
- E3: Marriage once-ever, calendar-day duration, overlap restore/re-apply (per U-NEW-2) — transactional integrity assertions.

**F. Validators**
- F1: Leave Policy Create/Update rules actually execute (existing suite) incl. Unknown rejection, 2-dp, MDPR ≥0, negative-balance cross-field.
- F2: After wiring (and **after** fixing the 3-type list): Maternity/Paternity pass `CreateSpecialLeaveDtoValidator`; request validators (date order, reason length) execute; balance CRUD validators execute.
- F3: **Order-trap test:** enabling auto-validation with the current 3-type list must be caught (fails Maternity/Paternity) — documents why fix-first ordering is mandatory.

**G. Contract (FE↔BE)**
- G1: response field names consumed by FE types match actual JSON (`maximumDaysPerYear` vs `maxDaysPerYear` resolution); G2: FE no longer sends `requiresBalance`; G3: FE sends/consumes `maximumDaysPerRequest`; G4: `isActive` round-trip.

---

## 9. Window 1 integration dependencies

### 9.1 Delivered by Window 1 — W2 may consume now [VCI]
| Item | Evidence |
|---|---|
| `MaximumDaysPerRequest` entity property | `LeavePolicy.cs:17` |
| Create/Update/response DTOs | `CreateLeavePolicyDto.cs:22`, `UpdateLeavePolicyDto.cs:17`, `LeavePolicyDto.cs:28` |
| DB column + existing-record defaults/backfill = 0 for rows -1…-9 | `Migrations\20261109230804_AddLeavePolicyMaximumDaysPerRequest.cs:13-18, :20-81`; snapshot `:2658…:2770` |
| CRUD validation (≥0) | `CreateLeavePolicyDtoValidator.cs:42-44`, `UpdateLeavePolicyDtoValidator.cs:40-45` |
| Service persistence | `LeavePolicyService.cs:110, :251-253` |
| `RequiresBalance` derived, not user-editable | DTO field removed (`CreateLeavePolicyDto.cs`); `RequiresBalanceFor :310-316` |
| Annual/Sick MDY auto-calc (DPM×12, client MDY ignored) | `LeavePolicyService.cs:120-128, :232-242` |
| Emergency manual MDY | `LeavePolicyService.cs:243-248` |
| `Unknown(0)` Create rejection (service + validator) | `LeavePolicyService.cs:86-88`; validator `:17-19` |
| Update-side `IsActive` | `LeavePolicyService.cs:264-266`; `UpdateLeavePolicyDto.cs:20` |
| Negative-balance type constraints + merged-state Update validation | `LeavePolicyService.cs:139-152, :216-229` |
| CRUD test suite (~24 tests) | `Tests\MicroERP.LeavePolicyTests\LeavePolicyServiceTests.cs` |
| Migration artifact (single W1 leave migration) | `20261109230804_*` (only `202611*` migration present) |

### 9.2 NOT delivered / partial — W2 must not assume [VCI]/[RFI]
1. **Seeder untouched:** Sick still 22 (by design — deferred to W2, §3.1); no MDPR seeder literals.
2. **MDPR seed values for Special types = 0 everywhere** → blocking input for the Special-duration switch (§3.3) [UTD].
3. **FE contract not aligned (as of this inspection):** `maxDaysPerYear` naming, `requiresBalance` still sent, no `maximumDaysPerRequest` anywhere in `src` (§7 C-19). Whether the W1 FE track is in-flight/completed is unknown [RFI].
4. **W1 test execution unverified:** compiled artifacts exist (build happened); no run results inspected (execution not permitted).
5. **Generator/job/seeder/validators-wiring untouched by W1** (expected — W1 Phase 0 §4 deferrals).

### 9.3 What W2 can / cannot do until W1 contract is confirmed
- **Can:** consume `MaximumDaysPerRequest` read-side (validators/services/seeder once values are ruled); rely on derived `RequiresBalance` and service auto-calc MDY; rely on Update-side `IsActive`.
- **Cannot:** redesign or re-type the MDPR field (Q-B3, `TODO.md:1043`); modify W1-owned entity/DTO/migration; backfill or alter existing records/balances; seed MDPR values without a ruling (§3.3); assume FE alignment (G-matrix); switch Special duration to MDPR before values exist (0-day defect).
- **W1→W2 hand-off contracts still owed:** §2.11/Q-B7 recalculation workflow contract (`TODO.md:970, :1045` — bulk recalculation is explicitly W2/LeaveBalanceService scope), U3 accrual-architecture findings (`:988, :1014`).

---

## 10. Proposed implementation sequence (PROPOSALS ONLY — nothing authorized)

| Wave | Work | Depends on | Rationale |
|---|---|---|---|
| **0** | Coordinator rulings: (R1) MDPR seed values + which side seeds them (§3.3); (R2) whether/when a seeder migration may be scaffolded & applied (clobber risk, §3.4); (R3) Option B contract shape with Agent 2 (§5.3); (R4) confirm W1 FE-track status (C-19) | Documentation/decision authority only | Removes the only ownership/value ambiguities before code |
| **1** | **Job failure isolation:** try/catch + `ILogger` in `YearlyLeaveBalanceJob.ExecuteAsync` mirroring `TrackingChallengeCleanupJob.cs:37-83` (C-07) | Nothing (pure safety) | Highest risk, zero product coupling |
| **2** | **Gate replacement (C-06):** drop the year-level `AnyAsync` early-return in favour of per-employee/per-type completion (existing per-row guard `:56-67` + unique index); add `DbUpdateException` "already exists" handling (FS-4) | Wave 1 (so races don't kill host) | Fixes permanent-incomplete-year and race 500s together |
| **3** | **Option B:** generator obtains policies via `ILeavePolicyService` (+ typed read or `LeaveTypeId` mapping); add `IsActive` exclusion for new entitlements per D-I8 | R3 + Agent 2 contract | Architecture decision; keep entitlement math in generator |
| **4** | **Seeder corrections (code):** Sick `:37` 22→24; MDPR literals if R1 ruled (all 9 objects explicit); **no backfill, no existing-record changes** | R1+R2; migration apply separately authorized | Content already decided (D-I7); only timing moved to W2 |
| **5** | **Consumer repairs (Agent 1 coupled):** Special duration → `MaximumDaysPerRequest`; general endpoint rejects types 5–9 (U-NEW-5); overlap restore/re-apply per U-NEW-2 | Wave 4 values (else 0-day defect) + Wave 0 R1 | Ordered to prevent the 0-duration failure |
| **6** | **Validator execution:** fix `CreateSpecialLeaveDtoValidator` to the 5-type set **first**, then wire leave/balance validators (manual `IValidator<T>` pattern already proven in `LeavePolicyService`) | Wave 5 (or same wave) | Order trap (audit §6.5) |
| **7** | **Balance-writer consolidation (C-18)** start: policy-cap checks in manual balance CRUD; route reads/writes through `IEmployeeLeaveBalanceService`; typed errors (`:33`, `:1438`) | Waves 2–3 stable | Structural; after safety fixes |
| **8** | **Test matrix §8** — write + run in waves (A/B/C first, D/E/F/G as features land) | Corresponding waves | Regression net for an area with almost no coverage |
| **9** | **FE contract alignment** (C-19) + backend decision-recording (C-17) | R4 + documentation authorization | Integration closure |

Explicitly **excluded** from any wave until separately authorized: applying migrations to databases, backfills, recalculation of existing balances, changes to date/working-day semantics, resolving any still-open item in §11.

---

## 11. Unresolved technical details (recorded; answers NOT invented)

1. **MDPR seed values + seeder ownership boundary (§3.3):** who seeds Special `MaximumDaysPerRequest` (candidates 60/5/7/3/30 unapproved), and does that literal edit belong to W1's "defaults" or W2's "seeder behavior"? — needs coordinator ruling (R1).
2. **Migration authorization for seeder edits (§3.4):** Sick 24 (and any MDPR values) only take effect via a new migration that reverts manual edits; no migration is authorized (R2).
3. **Option B contract shape:** typed read-for-calculation method vs `(LeaveType)LeaveTypeId` mapping; where `IsActive` filtering lives; whether `GetAllAsync` semantics change (Agent 2 owns; §5.3.2/5.3.5).
4. **Gate-replacement concurrency design:** per-row guard + unique index vs distributed lock/leader election for multi-instance (FS-8; audit R-10 pattern `AttendanceOperationCoordinator`).
5. **U3 technical algorithm** (monthly distribution preserving exact annual totals, storage precision) — generator proration site is a deferred service (`TODO.md:988, :1014`); blocker-and-stop rule applies; no rounding rule may be invented.
6. **W1 FE track status** (C-19 drift observed; completion unknown) (R4).
7. **W1 test execution status** (bin artifacts imply build; results not inspected).
8. **Validator enabling strategy:** auto-validation vs explicit manual invocation (pattern precedent = manual); must not be enabled before the 5-type list fix.
9. **InMemory `HasData` behavior in `LeavePolicyServiceTests` ctor `:30-34`** (whether seed rows are actually present without `EnsureCreated`) — runtime [RFI].
10. **Q-B7/§2.11 recalculation workflow** (explicitly W2/LeaveBalanceService scope) — contract owed by W1, implementation here not designed.

---

## 12. Evidence gaps

1. **No database state inspected:** live `LeavePolicies` rows (manual edits? `IsActive=false`?), `__EFMigrationsHistory` coverage, partial-year `EmployeeLeaveBalances` — all unknown (no DB reads permitted).
2. **No runtime execution:** host-stop-on-exception (FS-1), gate behavior, validator execution over HTTP, race frequency (FS-4) are static conclusions; framework default assumed.
3. **No build/test/migration runs:** W1 test results unverified; compiled artifacts only prove a build occurred at some point.
4. **No git operations:** cannot distinguish committed vs working-tree state of Window 1 changes; cannot date W1 edits beyond migration file ID (`20261109230804`).
5. **Frontend contract drift is static-only** (property-name inference from C# → camelCase); no HTTP call verified it (C-19 remains [RFI] at runtime).
6. **Sibling jobs other than `TrackingChallengeCleanupJob`** not re-read this window (their try/catch patterns are audit-cited).
7. **Audit-era files not re-opened:** `LeaveBalanceReportQueries`, `MyEmployeeController`, `EmployeeService`/`HiringService` generator call sites — cited from the audit reports, not re-verified line-by-line this window (low risk: unchanged assumptions).
8. **`docs\DEPLOYMENT.md` deployment path** cited from audit; directory exists but content not re-read this window.

---

### Explicit confirmation
**NO IMPLEMENTATION. NO SOURCE/DTO/ENTITY/SERVICE/CONTROLLER/VALIDATOR/CONFIG/MIGRATION/SCHEMA/TEST/DOCUMENTATION EDITS. NO BUILDS, TESTS, MIGRATIONS, SEEDERS, DB OPERATIONS, APPLICATION STARTUP, OR GIT OPERATIONS. `scripts/i18n-pending/TODO.md` NOT MODIFIED. This report is the only file created.**

**Files inspected:** 27 read (full/targeted) + ~15 targeted greps/globs across ~25 additional files (≈50 distinct files, incl. 3 audit reports + 3 TODO sections as inputs).
**Report path:** `C:\Users\Hashem\source\repos\MicroERP.Frontend\LeavePolicy-W2-Agent3-Seeder-Background-Architecture-Report.md`
