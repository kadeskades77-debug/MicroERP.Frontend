# Window 3 — Q7 Annual Leave Carry-Forward: Blocker Report (+ Q8 deletion-route audit)

- **Date:** 2026-11-11
- **Scope:** Q7 boundary work only (permission registration + inspection + blocker report). No Q7 workflow/UI/endpoints/DTOs were built.
- **Source of truth:** `scripts/i18n-pending/TODO.md`, §"Phase 2 – Approved decisions Q1–Q17", §B (Q7) and §C (Q16/Q17). That file was NOT edited.
- **Status:** Q7 implementation **BLOCKED** per TODO §B: "If repository inspection does not establish these details, the affected Q7 implementation stops and an exact blocker report is produced. No partial workflow may be built."

---

## 1. Approved Q7 rules (faithful summary of TODO §B)

**Standing rules (approved earlier):**
- Carry-forward applies to **Annual Leave only**. Sick, Emergency, Unpaid, and Special balances are not eligible.
- Carry-forward requires approval by an approver holding a **dedicated permission**.
- Validity period: **six months**.
- The approval screen/list displays **pending eligible records**. Each record displays employee details and the eligible amount proposed for carry-forward.
- Each record has an **editable numeric input initialized to the full eligible amount**.
- The approver may **approve all records or select specific records**. The approver may **reduce** the proposed amount. The approver **may not increase** it beyond the eligible amount.
- **Zero and negative amounts are invalid.** The approved amount must not exceed the eligible balance.

**Four additional approved decisions (2026-11-11):**
1. **Dedicated permission.** Permission identifier: `LeaveBalance.CarryForward.Approve`. Register it in the existing Permission Provider. Use the existing project permission and authorization mechanisms. Do not create a new permission system.
2. **Carry-forward amount precision.** Allow whole days and half-day increments only (examples: `1`, `1.5`, `2`, `2.5`). Reject quarter-day increments such as `1.25` and `1.75`.
3. **Automatic pending-request generation.** At the beginning of the new year, automatically generate pending carry-forward approval records for all eligible Annual Leave balances from the previous year. Display these records in the approval list. Do not require HR to manually initiate request generation.
4. **Fixed validity period.** Validity starts on January 1, 2027. Validity ends on June 30, 2027, inclusive. Carried-forward days expire at the end of June 30, 2027. The approval date does not change the validity period.

**Q7 unresolved details (per TODO §B, do NOT invent):** the complete lifecycle/API contract remains open — data model for pending/approved carry-forward records (schema change ⇒ explicit migration authorization required), where approved carried-forward days are credited in the current-year balance, the expiry mechanics (what removes or expires days at end of June 30, 2027), and the precise eligibility definition (e.g., whether only balances with remaining days greater than zero qualify).

---

## 2. Inspection findings (with file:line evidence)

### 2.1 No carry-forward code exists today (verified)
- Backend grep (`carry`, case-insensitive, excluding Tests): only hits are the **permission constant itself** (see §5) and two unrelated comments in ticketing (`Application\Features\Ticketing\Services\TicketAssignmentService.cs:602`, `TicketService.cs:1891` — "carry a responsible…", "carry either…" — ordinary English, unrelated).
- Frontend grep (`CarryForward|carry-forward|Carry Forward` and `carry`, case-insensitive, across `src`): **zero** carry-forward hits. The two `carry` matches are unrelated comments (`src\features\payroll\setup\pages\EmployeeSalaryComponentsPage.tsx:197`, `src\utils\useObjectUrl.ts:8`).
- No migration, entity, enum, DTO, controller, service, job, or frontend page/route/schema contains any carry-forward concept.

### 2.2 Approval-workflow backend patterns (reference only)
- **Leave approve/reject/cancel:** `Micro ERP\Controllers\EmployeeLeave\EmployeeLeavesController.cs:110-119` — `POST employee-leaves/{id}/approve` with `[Authorize(Policy = HRPermissions.EmployeeLeaveApproval.Approve)]` (line 111); reject at 131-132; cancel at 151-152 (`HRPermissions.EmployeeLeave.Cancel`).
- **Status enum:** `Domin\Enums\LeaveStatus.cs:3-10` — `Unknown=0, Pending=1, Approved=2, Rejected=3, Cancelled=4`.
- **Overtime single + bulk approve:** `Micro ERP\Controllers\Attendance\EmployeeOvertimesController.cs:92-108` (`PUT {id:int}/approve`, `HRPermissions.OvertimeApproval.Approve`), `:116-133` (`POST bulk-approve` taking `BulkApproveOvertimeDto`, same permission). `Domin\Enums\OvertimeStatus.cs:3-9` — `Pending=1, Approved=2, Rejected=3, Cancelled=4`.
- **Payroll approval:** `Micro ERP\Controllers\Payroll\PayrollController.cs:95` (`POST {payrollPeriodId:int}/approvePeriod`), `:124` (`POST {id:int}/approve`), `:153` reject; `Domin\Enums\PayrollStatus.cs:3-9` — `Draft=1, Calculated=2, Approved=3, Paid=4`.
- **Balance mutation pattern on approval:** `Application\Features\Leaves\EmployeeLeaves\Services\EmployeeLeaveService.cs:955,977` (`annualBalance.UsedDays += …` on approve) and `:1297,1313` (`annualBalance.UsedDays -= …` clamped at 0 on cancel).

### 2.3 Balance data model — no carry-forward fields (verified)
- Entity: `Domin\Entities\EmployeeLeaves\EmployeeLeaveBalance.cs:7-27` — fields: `EmployeeId`, `Employee`, `Year`, `LeaveType`, `TotalDays` (**int**), `UsedDays` (**int**), computed `RemainingDays => TotalDays - UsedDays`; plus `BaseEntity` (`Domin\Common\BaseEntity.cs`): `Id`, `CreatedOn`, `ModifiedOn`, `CreatedBy`, `ModifiedBy`, `IsActive`, `IsDeleted`.
- Configuration: `MicroERP.Persistence\Configurations\EmployeeLeaveBalanceConfiguration.cs:13-16` — Employee→balance **`OnDelete(DeleteBehavior.Restrict)`**; `:26-27` `UsedDays` concurrency token; `:30-36` unique index `(EmployeeId, Year, LeaveType)`.
- Creation migration: `MicroERP.Persistence\Migrations\20260718215042_AddEmployeeLeaveBalances.cs:14-47` — columns exactly `Id, EmployeeId, Year, LeaveType, TotalDays, UsedDays, CreatedOn, ModifiedOn, CreatedBy, ModifiedBy, IsActive, IsDeleted`; FK `ReferentialAction.Restrict` (line 40).
- **Latest model snapshot** (designer of `20261110231907_AddSpecialLeaveOperationSnapshots`, lines 1376-1424) shows the **same columns only** — no later migration alters the `EmployeeLeaveBalances` table (no `AddColumn`/`AlterTable` on it exists).
- **Conclusion: no field exists for carried-forward days, pending records, approval state, approval date, or validity/expiry dates.**

### 2.4 Can approved carried-forward days be credited WITHOUT a schema change? (honest analysis)
- **Whole days (int):** mechanically possible — a service could increment `TotalDays` on the existing current-year Annual row (row identity is `(EmployeeId, Year=2027, LeaveType=Annual)`, unique index guaranteed). **But** this is exactly one of the open product decisions (see §3.2): `TotalDays` is also (re)computed by `LeaveBalanceGeneratorService.CalculateTotalDays` (`Application\Features\Leaves\EmployeeLeaveBalances\Services\LeaveBalanceGeneratorService.cs:136,263`) during regeneration, so an ad-hoc increment could be silently overwritten or double-counted; and no provenance/audit of the credited amount would persist anywhere.
- **Half-days (rule 2 requires `1.5`):** **impossible** with existing columns — `TotalDays`/`UsedDays` are `int` (entity lines 20, 23). Storing `1.5` requires a schema change (decimal columns) or an out-of-model representation — both are decisions, not inventions we may make.
- **Pending/approved records themselves:** cannot be persisted at all without a new table (or new columns) ⇒ schema change ⇒ migration authorization, **explicitly not granted** (TODO §B; global constraints: "No migrations").

### 2.5 Expiry mechanics (verified absent)
- Background-job infrastructure exists and is the established pattern: `Infrastructure\BackgroundJobs\YearlyLeaveBalanceJob.cs:7` (daily 24h loop, `ILeaveBalanceGenerator`), `RecruitmentExpirationJob.cs:7` (calls `ExpireDueVacanciesAsync`/`ExpireDueOffersAsync` — a date-driven expiry pattern), plus `EvaluationPeriodAutoCloseJob.cs:10`, `TrackingChallengeCleanupJob.cs:15`, etc.
- **But there is no data model to expire:** no carried-days amount, no `ValidUntil`/expiry date column anywhere on `EmployeeLeaveBalance` (§2.3), and no carry-forward record type. Nothing in the schema could be acted upon at "end of June 30, 2027".
- Open decision: what "expire" means operationally (decrement a column? deactivate a record? what happens to leave already booked against carried days?) and which job would own it (job registration would touch `Application\DependencyInjection.cs`, an Agent-2-owned file).

### 2.6 Eligibility fields (verified present; definition still open)
- Previous-year Annual remaining = `TotalDays - UsedDays` — both fields exist and `RemainingDays` is computed (`EmployeeLeaveBalance.cs:20-26`); Annual is `LeaveType` enum value (`Domin\Enums\LeaveType.cs`).
- The **precise eligibility predicate** (e.g., `remaining > 0` only; any minimum; whether `IsActive`/`IsDeleted` rows are excluded; interaction with negative-balance policy flags on `LeavePolicies`) is an **open product decision** per TODO §B — not defined by the approved rules.

### 2.7 Frontend state (verified)
- **No carry-forward UI exists** (§2.1).
- Pattern references that exist today (for a future, fully-approved implementation):
  - Bulk-approve screen: `src\features\attendance\pages\OvertimeListPage.tsx:189-206` (selection state, selectable set), `:244-249` (single approve), `:270-282` (bulk confirm + result count), `:667-713` (header/row checkboxes); API: `src\features\attendance\api\attendanceApi.ts:898-903` (`POST /EmployeeOvertimes/bulk-approve`); permission gate `OvertimeListPage.tsx:115-117`.
  - Zod numeric validation: `src\features\leave\schemas\leaveSchemas.ts:94` (`.min(0, …)`), `src\features\leave\schemas\leavePolicySchemas.ts:98-99` (`.min(0,…)` + `.refine(hasAtMostTwoDecimals, …)`) — the existing "half-day / two-decimal" validation idiom.
- Building the approval screen now would be a partial, misleading workflow (no backend to call, no records to show) — **FORBIDDEN and NOT done.**

---

## 3. EXACT list of unresolved decisions blocking safe Q7 implementation

1. **Data model for pending/approved carry-forward records.** No table/columns exist (§2.3). A schema change requires an EF migration ⇒ **explicit migration authorization — NOT granted** (global constraints: "No migrations"; TODO §B). Until authorized and designed, pending records, approval state, approved amounts, approver, approval timestamps, and per-record validity have nowhere to live. Related sub-decisions: table/column names, uniqueness (one pending record per employee/year?), and whether the record is a new entity or new columns.
2. **Where approved carried-forward days are credited in the current-year (2027) balance.** `TotalDays` increment vs. a separate bucket vs. `UsedDays` adjustment is undefined; interaction with `LeaveBalanceGeneratorService` regeneration (`LeaveBalanceGeneratorService.cs:136,263` — recomputes `TotalDays`) is undefined (overwrite/double-count risk); and half-day amounts (rule 2: `1.5`) **cannot be stored in the existing `int` columns** (§2.4) — crediting may itself require the schema change from decision 1.
3. **Expiry mechanics at end of 2027-06-30 (inclusive).** No expiry field or carry-forward record exists to expire (§2.5). Undefined: what artifact records the 2027-01-01→2027-06-30 validity window, what action removes/expires days at 2027-06-30 23:59:59, behavior for partially-used carried days, timezone/day-boundary handling, and which background job owns it (job registration touches Agent-2-owned `Application\DependencyInjection.cs`).
4. **Precise eligibility definition.** Whether `remaining > 0` alone qualifies, any minimum remaining, exclusion rules (`IsActive`, `IsDeleted`, `LeaveType == Annual` exact match), and treatment of policy flags (`AllowNegativeBalance`, `MaxNegativeDays`) — open product decision per TODO §B (§2.6).
5. **Full API/lifecycle contract.** Not defined anywhere and **must not be invented**: endpoints and routes for listing pending records and approving (single vs. bulk — shapes may follow `EmployeeOvertimesController` patterns but are NOT approved), whether reject/cancel of a carry-forward exists, the status model for carry-forward records (no enum exists; `LeaveStatus` is for leaves), DTOs and validation rules (half-day rule 2 needs a storage representation first), the exact timing of "automatic pending-request generation at the beginning of the new year" (which day/timezone; the existing `YearlyLeaveBalanceJob` is a 24h loop), where the new permission is enforced (`[Authorize]` placement), and the frontend screen contract.
6. **Storage precision conflict (derived from inspection).** Rule 2 requires half-day increments; the balance table stores `int` days (§2.4). Resolving this (decimal columns via migration vs. a different representation vs. amending the rule) is a product/technical decision that is **not** covered by any approved decision.

**Consequence (per TODO §B):** affected Q7 implementation stops here. Permission constant only (§5); no workflow.

---

## 4. Files / API contracts that would be affected once unblocked (NOT modified now)

| Area | Files / contracts (would be affected) |
|---|---|
| Domain | `Domin\Entities\…` (new carry-forward record entity and/or `EmployeeLeaveBalance` changes), `Domin\Enums\…` (status enum — none exists) |
| Persistence | `MicroERP.Persistence\Configurations\…`, **new migration** (authorization NOT granted), `ApplicationDbContext.cs` (DbSet) |
| Application | new feature folder (service/DTOs/queries/interfaces), `Application\DependencyInjection.cs` registrations (**Agent-2-owned file**) |
| API | new/changed controller endpoints under `Micro ERP\Controllers\EmployeeLeave\…`, `[Authorize(Policy = HRPermissions.LeaveBalance.CarryForward.Approve)]` usage |
| Jobs | new expiry/generation logic + registration (**`Application\DependencyInjection.cs` / Agent-2-owned `YearlyLeaveBalanceJob.cs` territory**) |
| Frontend | new approval list page, hook(s), api function, zod schema, route registration — **forbidden to build now** |
| Tests | `Tests\*` (**Agent-2-owned**) |

No such files were created or modified for Q7 in this window.

---

## 5. What IS implemented vs. what is blocked

**Implemented (approved decision 1 of the four new Q7 rules — permission registration only):**
- File: `C:\Users\Hashem\source\repos\Micro ERP\Application\Authorization\Permissions\HRPermissions.cs` (project `MicroERP.Application`), **lines 89-95** (working tree; uncommitted):
  ```csharp
  public static class LeaveBalance
  {
      public static class CarryForward
      {
          public const string Approve = "LeaveBalance.CarryForward.Approve";
      }
  }
  ```
- Constant name: `HRPermissions.LeaveBalance.CarryForward.Approve`; **exact value: `LeaveBalance.CarryForward.Approve`** (no `HR.` prefix, as approved). Nested under `LeaveBalance → CarryForward`, matching the file's nested-class conventions.
- The provider file is **not** an Agent-2-owned file (verified against the ownership list). Only the constant/provider was touched — no `[Authorize]` usage, no endpoints, no seeding, no frontend `permissions.ts` changes.

**Blocked:** everything else in §1 (pending generation, approval workflow/screen, API, crediting, expiry, eligibility enforcement, half-day storage) — blocked by the §3 decisions.

---

## 6. Confirmation: no partial workflow was built

- No Q7 UI, route, page, component, hook, API client function, DTO, controller endpoint, service, enum, seed data, migration, or job was created or modified.
- The only Q7 change in either repository is the permission constant in §5.
- `scripts/i18n-pending/TODO.md` was read only, never edited.

---

## 7. Q8 deletion-route audit (READ-ONLY) — every application-level route that can delete an `EmployeeLeaveBalance` row

**Result: exactly ONE production deletion route.**

1. **`Micro ERP\Controllers\EmployeeLeave\EmployeeLeaveBalancesController.cs:86-101`** — `DELETE api/employees/{employeeId}/leave-balances/{id}`, `[Authorize(Policy = HRPermissions.EmployeeLeaveBalance.Delete)]` (line 87) → `IEmployeeLeaveBalanceService.DeleteAsync` (line 93).
   → **`Application\Features\Leaves\EmployeeLeaveBalances\Services\EmployeeLeaveBalanceService.cs:151-177`** — `DeleteAsync` performs a **hard** `_context.EmployeeLeaveBalances.Remove(balance)` (line 173) + `SaveChangesAsync`.
   - Note (observed concurrently, not authored here): the `UsedDays > 0` guard requested for Agent 2 is now present at lines 167-171 (read-only observation at audit time).
   - `IEmployeeLeaveBalanceService` has **no other consumer** than this controller (grep: controller lines 14/18; DI registration `Application\DependencyInjection.cs:147`; interface; implementation).

**Independently re-verified — no other route deletes persisted balance rows:**
- `.Remove(`/`.RemoveRange(` across backend (excluding Tests): the only other balance hit is `LeaveBalanceGeneratorService.cs:178` — this is **NOT a deletion route**: it detaches an `Added` (never-persisted) entity from the change tracker after a rolled-back duplicate-key save (comment at lines 174-176); no database row exists at that point.
- `ExecuteDeleteAsync`/`ExecuteUpdateAsync`: no usage on `EmployeeLeaveBalances` (only `UserPermissionAssignmentService.cs:269` and attendance/work-schedule updates).
- `EntityState.Deleted`: only `MicroERP.Persistence\Authorization\PermissionSeeder.cs:347,527,634` (permission entities — unrelated).
- Raw SQL: `ExecuteSqlRaw*` usages are `Program.cs:387-422` (all commented out), `PayrollPolicySeeder.cs:92-93` (`DELETE FROM dbo.PayrollPolicies` — not balances), `PublicApplicationTrackingService.cs:368,444,498` (recruitment tables), Tests.
- Migrations: no `DeleteData` on `EmployeeLeaveBalances` (grep: zero hits).
- Seeders: none touch balance rows.
- `EmployeeService.DeleteAsync` (`Application\Features\Employees\Services\EmployeeService.cs:1275+`): deletes documents, deactivates user, clears position — **never touches `EmployeeLeaveBalances`** (its only balance reference is the generator used at line 165 for creation).
- `Repository.cs` (`MicroERP.Persistence\Repositories\Repository.cs:9-11`): empty stub — no delete logic.
- DB-level: FK Employee→balance is `Restrict` (`EmployeeLeaveBalanceConfiguration.cs:13-16`; migration line 40), so no cascade path can delete balance rows either.

**Additional routes found beyond prior evidence: none** (the `LeaveBalanceGeneratorService.cs:178` detach was examined and ruled out as a non-route).

---

## 8. Verification results (this window)

- Frontend `npm run lint`: exit 1 — **3 errors, 6 warnings, all pre-existing and outside my five hook files** (exact: `src\features\auth\utils\returnDestination.ts:7,8` `no-control-regex` ×2; `src\features\leave\components\RecalculateBalancesDialog.tsx:83` `react-hooks/set-state-in-effect`; warnings in `scripts\i18n-audit.cjs:32`, attendance pages `CreateAttendanceCorrectionPage.tsx:105`, `CreateAttendanceRecordPage.tsx:88`, `CreateOvertimePage.tsx:80`, `UpdateOvertimePage.tsx:318`, `payroll\setup\pages\EmployeeSalaryComponentsPage.tsx:172`). Zero problems reported in `useApproveLeave.ts`, `useCancelLeave.ts`, `useRejectLeave.ts`, `useCreateSpecialLeave.ts`, `useCancelSpecialLeave.ts`, or `query-keys.ts`.
- Frontend `npm run build` (`tsc -b && vite build`): **exit 0, success** ("✓ built in 1m 20s", 2549 modules). (A first invocation exited 1 with no error output captured — anomaly; immediate re-run of the identical command succeeded and `npx tsc -b` alone exited 0.)
- Backend `dotnet build Application\MicroERP.Application.csproj`: **FAILED — 1 error, pre-existing and unrelated to this window's change:** `Application\Features\Leaves\EmployeeSpecialLeaves\Services\EmployeeSpecialLeaveService.cs(15,44): error CS0535: 'EmployeeSpecialLeaveService' does not implement interface member 'IEmployeeSpecialLeaveService.CreateAsync(int, string, CreateSpecialLeaveDto, CancellationToken, string?)'` — caused by dirty, out-of-scope files (`IEmployeeSpecialLeaveService.cs` adds `string? idempotencyKey = null`, the service does not implement it). No error was reported in `HRPermissions.cs`; the single error confirms the assembly's remaining code (including the new constant) bound cleanly. Files were not modified to "fix" this (excluded scope).
