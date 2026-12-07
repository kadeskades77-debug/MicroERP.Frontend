# Leave Policy Seeder — Architecture Audit (Agent 4 of 4)

**Scope:** all seed paths that create or update Leave Policy records in the MicroERP backend
(`C:\Users\Hashem\source\repos\Micro ERP`).
**Mode:** READ-ONLY audit. No source code, configuration, DTO, entity, service, seeder, schema,
`TODO.md`, or existing documentation was modified. No builds, tests, formatters, migrations,
seeders, application starts, endpoint calls, or database writes were executed. This file is the
only artifact created.

**Labels used throughout:**
`[VCI]` Verified current implementation · `[APD]` Approved product decision (audit reference —
never presented as existing implementation) · `[IA]` Intended architecture · `[UD]` Unresolved
decision · `[RC]` Recommended change (NOT implemented) · `[RFI]` Requires further investigation

Every significant finding cites: file path, class/method, line numbers, actual current behavior,
why it matters, and **confirmed** (read from code on disk) vs **potential** (mechanism/behavior
inferred from code, not executed against a database).

---

## 1. Seeder inventory and execution entry points

### 1.1 All seeder classes found (16 files in `MicroERP.Persistence\Seed\`)

| Seeder class | File | Invocation site (entry point) | Status |
|---|---|---|---|
| **LeavePolicySeeder** (scope of this audit) | `MicroERP.Persistence\Seed\LeavePolicySeeder.cs` | `MicroERP.Persistence\Context\ApplicationDbContext.cs:72` → `LeavePolicySeeder.Seed(builder)` inside `OnModelCreating` (**HasData model seeding**, not runtime DB seeding) | **ACTIVE — verified** |
| IdentitySeeder | `MicroERP.Persistence\Authorization\IdentitySeeder.cs` (referenced) | `Micro ERP\Program.cs:453` (startup, every environment) | active |
| PermissionSeeder | `MicroERP.Persistence\Authorization\PermissionSeeder.cs` (referenced) | `Micro ERP\Program.cs:459-470` (startup) | active |
| EmployeeEvaluationSeeder | `MicroERP.Persistence\Seed\EmployeeEvaluationSeeder.cs` | `Micro ERP\Program.cs:486-488` (startup) | active |
| PayrollPolicySeeder | `MicroERP.Persistence\Seed\PayrollPolicySeeder.cs` | `Micro ERP\Program.cs:495-497` (startup; `resetExisting` only in Development) | active |
| WorkforceHistorySeeder | `MicroERP.Persistence\Seed\WorkforceHistorySeeder.cs` | `Micro ERP\Program.cs:504` (Development only) | active (dev) |
| JobVacancySeeder | `MicroERP.Persistence\Seed\JobVacancySeeder.cs` | `Micro ERP\Program.cs:509` (Development only) | active (dev) |
| AttendanceLogSeeder | `MicroERP.Persistence\Seed\AttendanceLogSeeder.cs` | `Micro ERP\Controllers\Admin\AttendanceSeederController.cs:118` (admin endpoint, fail-closed config switch); startup call **commented out** at `Program.cs:508` | active (endpoint only) |
| AttendancePolicySeeder | `MicroERP.Persistence\Seed\AttendancePolicySeeder.cs` | `Program.cs:481` — **commented out** | inactive |
| SalaryComponentSeeder | `MicroERP.Persistence\Seed\SalaryComponentSeeder.cs` | `Program.cs:512` — commented out | inactive |
| EmployeeSalaryComponentSeeder | `MicroERP.Persistence\Seed\EmployeeSalaryComponentSeeder.cs` | `Program.cs:513` — commented out | inactive |
| PayrollAdjustmentSeeder | `MicroERP.Persistence\Seed\PayrollAdjustmentSeeder.cs` | `Program.cs:514` — commented out | inactive |
| EmployeeBankAccountSeeder | `MicroERP.Persistence\Seed\EmployeeBankAccountSeeder.cs` | `Program.cs:515` — commented out | inactive |
| HolidaySeeder | `MicroERP.Persistence\Seed\HolidaySeeder.cs` | **no invocation site found** (repo-wide grep) | never invoked [RFI] |
| OvertimePolicySeeder | `MicroERP.Persistence\Seed\OvertimePolicySeeder.cs` | **no invocation site found**; corroborated by `docs\ATTENDANCE-DEMO-SEEDER-PLAN.md:287` ("`OvertimePolicySeeder` never invoked") | never invoked (confirmed by two sources) |
| WorkScheduleSeeder / AttendanceTestDataSeeder | `MicroERP.Persistence\Seed\*.cs` | no invocation site found in `Program.cs` or elsewhere | never invoked [RFI] |

**LeavePolicySeeder is the ONLY HasData-style seeder** in the repository (repo-wide grep for
`HasData(` under `MicroERP.Persistence\Seed` returns only `LeavePolicySeeder.cs:11`).

### 1.2 Verified execution flow for Leave Policy seeding

```
[Build/authoring time]
  LeavePolicySeeder.Seed(ModelBuilder)          Seed\LeavePolicySeeder.cs:9-175
    └─ modelBuilder.Entity<LeavePolicy>().HasData(...)   LeavePolicySeeder.cs:11-174
        └─ called from ApplicationDbContext.OnModelCreating
              Context\ApplicationDbContext.cs:37 (method), :72 (call)
              └─ compiled into ApplicationDbContextModelSnapshot.cs:2644-2761 (HasData block)

[Database write time — migrations only, applied MANUALLY]
  20260718225752_SeedLeavePolicies.cs            :14-51   CREATE LeavePolicies + InsertData Id 1,2
  20260719205400_AddPaidAndUnpaidDaysToEmployeeLeave.cs :14-64  DeleteData Id 1,2; add AllowNegativeBalance/MaxNegativeDays; InsertData Id -1..-4
  20260719215637_AddLeavePolicyRequiresBalance.cs :14-59  add RequiresBalance; UpdateData -1..-4; InsertData Id -5,-6
  20260720000520_AddEmployeeSpecialLeaves.cs     :65-73   InsertData Id -7,-8,-9
  applied via:  dotnet ef database update --project MicroERP.Persistence --startup-project "Micro ERP"
                (docs\DEPLOYMENT.md:44-58)

[Application startup — Program.cs]
  NO LeavePolicySeeder call. NO Database.Migrate(). NO EnsureCreated().
  (Program.cs:382-427 = commented-out raw SQL; :435-520 = Database Seed region —
   IdentitySeeder :453, PermissionSeeder :470, EmployeeEvaluationSeeder :486,
   PayrollPolicySeeder :495, WorkforceHistorySeeder :504, JobVacancySeeder :509 —
   LeavePolicySeeder is absent.)
  docs\DEPLOYMENT.md:46 — "The application does not run migrations automatically at startup."
  (grep `Database.Migrate|EnsureCreated|MigrateAsync` across repo → only Tests\ projects,
   e.g. Tests\MicroERP.ConcurrencyTests\TestInfrastructure.cs:70)
```

**Answer to "when does seeding run":** `[VCI]` Leave Policy rows reach the database in exactly
two ways: (a) **explicit manual migration application** (`dotnet ef database update`, the
production path per `docs\DEPLOYMENT.md:44-58`), and (b) **`context.Database.EnsureCreated()` in
test fixtures**, which builds schema from the EF model and therefore inserts the `HasData` rows
(`Tests\MicroERP.ConcurrencyTests\TestInfrastructure.cs:68-70`; comment at :72-73 confirms
EnsureCreated builds from the EF model). It does **not** run at startup, is **not** a hosted
service, and is **not** an explicit admin command. `[VCI]` DEPLOYMENT.md's "Startup seeding
behaviour" table (`docs\DEPLOYMENT.md:67-77`) correctly does not list LeavePolicySeeder, because
it is not a startup seeder.

### 1.3 Source of default LeaveType policy values

`[VCI]` All values are **hard-coded inline literals** in `LeavePolicySeeder.Seed`
(`MicroERP.Persistence\Seed\LeavePolicySeeder.cs:13-172`). No constants class, no configuration
binding, no per-environment override exists (grep of `Domin\Constants` = no folder;
`Application\Common\Constants` contains no leave-policy constants).

---

## 2. Complete seeded-value table (LeaveType × all fields)

Entity shape for reference — `Domin\Entities\Policies\LeavePolicy.cs:6-18`:
`LeaveType`, `DaysPerMonth`, `MaximumDaysPerYear`, `AllowNegativeBalance`, `MaxNegativeDays`,
`RequiresBalance`, plus `BaseEntity` (`Domin\Common\BaseEntity.cs:4-18`): `Id`, `CreatedOn`,
`ModifiedOn`, `CreatedBy`, `ModifiedBy`, `IsActive` (=true initializer, line 15), `IsDeleted`
(=false initializer, line 17).

`MaximumDaysPerRequest` **does not exist anywhere in the backend** (repo-wide grep for
`MaximumDaysPerRequest` = 0 matches) — so it is "not seeded" because it is "not a field".

| LeaveType (enum value) | Seed Id | DaysPerMonth | MaximumDaysPerYear | AllowNegativeBalance | MaxNegativeDays | RequiresBalance | IsActive | MaximumDaysPerRequest | CreatedOn | IsDeleted | Seeder lines |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Annual (1) | -1 | **2.5** | **30** | **true** | **10** | **true** | true (implicit) | **not seeded — field absent** | 0001-01-01 (implicit) | false (implicit) | `LeavePolicySeeder.cs:13-28` |
| Sick (2) | -2 | **2** | **22** | **false** | **0** | **true** | true (implicit) | not seeded — field absent | 0001-01-01 | false | `:31-46` |
| Emergency (3) | -3 | **0** | **10** | **false** | **0** | **true** | true (implicit) | not seeded — field absent | 0001-01-01 | false | `:49-64` |
| Unpaid (4) | -4 | **0** | **0** | **false** | **0** | **false** | true (implicit) | not seeded — field absent | 0001-01-01 | false | `:67-82` |
| Maternity (5) | -5 | **0** | **60** | **false** | **0** | **false** | true (implicit) | not seeded — field absent | 0001-01-01 | false | `:85-100` |
| Paternity (6) | -6 | **0** | **5** | **false** | **0** | **false** | true (implicit) | not seeded — field absent | 0001-01-01 | false | `:103-118` |
| BereavementFirstDegree (7) | -7 | **0** | **7** | **false** | **0** | **false** | true (implicit) | not seeded — field absent | 0001-01-01 | false | `:121-136` |
| BereavementSecondDegree (8) | -8 | **0** | **3** | **false** | **0** | **false** | true (implicit) | not seeded — field absent | 0001-01-01 | false | `:139-154` |
| Marriage (9) | -9 | **0** | **30** | **false** | **0** | **false** | true (implicit) | not seeded — field absent | 0001-01-01 | false | `:157-172` |
| Unknown (0) | — | — | — | — | — | — | — | — | — | — | **not seeded** (correctly absent; no approved decision requires it) |

Notes on "implicit" values: `[VCI]` the seeder never writes `IsActive`/`CreatedOn`/`IsDeleted`,
but the CLR initializers in `BaseEntity` (`BaseEntity.cs:15,17`) run when `new LeavePolicy {…}`
executes, so EF captures `IsActive=true`, `IsDeleted=false`, `CreatedOn=0001-01-01`,
`CreatedBy/ModifiedBy/ModifiedOn=null` into `HasData`. This is corroborated by:
- snapshot `Migrations\ApplicationDbContextModelSnapshot.cs:2644-2761` (all 9 rows, `IsActive = true`),
- every `InsertData` in the migrations (`SeedLeavePolicies.cs:39-44`,
  `AddPaidAndUnpaidDaysToEmployeeLeave.cs:56-63`, `AddLeavePolicyRequiresBalance.cs:53-58`,
  `AddEmployeeSpecialLeaves.cs:67-73` — all include `IsActive=true`, `CreatedOn=0001-01-01`).

`[VCI]` `LeavePolicyConfiguration` (`MicroERP.Persistence\Configurations\LeavePolicyConfiguration.cs:13-18`)
sets only `DaysPerMonth` precision (5,2) and a **unique index on `LeaveType`** — no seed data,
no value constraints (no `>=0` checks, no relationship checks).

---

## 3. Current behavior for every LeaveType (all `[VCI]`, confirmed by reading code)

Consumers of a `LeavePolicy` row:
1. `LeaveBalanceGeneratorService.GenerateForEmployeeAsync`
   (`Application\Features\Leaves\EmployeeLeaveBalances\Services\LeaveBalanceGeneratorService.cs:43-134`)
2. `EmployeeLeaveService` create path (`Application\Features\Leaves\EmployeeLeaves\Services\EmployeeLeaveService.cs:163-455`)
3. `EmployeeSpecialLeaveService` create path (`Application\Features\Leaves\EmployeeSpecialLeaves\Services\EmployeeSpecialLeaveService.cs:63-130`)
4. `LeavePolicyService` CRUD (`Application\Features\Leaves\LeavePolicies\Services\LeavePolicyService.cs`)

| LeaveType | RequiresBalance (seed) | Balance created? | Request-time behavior | Cap enforcement | Notes |
|---|---|---|---|---|---|
| **Annual** | true | Yes — `TotalDays=30` for existing employees (`generator:76-80`); prorated `remainingMonths×2.5` for mid-year hires (`:94-101`), then `Math.Min(..., MaximumDaysPerYear)` (`:115-118`) | Balance-driven; **shortfall allowed** up to `MaxNegativeDays=10` when `AllowNegativeBalance=true` (`EmployeeLeaveService.cs:422-440`, gate at `:428-429`) | via balance `TotalDays` only | matches `[APD]` Annual/Sick have the negative-balance fields |
| **Sick** | true | Yes — `TotalDays=22`; prorated `remainingMonths×2` | Balance-driven; no negative-balance branch exists for Sick (the only negative path is inside the Annual branch, `:404-444`) | via balance `TotalDays=22` | see §4 (2 vs 22) |
| **Emergency** | true | Yes — `TotalDays = policy.MaximumDaysPerYear = 10` (`generator:104-109`, comment ":104 Emergency ثابت حسب البوليسي") | Requires **both** Emergency balance ≥ days **and** Annual balance ≥ days (`EmployeeLeaveService.cs:343-396`; failures at `:364-366`, `:389-391`) | via balance `TotalDays=10` | Emergency **balance initialization = 10/yr is current behavior**; `[UD]` U2 (approved) is UNRESOLVED — do not treat the 10 as approved |
| **Unpaid** | false | **No** (generator skips `!RequiresBalance`, `:51-52`) | `unpaidDays = totalDays` (`EmployeeLeaveService.cs:196-202`) | `MaximumDaysPerYear=0` ⇒ the non-balance cap check `:449-455` requires `> 0`, so **no cap is enforced** | `[UD]` U1 (Unpaid Max/Year: earlier-has-cap vs later-no-field) — seed implements "0 = no cap" |
| **Maternity** | false | No | Non-balance path (`:196-202`); `unpaidDays=0` (not Unpaid) | cap **60** enforced at `:449-455` (`MaximumDaysPerYear > 0`) | also reachable via special-leave flow — see `[RFI]` below |
| **Paternity** | false | No | same as Maternity | cap **5** enforced at `:449-455` | same `[RFI]` |
| **BereavementFirstDegree** | false | No | Normally the **special-leave** flow: granted duration = `policy.MaximumDaysPerYear` days (`EmployeeSpecialLeaveService.cs:124-130` → `CalculateBereavementLeavePeriod` `:301-321`, which grants exactly `policyDays` consecutive days) | if routed via normal flow: cap **7** at `:449-455` | `MaximumDaysPerYear` is used as a **per-request grant length**, not an annual cap |
| **BereavementSecondDegree** | false | No | same, duration = **3** | cap 3 in normal flow | same |
| **Marriage** | false | No | special-leave flow, duration = `MaximumDaysPerYear` = **30** (`:117-123` → `CalculateMarriageLeavePeriod` `:323-343`); once-per-employment guard `:85-102` | cap 30 in normal flow | same |

`[RFI]` Maternity/Paternity are members of `SpecialLeaveType` (`Domin\Enums\SpecialLeaveType.cs:3-14`
— exactly the five approved Special types: Maternity=5, Paternity=6, BereavementFirstDegree=7,
BereavementSecondDegree=8, Marriage=9), and `EmployeeSpecialLeaveService.CreateAsync` only
special-cases Marriage (`:85`, `:117`); every other type falls into the bereavement-duration
branch (`:124-130`). Whether Maternity/Paternity are *intended* to be granted through the
special-leave service (60/5 consecutive days) or through the normal leave flow (capped at 60/5)
is **not recorded as a decision anywhere on disk** — potential behavioral ambiguity, needs
product input.

`[VCI]` `IsActive` of a policy row is **never read**: no consumer filters
`LeavePolicies` by `IsActive` (repo-wide grep for `policy.IsActive` / `LeavePolicies…IsActive`
= 0 matches). Seeded `IsActive=true` is therefore inert today.

---

## 4. Sick seed arithmetic (DaysPerMonth × 12 vs MaximumDaysPerYear)

- **Actual numbers:** `DaysPerMonth = 2`, `MaximumDaysPerYear = 22`
  (`LeavePolicySeeder.cs:37-39`). **2 × 12 = 24 ≠ 22 — the relationship does NOT hold.** `[VCI]`
- **Annual:** `2.5 × 12 = 30 = MaximumDaysPerYear = 30` (`LeavePolicySeeder.cs:19-21`) — **holds.** `[VCI]`
- **Comments/constants:** the seeder contains **no comments** about 22 or the ×12 relationship.
  The only related comment is in the balance generator:
  `LeaveBalanceGeneratorService.cs:91-93` — `// الإجازات الشهرية / // Annual = 2.5 لكل شهر /
  // Sick = 2 لكل شهر` (annual = 2.5/month, sick = 2/month), used only for the mid-year-hire
  proration at `:94-101`. No constant, no validation, no recalculation exists anywhere:
  grep for `* 12` / `/ 12` in `Application\` and `Micro ERP\` returns no leave-related matches.
- **Historical origin:** the original seed (`Migrations\20260718225752_SeedLeavePolicies.cs:42-43`)
  had Sick = **1.25/month, 15/year** (1.25 × 12 = 15 — consistent). The values were changed to
  **2 / 22** by `Migrations\20260719205400_AddPaidAndUnpaidDaysToEmployeeLeave.cs:61` without
  preserving the relationship. `[VCI]`
- **Effect:** for a full-year employee the generator assigns `TotalDays = 22` (not 24);
  a mid-year hire gets `remainingMonths × 2` prorated then clamped by `Math.Min(..., 22)`
  (`generator:97-100`, `:115-118`). `[VCI]`
- `[APD]` Approved: frontend two-way `/12` & `*12`; backend validates the relationship and does
  no independent recalculation; rounding rule `[UD]` U3 UNRESOLVED.
  `[VCI]` **No backend validation of this relationship exists** (neither in
  `CreateLeavePolicyDtoValidator` (`…\Validators\CreateLeavePolicyDtoValidator.cs:9-37` — only
  `>=0` rules) nor `UpdateLeavePolicyDtoValidator` (`:9-41`) nor in the seeder).

---

## 5. Idempotency and overwrite behavior

| Question | Answer | Status |
|---|---|---|
| Does the seeder upsert (update existing rows)? | **No.** `LeavePolicySeeder.Seed` is pure `HasData` (`LeavePolicySeeder.cs:11`); it only declares rows for EF's migration diffing. There is **no** `UpdateData`-style logic in any seeder code, no "if exists" check, no runtime DB call. | `[VCI]` |
| Does rerunning the application overwrite manually adjusted policies? | **No.** The app never executes seed writes at startup (`Program.cs` has no `Migrate`/`EnsureCreated`/`LeavePolicySeeder` call — §1.2), and `OnModelCreating` model building does not touch the database. | `[VCI]` |
| Does re-running `dotnet ef database update` overwrite anything? | **No** for an already-migrated DB — applied migrations are recorded in `__EFMigrationsHistory` and skipped. For a DB that is missing those migrations, `InsertData` runs with explicit PKs `-1..-9` (`SeedLeavePolicies.cs:37-44`, `AddPaidAndUnpaid…:54-63`, `AddLeavePolicyRequiresBalance…:51-58`, `AddEmployeeSpecialLeaves…:65-73`); if a row with the same PK **or the same `LeaveType`** already exists, the insert fails (PK violation or unique index `IX_LeavePolicies_LeaveType`, `LeavePolicyConfiguration.cs:17-18`) → migration aborts. | potential (mechanism confirmed, not executed) |
| Can seed changes overwrite manual adjustments? | **Yes — via a future migration, not via rerunning.** If seed literals in `LeavePolicySeeder.cs` are changed and a new migration is scaffolded, EF diffs the `HasData` model against the snapshot and emits unconditional `UpdateData` for those rows, reverting any manual edits on every environment where the migration is applied. This is EF's standard HasData behavior; the repository already contains precedent (`AddLeavePolicyRequiresBalance.cs:23-49` = `UpdateData` on seeded rows -1..-4). | potential (mechanism confirmed by existing migration pattern; no new migration scaffolded by this audit) |
| Does EF validate seed values at runtime? | **No.** There is no runtime HasData check; drift between seeder literals and DB rows is invisible until someone scaffolds the next migration. | `[VCI]` (absence of any such code) |
| Can a seeded row be deleted/changed at runtime? | **Yes.** `LeavePolicyService.UpdateAsync` (`LeavePolicyService.cs:102-141`) edits any field including `RequiresBalance` (`:132-133`); `DeleteAsync` (`:145-166`) hard-deletes any row, including seeded ones. `LeavePolicyController` exposes DELETE behind `HRPermissions.LeavePolicy.Delete` (`Micro ERP\Controllers\EmployeeLeave\LeavePolicyController.cs:101-116`). A deleted seed row is **not** restored by rerunning migrations (already applied) but **would** be re-inserted by the next scaffolded migration's `InsertData` — which could then collide with a user-created row on the unique `LeaveType` index. | `[VCI]` (code) / potential (collision scenario) |
| Duplicate prevention | DB unique index on `LeaveType` (`LeavePolicyConfiguration.cs:17-18`) + app-level guard `LeavePolicyService.CreateAsync:63-71` ("A leave policy for this leave type already exists."). Negative seed IDs (`-1..-9`) deliberately avoid clashing with the identity column used by API-created rows. | `[VCI]` |
| Behavior when policy records already exist (fresh DB scenario) | Rows with matching PK/LeaveType cause the migration's `InsertData` to fail → migration stops. There is no "skip if exists" or merge logic anywhere. | potential (not executed) |

**Behavior when records already exist (normal case):** `[VCI]` migrations are applied once and
tracked; thereafter nothing re-inserts or re-writes policy rows. The rows simply persist and are
read by the three consumers listed in §3. Manual edits persist until a future migration
explicitly overwrites them.

---

## 6. Mismatches with approved decisions

### 6.1 Seed values vs `[APD]`

| # | Area | Actual seed/current behavior `[VCI]` | Approved decision `[APD]` | Status |
|---|---|---|---|---|
| M1 | **Sick relationship** | `DaysPerMonth=2`, `MaximumDaysPerYear=22` (`LeavePolicySeeder.cs:37-39`) → 2×12=24≠22; no backend validation exists | Annual/Sick limits two-way `/12` & `*12`; backend validates relationship; rounding `[UD]` U3 unresolved | **Mismatch** (seed violates the relationship; validation absent). Confirmed. |
| M2 | **Emergency max fields** | `MaximumDaysPerYear=10`, `DaysPerMonth=0` seeded (`:55-57`); value is **load-bearing** — it is the Emergency balance `TotalDays` (`generator:104-109`) and the request gate reads the Emergency balance (`EmployeeLeaveService.cs:343-366`) | Emergency: `RequiresBalance=true`, **NO max fields**; balance initialization `[UD]` U2 unresolved (do not invent) | **Mismatch** (max field seeded and actively used). Confirmed. Changing it without resolving U2 would alter balance behavior. |
| M3 | **Unpaid Max/Year** | `MaximumDaysPerYear=0` (`:73`); cap check at `EmployeeLeaveService.cs:449-455` only fires when `> 0` → effectively **no cap** | `[UD]` U1 UNRESOLVED: earlier-has-cap vs later-no-field | **Unresolved conflict** — seed silently implements the "no cap" reading. Confirmed behavior; decision still open. |
| M4 | **Special types field semantics** | All five Special types seeded with `RequiresBalance=false` ✓, but with values in `MaximumDaysPerYear` (Maternity 60, Paternity 5, BereavementFirst 7, BereavementSecond 3, Marriage 30 — `:91,109,127,145,163`); consumers use this field as **per-request grant length/cap** (`EmployeeSpecialLeaveService.cs:117-130`; `EmployeeLeaveService.cs:449-455`) | Special = the five types only (matches `SpecialLeaveType.cs:3-14` ✓); **no annual cap**; each needs a required non-negative-integer **`MaximumDaysPerRequest`** (zero valid) | **Mismatch**: `MaximumDaysPerRequest` **does not exist in the backend at all** (grep = 0); the seed cannot provide it; the semantics of the seeded numbers differ from the approved model. Confirmed. |
| M5 | **RequiresBalance derivation** | Seed values match the approved classification exactly (Annual/Sick/Emergency=true; Unpaid+5 Special=false) ✓ — see table §2 | `RequiresBalance` derived from `LeaveType`, **not user-editable** | Seed ✓ matches; **but** `LeavePolicyService.UpdateAsync:132-133` lets clients flip `RequiresBalance`, and `CreateLeavePolicyDto.RequiresBalance` is client-supplied (`CreateLeavePolicyDto.cs:22`, set at `LeavePolicyService.cs:86`). Mismatch in the **service layer** (outside seeder, noted because it can diverge seeded classification at runtime). Confirmed. |
| M6 | **Negative-balance fields** | `AllowNegativeBalance`/`MaxNegativeDays` non-zero only for Annual (`true`/`10`, `:23-25`); Sick `false`/`0`; **all others `false`/`0`** ✓ | Only Annual/Sick may have these fields; disabled ⇒ zero; negatives prohibited | Seed matches. Confirmed. (Whether `Annual AllowNegativeBalance=true, Max=10` itself is desired is not specified by `[APD]` — not flagged.) |
| M7 | **IsActive** | Implicitly seeded `true` for all 9 rows (§2) ✓ | Defaults true on Create; **editable on Update** | Seed ✓. But `CreateLeavePolicyDto`/`UpdateLeavePolicyDto`/`LeavePolicyDto`/`LeavePolicyMappings` contain **no `IsActive`** (`DTOs\UpdateLeavePolicyDto.cs:5-20`, `DTOs\CreateLeavePolicyDto.cs:5-23`, `EmployeeLeaveBalances\DTOs\LeavePolicyDto.cs:3-26`, `Mappings\LeavePolicyMappings.cs:11-28`) → not editable via API. Partial mismatch (service scope). Confirmed. |
| M8 | **Special = five types only, "not every no-balance type is Special"** | `LeaveType` enum has exactly9+Unknown values (`Domin\Enums\LeaveType.cs:3-25`); Special types = the five `SpecialLeaveType` values (`SpecialLeaveType.cs:3-14`) — structurally consistent ✓ | as stated | Consistent. Confirmed. |
| M9 | **Unknown type** | Not seeded (correct — no approved decision requires a policy row for `Unknown=0`) | not specified | Consistent. Confirmed. |

### 6.2 Old seed data vs approved classification (question 10)

| Old data | Where | Conflict? | Status |
|---|---|---|---|
| Original rows: `Id=1 Annual 2.5/30`, `Id=2 Sick 1.25/15` | `SeedLeavePolicies.cs:42-43` | **Deleted** by `AddPaidAndUnpaidDaysToEmployeeLeave.cs:16-24`. Only present on a DB that never applied that migration (stale intermediate state). No relation to Special classification. | potential (stale DB only) |
| `Id=-4 Unpaid` originally inserted with `AllowNegativeBalance=true` | `AddPaidAndUnpaidDays…:59` | Corrected to `false` by `AddLeavePolicyRequiresBalance.cs:23-28`. A DB stopped between those two migrations would have **Unpaid with AllowNegativeBalance=true** (and `RequiresBalance` column default `false`). | potential (stale intermediate state) |
| Special types seeded **at all** (Bereavement/Marriage/Maternity/Paternity) | `LeavePolicySeeder.cs:85-172` | **Not a conflict** — `[APD]` requires policy rows for all five (with `MaximumDaysPerRequest`). The conflict is the *field used* (M4), not the presence of rows. RequiresBalance=false ✓ for all five. | confirmed |
| Unpaid `RequiresBalance=false` | `:81` | Matches `[APD]` ✓. (Had it been `true`, that would be a conflict — it is not.) | confirmed |
| Marriage seeded `MaximumDaysPerYear=30` — an "annual cap" on a Special type | `:163` | Conflicts with `[APD]` "no annual cap" *semantically*, but in current code this number is the **grant length** (§3), so removing it would break Marriage grants. Coupled to M4. | confirmed |

**Conclusion (question 10):** there is **no** old seed row that seeds a Special type with
`RequiresBalance=true`, and **no** `Unpaid RequiresBalance=true`. The real conflicts are M2
(Emergency max field), M4 (Special semantics / missing `MaximumDaysPerRequest`), M3 (U1), and
M1 (Sick arithmetic).

---

## 7. New/changed policy fields and seed impact (question 11)

`[VCI]`/potential:
- The seed is a `HasData` declaration; **any new non-nullable property** on `LeavePolicy`
  (e.g., the approved `MaximumDaysPerRequest`) must be given a value in all 9 seed objects
  (`LeavePolicySeeder.cs:13-172`), otherwise EF fails at model-build/migration-scaffold time;
  the snapshot (`ApplicationDbContextModelSnapshot.cs:2592-2762`) is regenerated; and a **new
  migration** must ship with `AddColumn` + `UpdateData` for existing rows `-1..-9` (pattern:
  `AddLeavePolicyRequiresBalance.cs:16-49`).
- Nullable new properties can be left unset (seed rows get NULL), but then existing rows still
  need a migration to add the column.
- Changing any existing seed literal has the same migration requirement and the same
  overwrite-manual-edits risk (§5).
- DTO/validator/mapping changes are separate (service scope) and are **not** authorized here.

---

## 8. Existing-data risks and backfill/migration authorization (questions 12)

**No backfill, migration, or existing-record update is authorized by this audit.** `[APD]`
stated explicitly; this report implements none and recommends none as *actionable now*.

Risks if a seed correction is later approved (all **potential** — none executed):
1. **Correction path is inherently a migration.** Because seeding is HasData-based and
   migrations are applied manually (`DEPLOYMENT.md:44-58`), correcting seed values requires
   (a) editing `LeavePolicySeeder.cs`, (b) scaffolding a new migration, (c) applying it. Step (c)
   emits `UpdateData` on rows `-1..-9`, which will **revert any manually adjusted values** on
   every database where it is applied — including values HR changed via `PUT
   /api/leave-policies/{id}` (`LeavePolicyService.cs:102-141`). There is no way for EF to know a
   row was manually edited.
2. **Already-persisted balances are unaffected by seed edits.** The generator skips
   `(employee, year, leaveType)` rows that already exist (`LeaveBalanceGeneratorService.cs:56-67`),
   so a corrected seed only affects *future* balance rows. Existing `EmployeeLeaveBalances` are
   **not** recomputed → silent divergence between old and new cohorts (potential; no recompute
   path exists in code).
3. **Deleting a seed row via API** leaves the type without a policy permanently until either the
   row is recreated manually or a future migration re-inserts it (§5). Downstream: see §9.
4. **Stale intermediate-migration DBs** (§6.2) would receive the corrected values too — this is
   benign, but the `InsertData` PK/unique-index collision risk (§5) must be checked first.

**Backfill required by any recommendation below?** Any *value* change (R1/R2/R3) → yes, a new
migration would be required to take effect on existing databases, and it is **NOT AUTHORIZED**.
Structural observations (R4/R5) require entity/API changes (also not authorized) or are
documentation-only.

---

## 9. Dependencies on Leave Balance Service (question 13)

`[IA]` Intended architecture (audit reference): *Seeder (step 1) creates Leave Policy records →
Leave Balance Service consumes them → Background Service depends on Leave Balance Service.*

**Verified current implementation `[VCI]`:**
1. **Seeder → Balance Service:** `LeaveBalanceGeneratorService.GenerateForEmployeeAsync`
   loads **all** policy rows (`LeavePolicies.AsNoTracking().ToListAsync`,
   `LeaveBalanceGeneratorService.cs:43-45`) and iterates them (`:49`), skipping
   `!policy.RequiresBalance` (`:51-52`). It creates `EmployeeLeaveBalance` rows with
   `TotalDays` derived from `policy.MaximumDaysPerYear` / `policy.DaysPerMonth`
   (`:76-118`). **It assumes seeded rows exist** for Annual/Sick/Emergency; if none exist, it
   simply creates nothing (no error at this layer).
2. **Background Service → Balance Service:** `Infrastructure\BackgroundJobs\YearlyLeaveBalanceJob.cs:20-37`
   (a `BackgroundService`) resolves `ILeaveBalanceGenerator` and calls
   `GenerateForYearAsync(DateTime.UtcNow.Year)` in a 24 h loop. Registered at
   `Infrastructure\DependencyInjection.cs:89` (`services.AddHostedService<YearlyLeaveBalanceJob>()`).
   Also invoked on demand from `EmployeeLeaveService`, `HiringService`, `EmployeeService`
   (grep `ILeaveBalanceGenerator` → `Application\DependencyInjection.cs:145` etc.).
   → **Intended chain confirmed: Seeder → LeavePolicies → Leave Balance Generator → Background Job.**
3. **What happens if a LeaveType has NO policy row?**
   - Creating a leave request for that type: `EmployeeLeaveService.cs:163-172` →
     `FirstAsync(x => x.LeaveType == dto.LeaveType)` → `null` → **graceful failure**
     `"Leave policy not found"`. Same for special leaves
     (`EmployeeSpecialLeaveService.cs:63-75` → `"Leave policy not found"`). `[VCI]`
   - Balance for that type: never created (generator iterates rows, not enum values) → the
     type silently disappears from balance reports and from
     `LeaveBalanceGeneratorService` output. `[VCI]`
   - If a policy row **exists** but its balance row cannot be created/located:
     `EmployeeLeaveService.GetBalanceAsync` (`:1409-1441`) re-runs the generator
     (`:1422-1435`) and then, if still null, **throws `Exception("Leave balance not found")`**
     (`:1437-1438`) → unhandled → HTTP 500. This is reachable e.g. when the generator early-returns
     for `HireDate.Year > year` (`generator:37-39`) — `[VCI]` code path, potential at runtime.
   - API-level deletion of a policy (§5) therefore degrades that LeaveType from "graceful 4xx on
     request" to "no balance rows ever" — and, for Annual/Sick/Emergency requests once a balance
     row exists but the policy is deleted, the `policy == null` guard (`:170`) fires first, so
     requests stay graceful; the 500 risk is confined to the missing-balance-with-policy-present
     path.
4. **Coupling of seed values to balances:** `MaximumDaysPerYear` and `DaysPerMonth` in the seed
   directly determine `EmployeeLeaveBalance.TotalDays` for every new (employee, year) pair
   (`generator:76-118`) → seed value edits change future balances (§8.2). `[VCI]`

---

## 10. Unresolved decisions (U5 check) — preserved

`[VCI]` **The backend repository contains NO record of leave-policy unresolved decisions U1–U5.**
- `TODO.md` (read in full relevant sections): trackers exist for SP-6 payslips, Attendance
  Correction, Attendance Demo Seeder (marked ABANDONED, lines 193-249), and Employee Loans. Its
  only `U1/U2/U5` mentions belong to *other* workstreams (90-day demo window `TODO.md:266`;
  loan caps `:842`; loan doc gap `:893`) and must be preserved untouched — this audit did not
  modify `TODO.md`.
- `docs\DEPLOYMENT.md` and `docs\ATTENDANCE-DEMO-SEEDER-PLAN.md`: no leave-policy unresolved
  decisions (U-mentions are demo-seeder/loans related).
- Therefore `[UD]` **U1** (Unpaid Max/Year), **U2** (Emergency balance initialization), **U3**
  (Annual/Sick rounding rule) exist only in the audit reference material; nothing on disk in this
  repo records them. Nothing was deleted; nothing needs preserving here beyond this note.

---

## 11. RECOMMENDATIONS (priority-ordered, NOT implemented — `[RC]`)

> These are audit recommendations only. None has been applied. Items R1–R3 change seed values and
> therefore **require a new EF migration to take effect on existing databases — which is NOT
> AUTHORIZED by this audit** (§8). Items marked `[UD]` must be decided by product before any
> code change.

| Pri | ID | Recommendation | Depends on | Why it matters | Status |
|---|---|---|---|---|---|
| **P1** | **R1** | Resolve **Sick arithmetic**: either set `DaysPerMonth = 22/12` (1.8333, precision 5,2 allows it — but rounding then bites) or `MaximumDaysPerYear = 24`, or explicitly approve the current 2/22 as an exception. Add the approved backend validation (`DaysPerMonth×12 == MaximumDaysPerYear`, ≥0, ≤2 decimals) to `Create/UpdateLeavePolicyDtoValidator`. | `[UD]` U3 (rounding rule) must be decided first | Frontend two-way `/12` & `*12` will disagree with stored values today (22/12 = 1.8333 vs 2) | `[RC]`, blocked on U3 |
| **P1** | **R2** | Resolve **Emergency**: decide whether `MaximumDaysPerYear=10` may remain (as the de-facto balance size) or must be removed per `[APD]` "NO max fields". Any change also settles `[UD]` U2 (balance initialization), because the same number seeds the Emergency balance (`generator:104-109`). | `[UD]` U2 | Current code cannot function for Emergency without *some* cap/balance source; silently keeping 10 contradicts "NO max fields" | `[RC]`, blocked on U2 |
| **P2** | **R3** | Record the **U1 resolution for Unpaid**: current seed (`MaximumDaysPerYear=0`) + cap guard (`EmployeeLeaveService.cs:449-455` requires `>0`) implements "no cap". If "earlier-has-cap" wins, the seed value and/or the `>0` guard semantics must change. | `[UD]` U1 | Behavior today is invisible/undocumented | `[RC]`, blocked on U1 |
| **P2** | **R4** | When `MaximumDaysPerRequest` is (separately) added to the entity: seed it for the five Special types (current `MaximumDaysPerYear` values 60/5/7/3/30 are the obvious migration candidates, since consumers already treat them as per-request lengths: `EmployeeSpecialLeaveService.cs:117-130`, `EmployeeLeaveService.cs:449-455`), and decide the fate of `MaximumDaysPerYear` for those rows (set 0 to satisfy "no annual cap"). | Separate entity/DTO/validator/API work + migration — **not authorized here** | Approved model cannot be represented by the current schema at all (field absent repo-wide) | `[RC]`, out of audit scope |
| **P3** | **R5** | Enforce `[APD]` "`RequiresBalance` derived from LeaveType, not user-editable": remove `RequiresBalance` from `CreateLeavePolicyDto`/`UpdateLeavePolicyDto` and derive it in `LeavePolicyService` (`CreateAsync:86`, `UpdateAsync:132-133`). The seeder already stores the correct derived values (§2). | Service-layer change (other agent's scope) | A single API call can currently flip a type's classification and desynchronize balances | `[RC]`, noted for service audit |
| **P3** | **R6** | Expose `IsActive` on `LeavePolicyDto` + `UpdateLeavePolicyDto` (per `[APD]` "editable on Update") and decide whether consumers should filter `policy.IsActive` (today nothing does — §3). | Service/API scope | Seeded `IsActive=true` is currently inert | `[RC]`, noted |
| **P4** | **R7** | Document the seed table (§2) and the execution flow (§1.2) in `docs\` if desired; note `DEPLOYMENT.md:67-77` startup-seeding table could add an explicit row "LeavePolicySeeder — not a startup seeder; applied via migrations" for operator clarity. | Documentation only (existing docs must not be edited by this audit) | Operators may assume Leave Policies self-heal at startup; they do not | `[RC]` |
| — | **R8** | **Do NOT** add startup seeding, upsert logic, or any `EnsureCreated`-style behavior for Leave Policies without a separate decision: current manual-migration flow is the documented deployment contract (`DEPLOYMENT.md:44-65`). | — | Prevents accidental overwrite paths (§5) | `[RC]` (negative recommendation) |

**Explicitly NOT recommended / NOT authorized:** any migration, backfill, `UpdateData` on
existing rows, seeder edit, or existing-record update. No recommendation above has been
implemented.

---

## 12. Evidence gaps / limitations

1. **Database state not inspected** (read-only DB queries were not part of this task): actual
   row values in the production/dev `MicroERP` database, `__EFMigrationsHistory` coverage for the
   four LeavePolicy migrations, and whether any row was manually adjusted are **unknown**.
   All findings are from code/migrations on disk.
2. **Runtime behavior not executed** (no app start, no endpoint calls): the 500-path in
   `GetBalanceAsync` (§9.3) and migration-collision scenarios (§5) are code-verified but
   not observed.
3. **Maternity/Paternity intended flow** (normal leave vs special-leave service) has no on-disk
   decision — `[RFI]` §3.
4. **Frontend `/12` & `*12` implementation** not inspected (out of this agent's backend scope) —
   `[RFI]` M1's frontend half.
5. **U1/U2/U3/U5 have no backend on-disk record** (§10) — decisions must come from the
   coordinator/product, not this repo.
6. `HolidaySeeder`/`WorkScheduleSeeder`/`AttendanceTestDataSeeder` "never invoked" claims are
   based on repo-wide grep with no call sites; a reflection-based invocation would not be caught
   by grep (none observed in `Program.cs`, the only composition root) — low risk, flagged.
7. `MicroERP.API\` host project contains only a template `WeatherForecastController.cs` — not a
   second composition root (confirmed by glob).

---

## 13. Files inspected (31 files read in full or in targeted sections) + repo-wide searches

**Core seeder/entity/config:** `MicroERP.Persistence\Seed\LeavePolicySeeder.cs` ·
`Domin\Entities\Policies\LeavePolicy.cs` · `Domin\Common\BaseEntity.cs` ·
`Domin\Enums\LeaveType.cs` · `Domin\Enums\SpecialLeaveType.cs` ·
`MicroERP.Persistence\Configurations\LeavePolicyConfiguration.cs` ·
`MicroERP.Persistence\Context\ApplicationDbContext.cs` ·
`MicroERP.Persistence\DependencyInjection.cs`

**Migrations (seed-relevant):** `20260718225752_SeedLeavePolicies.cs` ·
`20260719205400_AddPaidAndUnpaidDaysToEmployeeLeave.cs` ·
`20260719215637_AddLeavePolicyRequiresBalance.cs` ·
`20260720000520_AddEmployeeSpecialLeaves.cs` ·
`20260801201644_AddEarlyLeavePolicyFields.cs` (verified: Attendance-only, unrelated) ·
`ApplicationDbContextModelSnapshot.cs` (LeavePolicy block :2585-2762) ·
`20260718225752_SeedLeavePolicies.Designer.cs` (grep-verified HasData absence/presence)

**Consumers:** `Application\Features\Leaves\EmployeeLeaveBalances\Services\LeaveBalanceGeneratorService.cs` ·
`Application\Features\Leaves\EmployeeLeaves\Services\EmployeeLeaveService.cs` (lines 130-490, 1400-1480) ·
`Application\Features\Leaves\EmployeeSpecialLeaves\Services\EmployeeSpecialLeaveService.cs` (lines 40-360) ·
`Application\Features\Leaves\LeavePolicies\Services\LeavePolicyService.cs` ·
`Infrastructure\BackgroundJobs\YearlyLeaveBalanceJob.cs` ·
`Micro ERP\Controllers\EmployeeLeave\LeavePolicyController.cs` ·
`Application\Common\Mappings\LeavePolicyMappings.cs`

**DTOs/validators:** `CreateLeavePolicyDto.cs` · `UpdateLeavePolicyDto.cs` ·
`CreateLeavePolicyDtoValidator.cs` · `UpdateLeavePolicyDtoValidator.cs` ·
`EmployeeLeaveBalances\DTOs\LeavePolicyDto.cs` · `Domin\Entities\EmployeeLeaves\EmployeeLeaveBalance.cs`

**Composition/docs/tests:** `Micro ERP\Program.cs` (551 lines) · `docs\DEPLOYMENT.md` ·
`TODO.md` (sections) · `Tests\MicroERP.ConcurrencyTests\TestInfrastructure.cs` (lines 55-104)

**Repo-wide searches (12+):** `LeavePolicySeeder`, `LeavePolicies` (all usages),
`MaximumDaysPerRequest`, `Database.Migrate|EnsureCreated|MigrateAsync`, `HasData(`, `Seed(ModelBuilder`,
`* 12|/ 12`, `policy.IsActive`, `ILeaveBalanceGenerator`, `YearlyLeaveBalanceJob`,
`INSERT|UPDATE LeavePolicies`, `UNRESOLVED|U1:|U2:|U3:|(U5)`, seeder invocation patterns.

---

*End of report. Audit only — no backend file was modified; this markdown file is the sole artifact created.*
