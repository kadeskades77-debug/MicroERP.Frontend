# Overtime & Payroll Policy — Consolidated Audit Report

**Verdict: `AUDIT COMPLETE WITH LIMITATIONS`**

- Mode: READ-ONLY. No source file, migration, DTO, entity, permission, route, or configuration was modified. Only the four audit `.md` reports were created.
- Repositories: Backend `Micro ERP` (branch `recruitment-final`, 273 pre-existing dirty entries preserved), Frontend `MicroERP.Frontend` (branch `feature/recruitment-frontend`, 496 pre-existing dirty entries preserved).
- Sub-reports: `Overtime-Policy-Frontend-Audit.md` (Agent 1), `Payroll-Policy-Frontend-Audit.md` (Agent 2), `Policy-Backend-Contracts-and-Permissions-Audit.md` (Agent 3, backend repo root).
- Limitation: no builds/tests/runs were performed (not required for audit); findings are static-analysis based. Agent 3's backend line references were spot-verified by the coordinator; agent reports are the evidence of record.

---

## 1. Executive summary

**Neither Overtime Policy nor Payroll Policy has any management surface anywhere in the system — backend or frontend.**

Both policies exist only as **EF Core entities consumed internally** by payroll/attendance calculation code via `IsDefault` row lookups. There are zero controllers, zero application services, zero DTOs, zero permission constants, zero frontend pages, zero routes, zero sidebar entries, zero API client functions, and zero translations for either policy. This is **not a visibility/permission problem** — the features were never built. The backend itself documents the gap in a code comment: *"no API or UI can create a PayrollPolicy"* (`Micro ERP/Program.cs:490-491`).

Additional risk found: the `OvertimePolicySeeder` is **never invoked**, and no migration inserts seed data, so the `OvertimePolicies` table may be empty in fresh databases — overtime calculators then throw `"Default overtime policy was not found."` (`AttendanceOvertimeService.cs:181-185`). `PayrollPolicySeeder` is wired at `Program.cs:495-497`.

---

## 2. Overtime Policy

| Aspect | Finding |
|---|---|
| Backend entity | **Exists** — `Domin/Entities/Policies/OvertimePolicy.cs:5`; `DbSet` at `MicroERP.Persistence/Context/ApplicationDbContext.cs:180`; config `MicroERP.Persistence/Configurations/OvertimePolicyConfiguration.cs:7`; seeder `MicroERP.Persistence/Seed/OvertimePolicySeeder.cs:7` (never invoked) |
| Backend management API | **Missing** — 0 controllers/services/DTOs/validators matching `OvertimePolicy` under `Micro ERP/Controllers/**` and `Application/**`. Internal consumption only: `AttendanceOvertimeService.cs:174,500`, `EmployeeOvertimeService.cs:101` |
| Frontend management page | **Missing** — 0 matches for `(?i)overtime.?policy|OvertimePolic` in `src/` |
| Route | None. Overtime **transaction** routes exist (`AppRouter.tsx:765-851`): `/attendance/overtime`, `/new`, `/:id`, `/:id/edit`, `/attendance/reports/overtime` — these manage overtime *requests*, not policy |
| Component | None for policy. Nearest: `AttendancePoliciesPage` (`/attendance/policies`, `AppRouter.tsx:746-764`) — its `AttendancePolicyDto` (`attendance.types.ts:340-408`) has **zero overtime fields** |
| Sidebar entry | None for policy. Overtime request group at `navigation.ts:193-224` |
| Permission | None. Only `HR.Overtime.View/Create/Update` (`permissions.ts:91-97`) for transactions. No `OvertimePolicy.*` constant exists frontend or backend |
| API integration | None. Policy values arrive pre-computed per record; UI copy states rates are "recalculated on the server" (`translations.ts:997`) |
| English/Arabic | No policy strings. **5 orphaned EN+AR keys** (`attendance.policy.overtimeRate/overtimeSection/holidayOvertimeRateLabel/weekendOvertimeRateLabel`, `translations.ts:603-652 / 4589-4636`) referenced nowhere — residue of a planned/removed overtime section |
| RTL/LTR | Global i18n RTL infrastructure is functional and would apply automatically |
| Missing functionality | Everything: permission group, service, controller, DTOs, validators, route, nav entry, page components, API functions, React Query hooks, query keys, schemas, translations |

**Classification: `Backend exists but frontend management page is missing` — and additionally the backend management API is also missing. Net: feature not implemented end-to-end.**

---

## 3. Payroll Policy

| Aspect | Finding |
|---|---|
| Backend entity | **Exists** — `Domin/Entities/Policies/PayrollPolicy.cs:6`; `DbSet` at `ApplicationDbContext.cs:179`; config `Configurations/Payrolls/PayrollPolicyConfiguration.cs:7`; seeder `Seed/PayrollPolicySeeder.cs:9` (invoked at `Program.cs:495-497`, with explicit comment that no API/UI can create one) |
| Backend management API | **Missing** — 0 controllers/services/DTOs/validators. Internal consumption only: `AttendancePayrollCalculator.cs:34` (`FirstAsync` → throws if no default row) |
| Frontend management page | **Missing** — 0 matches for `(?i)payroll.?policy|PayrollPolic` in `src/`; 0 matches for `policy` across all of `src/features/payroll/**` |
| Route | None. All 28 `/payroll*` routes (`AppRouter.tsx:951-1201`) are periods/processing/reports/setup — no policy path, not even a disabled stub |
| Component | None. `payroll/setup/` pages (Salary Components, Adjustments, Loans) are payroll *setup*, not policy |
| Sidebar entry | None (`navigation.ts:370-502`) |
| Permission | None. No `HR.PayrollPolicy.*` constant frontend or backend |
| API integration | None — frontend never consumes payroll policy, not even embedded in payrolls/reports DTOs; `PAYROLL_ENTITY_NAMES` (`usePayrollAuditLogs.ts:7-14`) has no policy entity |
| English/Arabic | No policy strings exist |
| RTL/LTR | Global infrastructure ready; nothing policy-specific to render |
| Missing functionality | Everything: permission group, service, controller, DTOs, validators, route, nav entry, page, API functions, hooks, query keys, schemas, translations (12-item list in Agent 2 report) |

**Classification: `Backend exists but frontend management page is missing` — backend management API also missing. Net: feature not implemented end-to-end.**

---

## 4. Shared architecture findings

- **Route registration convention**: flat `Route` elements inside `<Routes>` in `src/app/router/AppRouter.tsx`, wrapped by `AppLayout` (`AppRouter.tsx:219-233`), gated by `ProtectedRoute`/`RequirePermission` with permission strings from `src/app/authorization/permissions.ts`.
- **Sidebar convention**: `src/app/navigation.ts` `NavItem { labelKey, path, permission?, icon }`; entries filtered by permission provider.
- **Permissions**: frontend constants must string-match backend permission constants; backend defines/seeded via `Application/Authorization/Providers/*DefinitionProvider.cs` → `PermissionSeeder` (`Program.cs:470`). Only `HR.LeavePolicy.*` exists as a policy permission group (`HRPermissions.cs:97-103`, `HRDefinitionProvider.cs:366-391`); `AttendancePolicy` reuses `HR.Attendance.*`.
- **API client**: `src/services/api/apiClient.ts` + per-feature React Query hooks and query-key files.
- **Reference patterns for a future implementation**: full pattern = **LeavePolicy** (entity→DbSet→config→DTOs→service→DI→controller→permissions→group→frontend permissions/routes/nav/API/hooks); simpler pattern = **AttendancePolicy** (reuses parent permissions).
- **Root cause of missing frontend visibility**: NOT unseeded permissions, NOT identifier mismatch, NOT routing/nav hiding — the backend never published a contract, so the frontend was never built. Nothing exists on either side to mismatch.

---

## 5. Evidence table (selected, coordinator spot-verified)

| Evidence | Location |
|---|---|
| OvertimePolicy entity | `Micro ERP/Domin/Entities/Policies/OvertimePolicy.cs:5` |
| PayrollPolicy entity | `Micro ERP/Domin/Entities/Policies/PayrollPolicy.cs:6` |
| DbSets | `MicroERP.Persistence/Context/ApplicationDbContext.cs:179-180` |
| "no API or UI can create a PayrollPolicy" comment | `Micro ERP/Program.cs:490-491` |
| PayrollPolicySeeder invocation | `Micro ERP/Program.cs:495-497` |
| OvertimePolicySeeder never invoked (0 call sites) | verified repo-wide grep, 0 matches |
| Internal overtime policy consumption | `Application/.../AttendanceOvertimeService.cs:174,500`; `EmployeeOvertimeService.cs:101`; throws at `:181-185` |
| Internal payroll policy consumption | `AttendancePayrollCalculator.cs:34` |
| Zero policy controllers | grep of `Micro ERP/Controllers/**` for `(overtimepolicy|payrollpolicy)` → 0 |
| Zero frontend policy references | grep of `src/app/**` and full `src/` for `(?i)(overtime|payroll).?policy` → 0 |
| Only policy permission group (Leave) | `frontend src/app/authorization/permissions.ts:189-193`; backend `HRPermissions.cs:97-103` |
| Overtime transaction routes (not policy) | `src/app/router/AppRouter.tsx:765-851` |
| Orphaned overtime translation keys | `src/app/i18n/translations.ts:603-652`, `4589-4636` |

---

## 6. Classification

| Policy | Classification |
|---|---|
| Overtime Policy | **Backend exists but frontend management page is missing** *(and backend management API is also missing — feature is not implemented end-to-end; secondary risk: seeder never runs, table may be empty)* |
| Payroll Policy | **Backend exists but frontend management page is missing** *(and backend management API is also missing — feature is not implemented end-to-end; backend explicitly acknowledges the gap)* |

Neither policy is "hidden or inaccessible" — hiding implies existence. Neither is "fully implemented."

---

## 7. Recommended implementation steps (for future authorization — NOT started)

1. **Product decision**: is policy management user-facing (admin CRUD) or configuration-only? Overtime policy appears to require at least a default-row guarantee.
2. **Backend first**: follow the LeavePolicy pattern — DTOs, `IPolicyService` + implementation, `[Authorize]` controller, `OvertimePolicy.*`/`PayrollPolicy.*` permission constants + definition provider entries + seed into permission groups.
3. **Fix seeding gap**: invoke `OvertimePolicySeeder` (or add migration `InsertData`) so calculators don't throw; make `AttendancePayrollCalculator` fail gracefully if no default payroll policy.
4. **Frontend**: permission constants in `permissions.ts`, routes in `AppRouter.tsx`, nav entries in `navigation.ts`, feature pages (list/detail/create/update), `api/*` functions, React Query hooks + query keys, EN/AR translations (reuse the orphaned overtime keys where applicable).
5. **Verification**: permission seeding end-to-end, RTL rendering, cache invalidation on mutation.

## 8. Risks, dependencies, unresolved questions

- **Risk**: `OvertimePolicies` table may be empty in production → runtime exceptions in overtime calculation (needs env verification — not performed; audit is static).
- **Risk**: `AttendancePayrollCalculator.cs:34` uses `FirstAsync` → hard failure without default payroll policy.
- **Dependency**: any implementation must not disturb the 273/496 pre-existing dirty working-tree entries in backend/frontend respectively (parallel-window work preserved).
- **Open question**: should policy be single-row-per-tenant (current `IsDefault` model) or multi-policy assignable? The entity/`IsDefault` design implies single default.
- **Open question**: are the 5 orphaned overtime translation keys an intentionally abandoned design or work-in-progress from another window?
- **Not verified**: runtime DB contents, live API responses (static audit only).

---

## Final comparison table

| Area | Overtime Policy | Payroll Policy |
|---|---|---|
| Backend entity/configuration | Yes (entity+config+DbSet) | Yes (entity+config+DbSet) |
| Backend management API | **No** (internal read-only consumption) | **No** (internal read-only consumption) |
| Frontend management page | **No** | **No** |
| Route | None (transaction routes only) | None |
| Sidebar entry | None (overtime *requests* group exists) | None |
| Permission | None (`HR.Overtime.*` is transaction-only) | None |
| API integration | None (values pre-computed server-side) | None (never consumed by frontend) |
| English/Arabic | No strings; 5 orphaned keys | No strings |
| RTL/LTR | Global infra ready | Global infra ready |
| Overall status | **Backend exists; management page + API missing; seeder never invoked** | **Backend exists; management page + API missing; seeder active, gap acknowledged in code** |

---

**Final Verdict: `AUDIT COMPLETE WITH LIMITATIONS`**

No implementation has been begun. Awaiting explicit user authorization before any changes.
