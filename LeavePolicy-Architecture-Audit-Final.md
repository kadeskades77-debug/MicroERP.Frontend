# Leave Policy — Four-Agent Architecture Audit — FINAL CONSOLIDATED REPORT

**Coordinator consolidation of:**
- `LeavePolicy-Background-Service-Audit.md` (Agent 1)
- `LeavePolicy-Leave-Balance-Service-Audit.md` (Agent 2)
- `LeavePolicy-Special-Leave-Workflow-Audit.md` (Agent 3)
- `LeavePolicy-Seeder-Audit.md` (Agent 4)

**Backend repository audited:** `C:\Users\Hashem\source\repos\Micro ERP` (read-only)
**Mode:** READ-ONLY audit. No backend/frontend source, configuration, DTO, entity, service, validator, controller, DI, schema, seeder, or `TODO.md` was modified. No builds, tests, formatters, migrations, seeders, git state changes, application starts, or endpoint calls were performed. No database reads/writes were performed. This file and the four agent reports are the only artifacts created.
**Label key:** **[VCI]** Verified current implementation · **[APD]** Approved product decision · **[IA]** Intended architecture · **[UD]** Unresolved decision · **[RC]** Recommended change (NOT implemented) · **[RFI]** Requires further investigation.

---

## 1. Executive Summary

The four-agent audit is complete. The verified architecture is a **partially-compliant** implementation: the intended chain *Seeder → Leave Policies → Balance Generator → Background Job* exists and the background job contains **zero policy logic** (job-layer [IA] compliance **[VCI]**), but the approved product model is **not representable in the current schema** — `MaximumDaysPerRequest` **does not exist anywhere** in the backend (0 grep matches; verified independently by all four agents and by coordinator frontend check), so every Annual/Sick relationship rule and the entire Special per-request-limit model are **unimplemented**. `RequiresBalance` is **user-editable** (violating approved derivation), `LeavePolicy.IsActive` is a **dead column** (never read, not editable via Update), Special duration is derived from **`MaximumDaysPerYear`** at `EmployeeSpecialLeaveService.cs:117-130`, the general leave endpoint **accepts the five Special types** as ordinary pending leaves, the leave validators are **registered but never executed**, and there are **zero tests** for the leave domain.

Confirmed high-severity defects: (a) update-then-approve leaves Annual/Emergency leaves with zeroed day-splits so approval **consumes no balance** (`EmployeeLeaveService.cs:665-672`); (b) the yearly job's **year-level gate** (`LeaveBalanceGeneratorService.cs:169-175`) permanently skips backfill once any row exists for the year; (c) the job has **no try/catch**, so a first-run DB failure can stop the host (.NET 8 default `StopHost`); (d) Special create/cancel **mutates overlapping general leaves' `UsedDays`** with refund/proration/clamp defects and no transaction.

Four product decisions (**U1 Unpaid cap, U2 Emergency balance init, U3 rounding, U4 D-I10 validation**) plus five audit-surfaced decisions (**U-NEW-1..5**) remain **open and are recorded nowhere in the backend repo** — no implementation may close them. The Seeder is `HasData`-only (manual `dotnet ef database update`; never at startup), so any seed correction requires a **new migration that would revert manual policy edits** — none authorized.

---

## 2. Actual Verified Architecture

```
[Build time]  LeavePolicySeeder.Seed (HasData) ──► ApplicationDbContext.OnModelCreating:72
                     │  9 rows, Id −1..−9, IsActive=true (implicit)
[DB write time]  MANUAL `dotnet ef database update` only (docs\DEPLOYMENT.md:44-58)
                 (or EnsureCreated in test fixtures) — never at startup (Program.cs has no Migrate/EnsureCreated)

LeavePolicies table (unique index on LeaveType)
   │ read directly via IApplicationDbContext (no IsActive filter) at 4 sites:
   ├─ LeaveBalanceGeneratorService.GenerateForEmployeeAsync:43-45   (entitlement math owner)
   ├─ EmployeeLeaveService.CreateAsync:163-172                      (request policy fetch)
   ├─ EmployeeSpecialLeaveService.CreateAsync:63-75                 (special duration policy fetch)
   └─ LeavePolicyService (CRUD only — no calculation)

LeaveBalanceGeneratorService (single owner of entitlement math)
   │ called by 4 callers:
   ├─ YearlyLeaveBalanceJob (BackgroundService, host start + 24h, DependencyInjection.cs:89)
   │     — thin scheduler: zero policy logic (YearlyLeaveBalanceJob.cs:27-32) ✅ [IA] at job layer
   ├─ EmployeeService.CreateAsync:165-169        (employee creation)
   ├─ HiringService:462-466                      (recruitment hire)
   └─ EmployeeLeaveService.GetBalanceAsync:1409-1441  (lazy fallback; bare Exception → 500)

Consumption/restore (NOT owned by the balance service — split across services):
   EmployeeLeaveService.ApproveAsync:865-1066 / CancelAsync:1185-1404   (explicit transactions)
   EmployeeSpecialLeaveService.Restore…:362-450 / ReApply…:453-527       (no transaction)
   EmployeeLeaveBalanceService (manual HR CRUD — no policy cap checks)
   LeaveBalanceReportQueries / MyEmployeeController (reads bypass the service, SQL-side derived math)
```

**Policy calculation ownership [VCI]:** entitlement math (proration, cap, RequiresBalance skip) → `LeaveBalanceGeneratorService`; allocation waterfall + caps + negative-balance enforcement → `EmployeeLeaveService`; special duration → `EmployeeSpecialLeaveService`; manual balance CRUD → `EmployeeLeaveBalanceService`; seed values → `LeavePolicySeeder`. **No single service owns all balance logic** (single-owner [IA] not achieved).

---

## 3. Current End-to-End Data Flow

1. **Policy creation:** migration inserts 9 `HasData` rows (Ids −1..−9) → runtime `POST api/leave-policies` via `LeavePolicyController` → `LeavePolicyService.CreateAsync` (duplicate guard `:63-71`), user supplies `RequiresBalance` (`CreateLeavePolicyDto.cs:22`, written `:86`).
2. **Balance initialization:** generator loads all policies (`:43-45`), skips `!RequiresBalance` (`:51-52`), prorates Annual/Sick by `remainingMonths × DaysPerMonth` (`:94-101`), grants Emergency fixed `MaximumDaysPerYear` (`:104-109`), clamps `Math.Min(…, MaximumDaysPerYear)` (`:114-118`), inserts `EmployeeLeaveBalance{UsedDays=0}` guarded by per-row existence check (`:56-67`) + DB unique index `(EmployeeId, Year, LeaveType)`.
3. **Regular leave request:** `POST api/employees/leaves` → policy fetch by LeaveType → type branches (Sick cascade `:217-336`; Emergency double-gate `:343-396`; Annual negative-balance `:404-444`; no-balance cap `:449-455`) → Pending row.
4. **Approval:** day-split fields trusted, `UsedDays +=` inside explicit transaction (`:887-979`); no policy revalidation at approve time.
5. **Special leave request:** `POST api/special-leaves` → `Enum.IsDefined` (all 5 types) → policy lookup (no IsActive) → Marriage once-only → **duration = `policy.MaximumDaysPerYear`, calendar days** (`:117-130`, `:301-343`) → row created **hardcoded `Status=Approved`** (`:163`), creator = approver → `RestoreOverlappingLeaveBalancesAsync` mutates overlapping general leaves' `UsedDays` (no transaction).
6. **Background sweep:** `YearlyLeaveBalanceJob` → `GenerateForYearAsync(UtcNow.Year)` → **global gate: any row for year ⇒ return** (`:169-175`).

---

## 4. Agent Findings (file/method references)

### Agent 1 — Background Service (report: `LeavePolicy-Background-Service-Audit.md`, 45 files inspected)
- **[VCI]** Only leave background job: `YearlyLeaveBalanceJob` (`Infrastructure\BackgroundJobs\YearlyLeaveBalanceJob.cs:20-38`); no Hangfire/Quartz anywhere; registered `Infrastructure\DependencyInjection.cs:89`.
- **[VCI]** Job has **no try/catch/logging** (all 5 sibling jobs do); .NET 8 default `StopHost` can terminate the API on one DB error (F-1, RK-1).
- **[VCI]** Year-level idempotency gate (`LeaveBalanceGeneratorService.cs:169-175`) — one existing row skips every employee for the year; mid-loop crash leaves year permanently incomplete (F-2/RK-2/RK-3).
- **[VCI]** Layered duplicate prevention (year guard + per-row check + unique index `EmployeeLeaveBalanceConfiguration.cs:23-29`) but check-then-insert races unhandled → 500s (F-3).
- **[VCI]** Insert-only generator protects existing balances; the one reset path is hard delete `EmployeeLeaveBalanceService.DeleteAsync:149` → regeneration with `UsedDays=0` (F-4).
- **[VCI]** No renewal/rollover/accrual concept exists; eligibility = `BaseEntity.IsActive` only (F-6/F-7); no transaction/retry/lock in the pipeline (F-8/F-9); **zero tests** for generator/job (F-10).
- **[VCI]** Background job contains zero policy math → [IA] compliant **at job layer**; generator reads `LeavePolicies` directly via DbContext instead of `ILeavePolicyService` (**[RFI]** interpretation).
- **[VCI]** Policy *reads* duplicated across 4 services with differing failure semantics.

### Agent 2 — Leave Balance Service (report: `LeavePolicy-Leave-Balance-Service-Audit.md`, 63 files inspected)
- **[VCI]** Four initial-balance paths (employee create `:165`, hire `HiringService:462`, lazy `GetBalanceAsync:1409-1441`, yearly job) + manual CRUD with **no policy cap/RequiresBalance check** (`EmployeeLeaveBalanceService.cs:44-130`, R-03).
- **[VCI]** Policy selected **by LeaveType only** at 3 sites; **`policy.IsActive` never read anywhere** (0 grep matches) — dead column (R-12).
- **[VCI] Defect R-01:** `EmployeeLeaveService.UpdateAsync:665-672` zeroes all day-splits and redistributes **only for Sick** → updated-then-approved Annual/Emergency leave **consumes zero balance** (approve gates at `:916/:934` trust the fields). Static-confirmed, not runtime-executed.
- **[VCI]** `RequiresBalance` user-editable (`CreateLeavePolicyDto.cs:22`, `UpdateLeavePolicyDto.cs:19`, `LeavePolicyService.cs:86,132-133`) — flipping Annual to `false` eventually 500s requests (`:1437-1438`) (R-07).
- **[VCI]** `MaximumDaysPerRequest`: **0 matches** in backend and frontend — unused anywhere.
- **[VCI]** Special leaves touch balances **indirectly**: release/re-apply Annual/Sick/Emergency `UsedDays` for overlapping leaves (`EmployeeSpecialLeaveService.cs:362-527`), non-transactional, `TotalDays`-vs-`AnnualDays`/year-split asymmetry vs approve path (R-05).
- **[VCI]** Report/self-service reads bypass the service (`LeaveBalanceReportQueries.cs:68-81,101-135` SQL-side `RemainingDays`/`UsagePercentage`; `MyEmployeeController.cs:171-175`) (R-11).
- **[VCI]** Emergency: full 10 days even for mid-year hires, no proration (`:104-118`); **no dedicated emergency init mechanism** — U2 documented, not invented. Emergency requests gated on **both** Emergency and Annual remaining but consume only Emergency (`:387-395`, Q-B1).
- **[VCI]** Unpaid (U1): cap check requires `MaximumDaysPerYear > 0` (`:449-455`); seed = 0 ⇒ **current code = "no cap" interpretation**.
- **[VCI]** No renewal/accrual; delete = hard; **zero balance tests** (only `NoOpLeaveBalanceGenerator` stub).

### Agent 3 — Special Leave Workflow (report: `LeavePolicy-Special-Leave-Workflow-Audit.md`, ~52 files + ~25 greps)
- **[VCI]** End-to-end flow traced: `EmployeeSpecialLeavesController.Create:30-42` → `EmployeeSpecialLeaveService.CreateAsync:35-224`; `CreateSpecialLeaveDto` has **no duration field**; duration **derived server-side** = `policy.MaximumDaysPerYear`, **calendar days** (`:117-130`, calculators `:301-343` byte-identical).
- **[VCI] Exact duration-validation answer:** no explicit validation on the dedicated path (enforced only by construction); the **only explicit max check in the codebase** is `EmployeeLeaveService.cs:449-455` (general path, working days, `MaximumDaysPerYear`, `!RequiresBalance` only).
- **[VCI]** Two conflicting duration semantics: general = **working days** (excludes Fridays only, holidays, approved specials; `:1444-1510`) vs special = **calendar days** (U-NEW-4).
- **[VCI]** No approve/reject flow: created hardcoded `Status=Approved` (`:163`), creator recorded as approver; `RejectSpecialLeaveDto` orphaned; approval permissions seeded (`HRPermissions.cs:103-107`) but consumed by nothing (U-NEW-1).
- **[VCI] Bypass 1:** `POST api/employees/leaves` accepts `LeaveType` 5–9 with no allowlist → special types leak as Pending ordinary leaves, skipping Marriage-once/special-overlap rules.
- **[VCI] Bypass 2:** `PUT api/employee-leaves/{id}` (`:577-806`) has **zero** max-duration/policy validation.
- **[VCI]** Balance interaction: special record consumes nothing (generator skips `!RequiresBalance` `:51-52`) ✅ but create/cancel **mutate overlapping general leaves** with defects: full-`TotalDays` refund without proration (`:381-400`), clamp asymmetry (restore clamps ≥0 `:397-398`, re-apply unclamped `:485`), missing Sick→`AnnualDays` branch (`:381`,`:472`), no transaction (U-NEW-2).
- **[VCI] Validators never execute:** registered (`DependencyInjection.cs:105`) but no auto-validation in `Program.cs` and no `IValidator<` injection in leave features → all leave validators are dead code; the dead `CreateSpecialLeaveDtoValidator` lists only 3 of 5 types (would break Maternity/Paternity if enabled before fixing, §6.5).
- **[VCI]** All five types accepted by dedicated endpoint (`Enum.IsDefined`); per-type limits come solely from seeded `MaximumDaysPerYear` (7/3/30/60/5); Marriage = only special rule (once-ever); no annual cumulative cap exists (G6 compliant).
- **[VCI]** `LeavePolicy.IsActive` never read/written; inactive policies still authorize creation (U-NEW-3).
- **[VCI]** **Zero tests** for the workflow (one historical test file deleted per `TODO.md:218`).

### Agent 4 — Leave Policy Seeder (report: `LeavePolicy-Seeder-Audit.md`, 31 files + 12+ greps)
- **[VCI]** `LeavePolicySeeder.Seed` (`MicroERP.Persistence\Seed\LeavePolicySeeder.cs:9-175`) is pure EF **`HasData`** invoked from `ApplicationDbContext.OnModelCreating:72`; reaches DB only via **manual `dotnet ef database update`** (`docs\DEPLOYMENT.md:44-58`) or test `EnsureCreated`; **never at startup**; only HasData seeder in the repo.
- **[VCI] Complete seeded table:** Annual −1 (2.5/30/true/10/true) · Sick −2 (2/22/false/0/true) · Emergency −3 (0/**10**/false/0/true) · Unpaid −4 (0/**0**/false/0/false) · Maternity −5 (60) · Paternity −6 (5) · BereavementFirst −7 (7) · BereavementSecond −8 (3) · Marriage −9 (30) — all Special `RequiresBalance=false` ✓, `IsActive=true` implicit, **`MaximumDaysPerRequest` not seeded because the field does not exist**.
- **[VCI] Sick arithmetic FAIL:** `DaysPerMonth=2 × 12 = 24 ≠ MaximumDaysPerYear=22` (`:37-39`); Annual 2.5×12=30 ✓; original seed was consistent (1.25/15), changed to 2/22 by `AddPaidAndUnpaidDays…:61`; **no backend ×12 validation exists** (entangled with U3).
- **[VCI]** No upsert anywhere — insert-once; app reruns never touch policy rows; **overwrite risk is migration-only**: a future seed edit scaffolded as a migration emits unconditional `UpdateData` on rows −1..−9, reverting manual API edits (precedent `AddLeavePolicyRequiresBalance.cs:23-49`).
- **[VCI]** `RequiresBalance` seed values match approved classification exactly; but API can flip them (`LeavePolicyService.cs:86,132-133`).
- **[VCI]** Unique index `LeaveType` (`LeavePolicyConfiguration.cs:17-18`) + app guard (`LeavePolicyService.cs:63-71`); seed rows hard-deletable via API; missing policy ⇒ graceful "Leave policy not found" (`EmployeeLeaveService.cs:170-172`, `EmployeeSpecialLeaveService.cs:71-75`); missing balance with policy present ⇒ bare `Exception` → 500 (`EmployeeLeaveService.cs:1437-1438`).
- **[VCI]** Dependency chain verified: Seeder → LeavePolicies → `LeaveBalanceGeneratorService` → `YearlyLeaveBalanceJob` — intended chain **confirmed**.
- **[VCI]** U5 check: backend `TODO.md` + `docs\` contain **no leave-policy U1–U5 records** (coordinator re-verified: 5 leave-word matches in `TODO.md`, all attendance-seeder context).

### Coordinator supplemental evidence (frontend, read-only)
- Frontend has **no `MaximumDaysPerRequest`, no `/12`↔`*12` two-way calculation** anywhere in `src` (0 matches for `perRequest`, `/12`, `12*`); `leavePolicySchemas.ts:10-15` only checks `min(0)` on `daysPerMonth`/`maxDaysPerYear`. **[APD] §3.2's frontend behavior is also unimplemented** (frontend was outside the four agents' exclusive scope; checked for the compliance matrix).
- Frontend `leavePolicy.types.ts` expects `maxDaysPerYear`/`leaveTypeName`/`isActive` while backend DTO per Agent 2 lacks `isActive` and (per camelCase serialization) emits `maximumDaysPerYear` — **potential contract drift [RFI]**, not runtime-verified.
- Frontend `UpdateLeavePolicySchema` sends `isActive` (`leavePolicySchemas.ts:39`) which backend `UpdateLeavePolicyDto` **does not bind** — drift confirmed at contract level.

---

## 5. Cross-Service Dependency Map

| From → To | Relationship | Evidence | [IA] alignment |
|---|---|---|---|
| Seeder → LeavePolicies | `HasData` insert (manual migration) | `ApplicationDbContext.cs:72`; `LeavePolicySeeder.cs:11` | ✅ |
| Background Job → Balance layer | `ILeaveBalanceGenerator.GenerateForYearAsync` | `YearlyLeaveBalanceJob.cs:27-32` | ✅ job has no policy calc |
| Balance Generator → LeavePolicies | **direct DbContext read**, no `IsActive`, via `ILeavePolicyService`? **No** | `LeaveBalanceGeneratorService.cs:43-45` | ⚠️ interpretation [RFI] |
| EmployeeLeaveService → Balance layer | lazy `ILeaveBalanceGenerator` + **raw `DbSet` mutation** | `:1409-1441`, `:898-979`, `:1234-1318` | ⚠️ bypasses `IEmployeeLeaveBalanceService` |
| EmployeeSpecialLeaveService → Balance layer | **raw `DbSet` mutation only**, no service injection | `:362-527` | ⚠️ bypasses service |
| MyEmployeeController → Balance reads | queries directly, bypasses service | `:155-178` | ⚠️ bypasses service |
| Report queries → Balance math | SQL-side derived `RemainingDays`/`UsagePercentage` | `LeaveBalanceReportQueries.cs:68-81` | ⚠️ duplicated derivation |
| EmployeeService / HiringService → Generator | on-demand generation | `:165-169` / `:462-466` | ✅ shared owner |
| Policy CRUD → all consumers | user-editable `RequiresBalance` can break any consumer | `LeavePolicyService.cs:86,132-133` | ❌ violates derivation |

**No circular DI dependencies found.** Unnecessary dependencies = consumers bypassing `IEmployeeLeaveBalanceService` (structural, not circular).

---

## 6. Approved Decision Compliance Matrix

| Requirement | Seeder | Leave Balance | Background | Special Workflow | Status |
|---|---|---|---|---|---|
| RequiresBalance mapping (derived, not editable) | **PASS** (seed values match classification exactly) | **FAIL** (user-editable via `LeavePolicyService.cs:86,132-133`; generator merely *consumes* flags) | **PARTIAL** (generator skips `!RequiresBalance` correctly; no derivation enforcement — enforcement belongs to policy layer) | **FAIL** (editable flag can make a Special type unlimited on the general path — Agent 3 §9.1) | **FAIL** |
| Annual/Sick limits (Max/Year + Max/Request, relationship validated) | **FAIL** (Sick 2×12=24≠22; no relationship logic; `MaximumDaysPerRequest` absent) | **FAIL** (field absent; no relationship validation; storage is `int` days) | **NOT IMPLEMENTED** (job/generator never validate relationship; prorates from `DaysPerMonth` independently) | **NOT APPLICABLE** (Annual/Sick not in Special workflow) | **FAIL** |
| MaximumDaysPerRequest (field existence) | **NOT IMPLEMENTED** (not seeded — field absent) | **NOT IMPLEMENTED** (0 grep matches) | **NOT IMPLEMENTED** (0 grep matches) | **FAIL** (duration uses `MaximumDaysPerYear`, `:117-130`) | **NOT IMPLEMENTED / FAIL** |
| Special duration validation uses per-request limit | **FAIL** (values stored in `MaximumDaysPerYear`) | **NOT APPLICABLE** (no duration logic) | **NOT APPLICABLE** | **FAIL** (`EmployeeSpecialLeaveService.cs:117-130` uses `MaximumDaysPerYear`; only explicit max check `EmployeeLeaveService.cs:449-455` also uses it) | **FAIL** |
| Emergency balance behavior (no limit fields; init per U2) | **BLOCKED BY UNRESOLVED DECISION** (seeds `MaximumDaysPerYear=10` — load-bearing) | **BLOCKED BY UNRESOLVED DECISION** (generator `:104-118` uses the 10; no other mechanism exists) | **BLOCKED BY UNRESOLVED DECISION** (inherits via generator) | **NOT APPLICABLE** (Emergency not Special) | **BLOCKED BY UNRESOLVED DECISION (U2)** |
| Unpaid annual cap | **BLOCKED BY UNRESOLVED DECISION** (seeds `MaximumDaysPerYear=0` = "no cap" reading) | **BLOCKED BY UNRESOLVED DECISION** (cap guard `:449-455` requires `>0` ⇒ no cap today) | **NOT APPLICABLE** (Unpaid skipped — `RequiresBalance=false`) | **NOT APPLICABLE** (Unpaid not Special; shares the general no-balance branch) | **BLOCKED BY UNRESOLVED DECISION (U1)** |
| Inactive policy behavior (editable Update; filtered) | **PARTIAL** (seeds `IsActive=true` ✓, but column inert — never read by any consumer) | **FAIL** (never filtered at any of 3 policy lookups; not editable in `UpdateLeavePolicyDto`; dead column) | **FAIL/latent** (generator `:43-45` no `IsActive` filter — latent because API cannot set it false today) | **FAIL** (create lookup `:63-67` ignores `IsActive`) | **FAIL** |
| Negative balance consistency (Annual/Sick only, disabled⇒0, ≥0) | **PASS** (seed: Annual true/10, Sick false/0, all others false/0 — matches approved) | **PARTIAL** (enforcement only in Annual create branch `:428-433`; not re-checked at approve; validators allow enabling for *any* type; validator wrongly requires `MaxNegativeDays>0` when enabled — contradicts "zero allowed") | **NOT APPLICABLE** (job never touches negative fields) | **FAIL** (API exposes the pair for Special types — Agent 3 G10) | **PARTIAL** |
| Existing balance preservation (no unintended resets) | **NOT APPLICABLE** (seed edits affect only *future* balances; migration risk documented) | **PARTIAL** (insert-only + per-row guard + unique index ✓; but hard-delete→regenerate resets `UsedDays` `:149`; update-then-approve zeroes consumption `:665-672`; manual CRUD no caps) | **PARTIAL** (insert-only ✓; but year gate `:169-175` blocks backfill, mid-loop crash ⇒ incomplete year, no error handling ⇒ host stop) | **FAIL/PARTIAL** (special record consumes nothing ✓; but create/cancel mutate other balances with refund/clamp/proration defects, non-transactional) | **PARTIAL** |

Statuses use the mandated vocabulary. **No cell is marked PASS merely because a similarly named field exists** — each cites consumed behavior.

---

## 7. Confirmed Defects and Inconsistencies

**Confirmed (static code evidence, [VCI]):**

| ID | Defect | Evidence |
|---|---|---|
| C-01 | `MaximumDaysPerRequest` absent repo-wide → entire approved per-request model unimplemented; Special duration uses `MaximumDaysPerYear` | `LeavePolicy.cs:6-18` (field absent); `EmployeeSpecialLeaveService.cs:117-130`; 0 grep matches (4 agents + coordinator) |
| C-02 | `RequiresBalance` user-editable in Create/Update → runtime can break approved classification | `CreateLeavePolicyDto.cs:22`; `UpdateLeavePolicyDto.cs:19`; `LeavePolicyService.cs:86,132-133` |
| C-03 | `LeavePolicy.IsActive` dead: never read anywhere, not editable on Update (violates D9 Update side) | 0 grep matches for policy `IsActive` reads; `UpdateLeavePolicyDto.cs:5-20` lacks field |
| C-04 | Sick seed violates ×12 relationship (2/22=24); no backend relationship validation | `LeavePolicySeeder.cs:37-39`; `CreateLeavePolicyDtoValidator.cs:11-37` |
| C-05 | Update-then-approve consumes **zero** balance for Annual/Emergency (allocations zeroed, redistribution Sick-only) | `EmployeeLeaveService.cs:665-672` vs approve gates `:916/:934` |
| C-06 | Year-level gate makes yearly job a near no-op and blocks mid-year backfill/crash recovery | `LeaveBalanceGeneratorService.cs:169-175` |
| C-07 | `YearlyLeaveBalanceJob` has no try/catch → unhandled exception stops the host (.NET 8 default) | `YearlyLeaveBalanceJob.cs:20-38`; no `HostOptions` override in `Program.cs` |
| C-08 | General endpoint accepts Special `LeaveType` 5–9 → bypasses Marriage-once, special overlap, approved-only design | `EmployeeLeaveService.cs:97-572` (no allowlist); `LeaveType.cs:15-23` |
| C-09 | `PUT api/employee-leaves/{id}` has zero max-duration/policy validation → create-time guard sidestepped | `EmployeeLeaveService.cs:577-806` |
| C-10 | Two conflicting duration semantics: special = calendar days; general = working days (Fridays+holidays+approved specials excluded) | `EmployeeSpecialLeaveService.cs:301-343` vs `EmployeeLeaveService.cs:1444-1510` |
| C-11 | Special create/cancel balance restore/re-apply: full-`TotalDays` refund without proration, clamp asymmetry, missing Sick→`AnnualDays` branch, non-transactional | `EmployeeSpecialLeaveService.cs:180-186, :249-263, :381-400, :472-487` |
| C-12 | All leave validators registered but **never executed** (no auto-validation, no manual invocation) → dead 3-type special allowlist, no DTO-level rules run | `DependencyInjection.cs:105`; 0 matches `AddFluentValidation*/AutoValidate`; 0 `IValidator<` in Leaves |
| C-13 | Emergency requires **both** Emergency and Annual coverage but consumes only Emergency (undocumented rule) | `EmployeeLeaveService.cs:362-395` |
| C-14 | Negative-balance rules not type-restricted at API; validator contradicts "zero allowed when enabled"; not re-enforced at approve | `CreateLeavePolicyDtoValidator.cs:31-36`; `EmployeeLeaveService.cs:428-433` |
| C-15 | Special approval workflow unwired: auto-Approved at create, orphan `RejectSpecialLeaveDto`, seeded approval permissions unused | `EmployeeSpecialLeaveService.cs:163`; `HRPermissions.cs:103-107` |
| C-16 | **Zero tests** for leave policy/balance/special/generator (only `NoOpLeaveBalanceGenerator` stub) | `Tests\` grep by Agents 1–3 |
| C-17 | U1/U2/U3/U5 recorded **nowhere** in backend repo (`TODO.md`, `docs\`) — decision-loss risk | All four agents' U5 checks + coordinator re-verification |
| C-18 | Balance lifecycle split across ≥4 writers; manual CRUD bypasses policy caps; self-service/report reads bypass service | Agent 2 §3, §11 |
| C-19 | Frontend lacks the approved `/12`↔`*12` two-way calculation too; contract drift on `isActive`/`maxDaysPerYear` | `leavePolicySchemas.ts:10-15`; `leavePolicy.types.ts` vs backend DTO |

**Cross-report contradiction found and resolved:** Agent 1's seeder/background table states Maternity/Paternity are "rejected by `CreateSpecialLeaveDtoValidator` and routed via regular leave". **Agent 3's evidence takes precedence:** validators never execute (no auto-validation registration, no manual invocation — statically confirmed), so the dedicated service **accepts all five types** via `Enum.IsDefined` (`EmployeeSpecialLeaveService.cs:41-45`). The dead validator's 3-type list is latent only (would bite if validation is enabled before fixing the list). All other shared findings (field absence, seed values, generator behavior, IsActive, RequiresBalance, job thinness) **agree across all four reports**.

---

## 8. Potential Risks Requiring Further Investigation

| ID | Risk | Why open |
|---|---|---|
| P-01 | Runtime behavior of validators (statically dead, never HTTP-probed — audit forbids app start) | [RFI] |
| P-02 | Live DB state: any `IsActive=false` rows, operator-edited `RequiresBalance`, legacy `EmployeeLeaves` rows with types 5–9, partial-year balance rows | [RFI] — no DB reads permitted |
| P-03 | JSON wire contract drift (backend `maximumDaysPerYear` vs frontend `maxDaysPerYear`; `isActive` bind failure) | [RFI] — camelCase inference only, no runtime call |
| P-04 | Race frequency of check-then-insert duplicates and multi-instance double execution of the yearly job | [RFI] — concurrency observation needed |
| P-05 | Host-stop-on-exception (framework default assumed; no override found, not observed live) | [RFI] |
| P-06 | Magnitude of restore/re-apply balance drift (inflation/deflation) | [RFI] — needs data sample |
| P-07 | Attendance consumer coupling: `AttendanceCalculator.cs:41-48` treats **any-status** special leave as OnLeave vs Approved-only elsewhere — status-flow changes ripple | [RFI] — Agent 3 §5 |
| P-08 | Generator treats only `BaseEntity.IsActive`; possible divergence with `EmployeeStatus` (OnLeave/Suspended) | [RFI] — Agent 1 F-7 |
| P-09 | Missing-balance-with-policy-present path throws bare `Exception` → 500 (e.g., `HireDate.Year > year` early return) | static-confirmed path, runtime frequency unknown |

---

## 9. Recommended Changes Grouped by Service (proposals ONLY — none implemented, none authorized)

**Leave Policy Service / DTOs / Validators**
1. Derive `RequiresBalance` from `LeaveType` server-side; remove from Create/Update DTOs (approved D1 — not blocked). *(Agents 1–4 R-items converge.)*
2. Add `IsActive` to `UpdateLeavePolicyDto`/`LeavePolicyService.UpdateAsync` (D9) — **filtering semantics must wait for Q-B5/U-NEW-3**.
3. Constrain `AllowNegativeBalance`/`MaxNegativeDays` to Annual & Sick; allow `MaxNegativeDays=0` when enabled (align with APD §3.6).
4. Make validators actually execute (manual `IValidator<T>` or auto-validation) — **order: fix `CreateSpecialLeaveDtoValidator` to the 5-type set FIRST** (Agent 3 R7 trap).
5. Add Annual/Sick relationship validation (`DaysPerMonth × 12 == MaximumDaysPerYear`, ≥0, ≤2 dp) — **blocked on U3 rounding** and on whether `MaximumDaysPerRequest` becomes the stored input.

**Leave Balance Service / Generator**
6. Replace year-level gate with per-employee/per-type existence checks (`LeaveBalanceGeneratorService.cs:166-180`) (C-06).
7. Handle unique-index races as "already exists" instead of 500s (`DbUpdateException` catch).
8. Fix update-then-approve allocation loss: recompute splits for **all** types in `EmployeeLeaveService.UpdateAsync` (C-05).
9. Policy-validate manual balance Create/Update (caps, `RequiresBalance=false` types).
10. Route all `UsedDays` mutations + reads (self-service, reports) through `IEmployeeLeaveBalanceService`; replace bare `Exception` throws with typed failures.
11. Block/guard hard delete when `UsedDays > 0` (soft delete + audit).

**Background Service**
12. Wrap `YearlyLeaveBalanceJob` loop in try/catch + `ILogger` (mirror sibling jobs) — independent of product decisions (C-07).
13. Document single-instance assumption or add startup lock (pattern: `AttendanceOperationCoordinator`).
14. **Do NOT** relocate entitlement math out of `LeaveBalanceGeneratorService` (it is already the single shared owner — moving would *create* duplication).

**Special Leave Workflow**
15. Add `MaximumDaysPerRequest` (entity + migration + seed + DTO/validators) and switch `EmployeeSpecialLeaveService.cs:117-130` + `EmployeeLeaveService.cs:449-455` semantics per type (C-01) — schema change needs explicit authorization.
16. Close bypasses: reject/route `LeaveType` 5–9 on general Create/Update (C-08/C-09) — **legacy rows decision first (U-NEW-5)**.
17. Decide special approval workflow (wire Pending→Approve/Reject or delete dead artifacts) — **U-NEW-1**.
18. Decide fate of restore/re-apply mechanism; if retained: transaction + proration + clamp symmetry + missing Sick→Annual branch (C-11) — **U-NEW-2**.
19. Decide duration unit (calendar vs working) before any date-code change — **U-NEW-4** (audit forbade changing date semantics).

**Seeder**
20. Sick arithmetic correction (2/22 → 2/12-precise or 24/2) — **blocked on U3** (Agent 4 R1).
21. Emergency `MaximumDaysPerYear=10` removal/retention — **blocked on U2** (Agent 4 R2).
22. Unpaid cap seed/guard — **blocked on U1** (Agent 4 R3).
23. When `MaximumDaysPerRequest` lands: seed the five Special values (candidates: current 60/5/7/3/30), set their `MaximumDaysPerYear` fate (0 for "no annual cap") — **out of audit scope, needs migration authorization**.

**Documentation**
24. Record U1–U4, U-NEW-1..5, Q-B1..B7 durably (`TODO.md`/decisions doc) — requires its own write authorization (C-17).

---

## 10. Recommended Implementation Order and Dependencies

> **Nothing below is authorized. Sequence assumes future approval per item.**

| Phase | Work | Depends on | Rationale |
|---|---|---|---|
| **0** | Record all unresolved decisions (U1–U4, U-NEW-1..5, Q-B1..B7) in an authorized doc | Documentation write authorization | Prevent decision loss (C-17) |
| **1** | Job error handling (R12); unique-race handling (R7); typed exceptions | Nothing — pure safety | Removes host-stop and 500 risks without touching product rules |
| **2** | Fix update-then-approve allocation loss (R8); add missing tests baseline | Nothing — clear defect (C-05) | Data-integrity fix; write tests first where possible |
| **3** | Derive `RequiresBalance`; negative-balance type constraints; validators executed (after 5-type fix) | D1 approved; **validator order trap** (Agent 3 R7) | Approved decisions with no open blockers |
| **4** | `MaximumDaysPerRequest` entity + migration + seeder + Special duration switch + general-path cap rework | Schema/migration authorization; **U-NEW-5** for legacy rows; **U-NEW-4** if date semantics touched | Largest structural change; do as one coherent schema change |
| **5** | `IsActive` Update support + consumer filtering | **U-NEW-3/Q-B5** (semantics for existing balances/entitlements) | Behavior of inactive policies on existing data undefined |
| **6** | Annual/Sick relationship validation | **U3** rounding; input field design (D4 scope: does "no independent recalculation" forbid mid-year proration?) | Blocked by product |
| **7** | Seeder value corrections (Sick/Emergency/Unpaid) | **U3 / U2 / U1** respectively + migration authorization (each reverts manual edits) | Blocked by product; migration side-effects |
| **8** | Approval workflow decision implementation; restore/re-apply decision | **U-NEW-1, U-NEW-2** | Blocked by product |
| **9** | Test matrix, performance/multi-instance hardening, report-path consolidation | After behaviors stabilize | Last |

---

## 11. Required Regression Test Scenarios (currently ZERO coverage)

1. Generator: full-year vs mid-year hire proration (Jan/Dec), `Math.Min` clamp, `RequiresBalance=false` skip, per-row duplicate skip, year-gate behavior, Emergency fixed-amount branch.
2. Yearly job: first-run failure does not stop host; cadence continues; concurrent-run/idempotency.
3. Annual: create within cap / over cap; negative-balance allowed/breached; `MaxNegativeDays=0` with flag on/off (U4 pending).
4. Sick cascade: allocation order (Sick→Emergency→Annual→Unpaid), warning string, approve sufficiency throw path, cancel restore symmetry.
5. Emergency: double-gate (both balances), consume-only-Emergency, mid-year hire balance.
6. Unpaid: cap behavior under both U1 interpretations (write tests only after U1 decision).
7. **Update-then-approve for Annual/Emergency still consumes** (regression for C-05).
8. Special: per-type creation (all 5), duration boundaries (0, limit, limit+1), Marriage once-ever incl. post-cancel, special↔special overlap, general↔special overlap both orders, calendar-vs-working-day counts.
9. Special balance interactions: refund without inflation, clamp symmetry, missing Sick→Annual branch, transactionality (C-11).
10. Bypass: general endpoint with types 5–9 rejected (after C-08 fix); update-path max-duration enforcement (after C-09 fix).
11. Policy CRUD: `RequiresBalance` ignored/derived; `IsActive` create-default/update-editable + consumer filtering (after Phase 5); relationship validation (after U3).
12. Seeder/migration: HasData values match approved table; migration does not clobber manual edits (or documented clobber list).
13. Concurrency: parallel first-time balance requests for same employee/type/year → no 500.
14. Validator wiring: validators actually execute; Maternity/Paternity pass the fixed 5-type list.
15. Missing policy / missing balance error mapping (4xx not 500).

---

## 12. Unresolved Product Decisions (must remain open)

**From the audit brief (absent from backend repo — preserved verbatim):**
- **U1 — Unpaid annual cap.** Current code implements the *later* "no cap" reading (`MaximumDaysPerYear=0` + `>0` guard). Impact of "has cap": seed value + guard semantics change → all existing Unpaid requests could start being rejected/allowed differently.
- **U2 — Emergency balance initialization.** Current code relies on seeded `MaximumDaysPerYear=10` as the balance grant source — the *earlier* interpretation. Removing the field requires designing a new init mechanism (not invented here).
- **U3 — Annual/Sick decimal rounding.** Affects: Sick seed (22 vs 24, 22/12=1.8333…), future `MaximumDaysPerRequest` relationship validation, any `DaysPerMonth×12` check, frontend display.
- **U4 — D-I10 validation:** whether Create rejects `Unknown(0)` (frontend zod blocks it; backend validator `IsInEnum` would allow it **but validators never execute** — so today nothing rejects it at DTO level; service `Enum.IsDefined` paths do); whether Update rejects `AllowNegativeBalance=true` when `MaxNegativeDays=0` (current validator demands `>0` and never runs).
- **U5 — Preservation gap:** no leave-policy decision records exist in `TODO.md`/`docs\` (verified by all four agents + coordinator). Other workstreams' U-references in `TODO.md` (attendance, loans) were left untouched.

**Discovered during audit (new, also unresolved):**
- **U-NEW-1:** Special auto-Approved-at-create vs unwired Pending→Approve/Reject workflow.
- **U-NEW-2:** Intended fate of special create/cancel overlapping-balance restore/re-apply.
- **U-NEW-3 / Q-B5:** Semantics of `LeavePolicy.IsActive` (never read today).
- **U-NEW-4:** Special duration unit — calendar (dedicated) vs working days (general).
- **U-NEW-5:** Whether the general endpoint may accept types 5–9 at all + legacy-row handling.
- **Q-B1:** Emergency's Annual-coverage gate — rule or bug?
- **Q-B2:** Replacement for Emergency's grant source if `MaximumDaysPerYear` is removed.
- **Q-B3:** Schema/backfill plan for `MaximumDaysPerRequest` on existing rows (DB state unknown).
- **Q-B4:** Whether regular endpoint should reject the five Special types outright.
- **Q-B6:** Sick negative-balance intent (fields granted by APD, seed disabled).
- **Q-B7:** Whether balance `TotalDays` may change once `UsedDays > 0`.
- **D4-scope RFI:** Does "backend must NOT independently recalculate" forbid the generator's mid-year proration (`:76-118`)?
- **[IA]-interpretation RFI:** Are direct DbContext policy reads inside the generator acceptable for "Leave Balance Service reads them"?

---

## 13. Items That Must NOT Be Implemented Until Clarification or Authorization

1. **Any resolution of U1, U2, U3, U4, U-NEW-1..5, Q-B1..B7** — preserve, do not close or reinterpret.
2. **Any migration, backfill, seeder edit, or existing-record update** — explicitly not authorized (seed corrections revert manual edits via `UpdateData`).
3. **Any schema change** (adding `MaximumDaysPerRequest`, changing `MaximumDaysPerYear` semantics/types, decimal storage changes).
4. **Removing Emergency's `MaximumDaysPerYear=10`** or changing Unpaid's seed — both are load-bearing under open decisions.
5. **Changing date calculations, Friday/holiday working-day semantics, or approval workflow behavior** (audit constraint).
6. **Enabling validators before fixing the special 5-type list** (would break Maternity/Paternity creation).
7. **Closing the general-endpoint Special-type bypass before deciding legacy-row handling (U-NEW-5).**
8. **Adding `IsActive` consumer filtering before defining its semantics (U-NEW-3).**
9. **Any recalculation/re-computation of existing balances.**
10. **Any code, config, DTO, entity, service, validator, controller, DI, schema, seeder, `TODO.md`, or documentation modification based on this audit** — recommendations only.

---

## Final Status: **PASS WITH LIMITATIONS**

All four audits completed with file/line evidence and consistent findings (one contradiction identified and resolved with stronger evidence). Limitations: no runtime execution, no DB-state inspection, no HTTP contract verification, and no frontend audit beyond coordinator spot-checks — all mandated by the read-only/no-execution rules; several conclusions are therefore static-confirmed with runtime aspects tagged [RFI].

**Files inspected:** Agent 1: 45 · Agent 2: 63 · Agent 3: ~52 + ~25 greps · Agent 4: 31 + 12+ greps · Coordinator: 4 reports + backend `git status`/`TODO.md` spot-checks + frontend `leavePolicy.types.ts`, `leavePolicySchemas.ts`, leave src greps (~200 distinct files total; overlapping across agents).

**Reports produced:**
- `LeavePolicy-Background-Service-Audit.md`
- `LeavePolicy-Leave-Balance-Service-Audit.md`
- `LeavePolicy-Special-Leave-Workflow-Audit.md`
- `LeavePolicy-Seeder-Audit.md`
- `LeavePolicy-Architecture-Audit-Final.md` (this file)

**Confirmed findings:** C-01 … C-19 (§7), plus the compliance matrix (§6) with FAIL/PARTIAL/BLOCKED verdicts on 8 of 9 requirement rows.

**Unresolved blockers:** U1, U2, U3, U4, U5 (documentation gap), U-NEW-1..5, Q-B1..B7, D4-scope and [IA]-interpretation RFIs (§12).

**Recommended next step:** obtain product-owner rulings on U1–U4 and U-NEW-1..5 (Phase 0), then seek explicit authorization to implement Phase 1 safety fixes (job error handling, unique-race handling, update-then-approve defect) which require no product decisions.

**Explicit confirmation: NO IMPLEMENTATION, NO SOURCE MODIFICATIONS, NO DATABASE CHANGES, NO BUILD, AND NO TEST EXECUTION.**
