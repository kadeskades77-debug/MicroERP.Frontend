# Payroll Policy — Frontend Audit (Agent 2, READ-ONLY)

**Repo:** `C:\Users\Hashem\source\repos\MicroERP.Frontend`
**Scope:** Payroll Policy frontend investigation only. Overtime Policy excluded except shared-frontend-dependency notes (boundary: see §9).
**Method:** static greps/reads of `src/` (plus repo-root `*.md` and git history for corroboration). No source file was modified; this file is the only write.

---

## 1. Executive summary

**A dedicated Payroll Policy management page does NOT exist in this frontend.** The feature is absent at every layer — there is no route, no navigation entry, no permission constant, no API service function, no React Query hook, no page component, no DTO, no schema, and no EN/AR translation strings. It is not "hidden" by routing, nav config, or permission checks; it was simply never built. Payroll *setup* pages that do exist (Salary Components, Payroll Adjustments, Employee Loans) and payroll *periods* are distinct features and are **not** Payroll Policy management.

Classification: **MISSING FEATURE (never implemented)** — not a configuration/visibility defect.

---

## 2. Search evidence (existence)

| Search | Scope | Result |
|---|---|---|
| Regex `(?i)payroll.?policy` | `src/` (coordinator's preliminary grep) | **0 matches** — re-verified by this agent |
| Regex `(?i)payroll.?policy` | whole repo | 4 hits, **all in repo-root audit `.md` files** describing the *backend* (`LeavePolicy-Seeder-Audit.md:31,69`, `LeavePolicy-Leave-Balance-Service-Audit.md:300`, `Window3-Q7-CarryForward-Blocker-Report.md:145`) — no source hits |
| Regex `(?i)PayrollPolic` | `src/` | **0 matches** |
| Regex `(?i)policy` | `src/features/payroll/**` (entire feature incl. `setup/`) | **0 matches** (only unrelated local variable `config` and the i18n key `payroll.reconciliation.bankConfigured` at `PayrollReconciliationPage.tsx:580,842`) |
| Files matching `src/features/payroll/**/*Polic*` | filesystem | **0 files** |
| Regex `(?i)payroll.?settings|payroll.?config|PayrollSetup` | `src/` | 0 matches |
| Regex `(?i)policyId|defaultPolicy|activePolicy|currentPolicy|policyConfig` | `src/` | only Leave/Attendance `policyId` hits (`leavePolicy.types.ts:74,99`, `UpdateLeavePolicyPage.tsx:84`, `UpdateAttendancePolicyPage.tsx:38`) |
| API path strings `"/…Polic…"` | `src/` | only `"/AttendancePolicy"` (`attendanceApi.ts:485,503`) and `"/leave-policies…"` (`leavePolicyApi.ts:78,87,96,107,117,127,137`) — **no payroll policy endpoint** |
| Git history `git log --all --name-only -- "*Policy*"` | all refs | only Attendance/Leave policy files ever existed; **no payroll policy file in any commit** |
| `dist/` build output regex `(?i)payrollpolicy|payroll-policy` | `dist/` | 0 matches |

**Verified fact:** zero Payroll Policy surface area anywhere in the frontend source, history, or build output.

---

## 3. What exists instead (classification of adjacent features)

These are the payroll-related management surfaces that exist and must NOT be confused with "Payroll Policy":

### 3.1 Payroll core (`src/features/payroll/`) — periods, processing, reports
- Pages: `PayrollOverviewPage.tsx`, `PayrollPeriodsPage.tsx`, `PayrollListPage.tsx`, `PayrollDetailsPage.tsx`, `PayrollComparisonPage.tsx`, `PayrollProcessingHistoryPage.tsx`, `PayrollReconciliationPage.tsx`, `SalariesPage.tsx`, `PayslipsPage.tsx`, `PayslipPage.tsx`, `MyPayslipsPage.tsx`, `MyPayslipPage.tsx`, plus 9 report pages under `pages/reports/`.
- Routes (all under `AppRouter.tsx`): `/payroll` (→ redirect to `/payroll/overview`, line 951-954), `/payroll/overview` (956), `/payroll/periods` (965), `/payroll/periods/:periodId` (974), `/payroll/periods/:periodId/:payrollId` (983), `/payroll/processing-history` (992), `/payroll/comparison` (1003), `/payroll/reconciliation` (1012), `/payroll/:id/payslip` (1111), 9× `/payroll/reports/*` (1120-1201), `/salaries`, `/payslips` (935-950), `/my-payslips` variants (585, 595).
- Operations: period CRUD + generate/approve/reject/pay/close/reopen, payslip view/export — **period/transaction lifecycle, not policy**.

### 3.2 Payroll setup (`src/features/payroll/setup/`) — components, adjustments, loans
- Pages: `SalaryComponentListPage.tsx`, `CreateSalaryComponentPage.tsx`, `UpdateSalaryComponentPage.tsx`, `EmployeeSalaryComponentsPage.tsx`, `PayrollAdjustmentListPage.tsx`, `CreatePayrollAdjustmentPage.tsx`, `BatchAdjustmentPage.tsx`, `EmployeeLoanListPage.tsx`, `CreateEmployeeLoanPage.tsx`, `EmployeeLoanDetailPage.tsx`.
- Routes: `/payroll/salary-components` (AppRouter.tsx:1075), `/payroll/salary-components/new` (1084), `/payroll/salary-components/:id/edit` (1093), `/payroll/employee-salary-components/:employeeId` (1102), `/payroll/adjustments` (1021), `/payroll/adjustments/new` (1030), `/payroll/adjustments/batch` (1039), `/payroll/loans` (1048), `/payroll/loans/new` (1057), `/payroll/loans/:id` (1066).
- Endpoints: `GET/POST/PUT/DELETE /SalaryComponents` (`salaryComponentApi.ts:32,56,70,83`), `/payroll-adjustments` (+`/batch`, `/all-employees`) (`payrollAdjustmentApi.ts:60,85,98,111,124,137`), `/EmployeeLoans` (+ suspend/resume/cancel, installments, early repayments) (`employeeLoanApi.ts:50,74,88,102,112,122,132,144,167,180,193`), `/EmployeeSalaryComponents` (`employeeSalaryComponentApi.ts:12,23,31,41`).
- Classification: **payroll SETUP (master/transaction data), not Payroll Policy.** The closest thing to "policy-like" fields is per-component `isTaxable`/`isDefault` (`salaryComponent.types.ts:25,27`) — component attributes, not an organization payroll policy.

### 3.3 Policy features that DO exist (other domains, for contrast)
- **Leave Policy:** routes `/leave-policies`, `/leave-policies/new`, `/leave-policies/:id`, `/leave-policies/:id/edit` (`AppRouter.tsx:467-502`), pages under `src/features/leave/pages/*LeavePolicy*`, API `leavePolicyApi.ts`, perms `permissions.ts:188-193` (`HR.LeavePolicy.*`), nav `navigation.ts:264-267`, i18n `translations.ts:3647+` (EN) / `7632+` (AR).
- **Attendance Policy:** routes `/attendance/policies`, `/attendance/policies/new`, `/attendance/policies/:id/edit` (`AppRouter.tsx:746-764`), API `attendanceApi.ts:482-503` (`GET/POST/PUT/DELETE /AttendancePolicy`), nav `navigation.ts:187-192`, i18n `translations.ts:582+` (EN) / `4568+` (AR).
- Neither touches payroll; their DTOs contain no payroll fields.

---

## 4. Route / navigation / permission findings (for a policy page)

**Result: none exist.** Detail:

- **Routes:** all 28 `path="/payroll*"` routes enumerated in §3.1/§3.2 (AppRouter.tsx lines 951-1201). No `/payroll/policy`, `/payroll-policies`, `/payroll/settings`, or similar. Parent layout for all of them: `<Route element={<ProtectedRoute />}>` (AppRouter.tsx:219) → `<Route element={<AppLayout />}>` (AppRouter.tsx:233) → element wrapped in `<RequirePermission>`.
- **Navigation:** `src/app/navigation.ts` payroll section `navSections.payroll` (lines 370-502) contains 12 top-level entries + 9 report children: `/payroll`, `/payroll/overview`, `/payroll/periods`, `/payroll/reconciliation`, `/payroll/comparison`, `/payroll/processing-history`, `/payroll/adjustments`, `/payroll/loans`, `/payroll/salary-components`, `/payroll/reports/*`, `/salaries`, `/payslips`. **No policy entry**, not even `disabled: true` (contrast: Operations/Finance sections do use `disabled: true`, navigation.ts:510-570 — payroll has no disabled stub either).
- **Permissions:** `src/app/authorization/permissions.ts` has `payroll` group (lines 73-82: `HR.Payroll.View/Create/Update/Delete`, `HR.PayrollApproval.*`, `HR.PayrollPayment.Pay`, `Payroll.MyPayslip`) and `payrollLoan` group (83-90). **No `payrollPolicy` group and no `HR.PayrollPolicy.*` string anywhere in `src/`** (grep `HR\.Payroll[A-Za-z]*\.` returns only lines 74-89).
- **Permission checks:** `RequirePermission.tsx:12-29` renders `AccessDenied` when `useHasAllPermissions` fails; sidebar filters nav items via `Sidebar.tsx:298-303` (`hasAllPermissions`); CommandPalette filters at `CommandPalette.tsx:120-137`. Since no policy route/nav/permission exists, none of these gates apply — **nothing is permission-hidden**.
- **Route-level `permission` prop:** declared via module augmentation `PathRouteProps.permission` (`AppRouter.tsx:191-195`) as metadata on each `<Route>`; enforcement is done by the `<RequirePermission>` wrapper around `element` (e.g., AppRouter.tsx:1076 vs 1078). A future policy route would follow this dual pattern.

---

## 5. Operations supported (view/create/edit/delete)

**None for Payroll Policy.** For reference, the CRUD patterns that would be mirrored:

| Feature | View | Create | Edit | Delete | Evidence |
|---|---|---|---|---|---|
| Payroll Policy | ❌ | ❌ | ❌ | ❌ | absent (§2) |
| Leave Policy | ✅ list+detail | ✅ `/leave-policies/new` | ✅ `/:id/edit` | ✅ (hook `useLeavePolicies.ts:75-78` invalidation) | AppRouter.tsx:467-502 |
| Attendance Policy | ✅ list | ✅ `/attendance/policies/new` | ✅ `/:id/edit` | ✅ (`useAttendancePolicies.ts:71`) | AppRouter.tsx:746-764 |
| Salary Components (payroll setup) | ✅ | ✅ | ✅ | ✅ (`salaryComponentApi.ts:83`) | AppRouter.tsx:1075-1099 |

---

## 6. API integration trace

**No Payroll Policy API integration exists.**

- **API client:** `src/services/api/apiClient.ts` — Axios with `baseURL: import.meta.env.VITE_API_BASE_URL` (line 6; `.env.development` sets `VITE_API_BASE_URL=/api`). No policy-specific interceptors or code.
- **Payroll service functions:** `src/features/payroll/api/payrollApi.ts` (924 lines) — endpoints enumerated: `/payroll-queries/periods`, `/Payroll/period`, `/Payroll/{id}` (PUT/DELETE), `/Payroll/{periodId}/generate|approvePeriod|rejectPeriod|payPeriod|close|reopen`, `/Payroll/{id}/approve|reject|pay`, paged/list/detail/payslip queries, `/payroll-reports/**` (incl. exports/PDFs). **No policy path.**
- **Setup services:** `salaryComponentApi.ts`, `payrollAdjustmentApi.ts`, `employeeLoanApi.ts`, `employeeSalaryComponentApi.ts` (paths in §3.2). **No policy path.**
- **DTOs:** `src/features/payroll/types/payroll.types.ts` (593 lines) and `setup/types/*.ts` — grep `(?i)policy` over `src/features/payroll/**` = 0 hits. No `PayrollPolicyDto`, no `policyId` field on any payroll DTO (`PayrollPeriodDto` at payroll.types.ts:24-31, `PayslipDto` at 100-119, `PayrollDetailsDto` at 83-98, `PayrollValidationResult` at 367-381 — none carry policy data).
- **React Query hooks / cache:** `src/features/payroll/query-keys.ts` (`payrollKeys`, lines 9-64) and `setup/query-keys.ts` (`salaryComponentKeys`, `employeeSalaryComponentKeys`, `payrollAdjustmentKeys`, `employeeLoanKeys`, lines 1-48) — **no policy key**. ~35 hooks in `hooks/` + 10 in `setup/hooks/` — none policy-related. Invalidation patterns that a future feature would copy: `useUpdatePayrollPeriod.ts:18-25` (targeted invalidation), `useReopenPayrollPeriod.ts:16-19` (root `payrollKeys.all`).
- **How the frontend CONSUMES payroll policy:** it doesn't — **not embedded in any response DTO, not fetched separately, not server-side-visible to the UI.** Any policy application (e.g., during `POST /Payroll/{periodId}/generate`) happens entirely server-side and its result surfaces only as computed numbers in payslips/reports. **(Assumption flagged:** backend behavior inferred from frontend absence + repo-root audit docs; backend source not in this repo.)
- **Audit entity list:** `usePayrollAuditLogs.ts:7-14` `PAYROLL_ENTITY_NAMES = ["Payroll","PayrollPeriod","PayrollAdjustment","SalaryComponent","EmployeeSalaryComponent","EmployeeLoan"]` and `AuditLogListPage.tsx:72-74` — **no `PayrollPolicy` entity**, so policy changes (if any) would not appear in the payroll audit filter either.

---

## 7. i18n / RTL

- **Translations:** `src/app/i18n/translations.ts` (7,948 lines; `en:` at line 2, `ar:` at line 3991). Grep `payrollPolicy|policy.*payroll|payroll.*policy` (case-insensitive) = **0 matches** in both language trees. The `payroll` blocks (EN line 2869+, AR line 6857+) and `navSections.payroll` (EN 128, AR 4117) contain no policy strings. Contrast: Leave Policy EN `leavePolicy:` at 3647 / AR at 7632; Attendance `attendance.policy:` EN 582 / AR 4588.
- **Nav labels:** `navigation.payroll*` keys exist EN (translations.ts:169-173) and AR (4158-4162); no `navigation.payrollPolicy` key.
- **RTL/LTR:** handled globally, feature-independent — `AppSettingsProvider.tsx:54-57,72-78` (`languageToDirection("ar")→"rtl"`, sets `root.dir`), `AppProviders.tsx:38` (Emotion `rtlCache`/`ltrCache`), `emotionCache.ts`, `theme.ts` direction-aware theme. **No payroll-policy-specific RTL work needed** once a feature exists (inheritance is automatic).
- **Verdict:** ⚠️ No strings exist in either language; RTL infrastructure is ✅ ready and shared.

---

## 8. Hidden due to routing / navigation / permission?

**No.** The feature is absent, not suppressed:
- Not route-hidden: no route of any kind exists (§4) — nothing to hide behind.
- Not nav-hidden: no nav item exists, not even `disabled: true` (§4).
- Not permission-hidden: no `HR.PayrollPolicy.*` permission string exists (§4), so no gate can hide anything.
- Not feature-flagged/env-gated: no flag references found (`grep (?i)payroll.?settings|payroll.?config` = 0).

---

## 9. Shared frontend dependencies (Overtime Policy boundary note)

Per the audit boundary, Overtime Policy was not investigated. Shared infrastructure that Agent 1's `Overtime-Policy-Frontend-Audit.md` (§10, lines 212-222) and this audit both rely on — recorded for the coordinator:

- `src/app/router/AppRouter.tsx` — single router; both features would register routes here (payroll block: lines 951-1201).
- `src/app/navigation.ts` — single nav tree (payroll section: lines 370-502).
- `src/app/authorization/permissions.ts` — single permission constants file (payroll: 73-90; leavePolicy: 188-193).
- `src/services/api/apiClient.ts` — shared Axios client (line 6), no policy-specific code.
- `src/app/i18n/translations.ts` — single EN/AR file.
- `src/app/router/RequirePermission.tsx` + `ProtectedRoute.tsx` + `Sidebar.tsx:298-303` — shared gating.
- `icons.Policy` MUI icon already imported and mapped (`Sidebar.tsx:29,205`; `mui-icons.d.ts:145`) — reusable for a future payroll-policy nav entry.
- Cross-domain data flow: payroll *consumes* overtime totals (`payroll.types.ts:55,113,128,…` `totalOvertime`); no payroll-side overtime-rate/policy configuration exists in the frontend (0 `(?i)policy` hits in `src/features/payroll/**` — confirmed by this agent, complementing Agent 1's observation).

---

## 10. Missing pieces (not implemented)

Everything is missing. A future Payroll Policy management feature would need (all listed as *not implemented*; nothing was created by this audit):

1. **Route(s)** in `src/app/router/AppRouter.tsx` under the `AppLayout` branch (e.g., `/payroll/policy` or `/payroll-policies` + `:id`/`new`/`edit`), each with `permission={…}` metadata + `<RequirePermission>` wrapper (pattern: AppRouter.tsx:1075-1099).
2. **Navigation entry** in `src/app/navigation.ts` payroll section (lines 370-502) with `labelKey`, `path`, `permission`, `icon` (`icons.Policy` already available).
3. **Permission constant(s)** in `src/app/authorization/permissions.ts` — e.g., a `payrollPolicy: { view, create, update, delete }` group with backend-matching strings (e.g., `HR.PayrollPolicy.View` — exact strings **must** be confirmed against backend `HRPermissions.cs`, not in this repo).
4. **Types/DTOs** — `PayrollPolicyDto`, `Create/UpdatePayrollPolicyDto` + wire/mapping layer (pattern: `setup/types/salaryComponent.types.ts` + `salaryComponentApi.ts:13-27`).
5. **API service functions** — `src/features/payroll/.../api/payrollPolicyApi.ts` using `apiClient.get/post/put/delete` against the backend policy endpoint (endpoint path **unknown from frontend evidence**; coordinator's note that backend `Program.cs` says "API or UI can create a PayrollPolicy" implies an endpoint exists server-side but is unconsumed).
6. **Query keys** — a `payrollPolicyKeys` (or extension of `payrollKeys`) in `src/features/payroll/query-keys.ts` (current file: lines 9-64, no policy branch).
7. **React Query hooks** — list/detail/create/update/delete hooks with `invalidateQueries` (patterns: `useLeavePolicies.ts`, `useAttendancePolicies.ts`, `useUpdatePayrollPeriod.ts:18-25`).
8. **Page component(s)** — list + create/edit (+ optional detail) pages under `src/features/payroll/` (pattern: `setup/pages/SalaryComponentListPage.tsx` / Leave's `LeavePoliciesPage.tsx` → `Create/Update/Detail`).
9. **Validation schema** — zod schema file (pattern: `setup/schemas/salaryComponentSchema.ts`, `leave/schemas/leavePolicySchemas.ts`).
10. **Translations** — EN + AR keys (list/create/edit/delete titles, field labels, validation messages, success/error toasts) in `src/app/i18n/translations.ts` (EN tree from line 2, AR from line 3991); RTL inherited automatically (§7).
11. **(Optional) audit entity** — add policy entity name to `PAYROLL_ENTITY_NAMES` (`usePayrollAuditLogs.ts:7-14`) if backend audit-logs policy changes.
12. **(Optional) Command Palette entry** in `CommandPalette.tsx` (pattern: lines 86-113) if desired.

---

## 11. Verified facts vs assumptions

**Verified (code evidence, cited above):**
- 0 matches for `(?i)payroll.?policy` and `(?i)PayrollPolic` in `src/` (§2).
- 0 matches for `(?i)policy` anywhere under `src/features/payroll/**` (§2).
- All 28 `/payroll*` routes enumerated; none policy-related (§3, §4).
- Payroll nav section fully enumerated; no policy entry, not disabled (navigation.ts:370-502).
- No `HR.PayrollPolicy.*` / `payrollPolicy` permission constant (permissions.ts entire file read, 258 lines).
- No policy API path, DTO, query key, or hook in the payroll feature (§6).
- No EN or AR payroll-policy translation keys (§7).
- Git history contains no payroll-policy file ever (§2).
- Existing "policy" features are Leave (`/leave-policies`) and Attendance (`/attendance/policies`) only (§3.3).
- `src/features/payroll/setup/` = Salary Components + Adjustments + Loans, not policy (§3.2).

**Assumptions (not verifiable in this repo):**
- Backend has a `PayrollPolicy` entity/table — inferred from repo-root audit docs referencing `PayrollPolicySeeder` and `DELETE FROM dbo.PayrollPolicies` (`LeavePolicy-Seeder-Audit.md:31`, `Window3-Q7-CarryForward-Blocker-Report.md:145`) and the coordinator's statement about `Program.cs` comments; backend source is not in this repo.
- Whether a backend policy REST endpoint already exists (and its path/shape/permissions) cannot be determined from the frontend — no frontend call references one.
- Whether payroll computation currently applies a policy server-side during `POST /Payroll/{periodId}/generate` is plausible but unconfirmed here; the frontend sends only `periodId` (`payrollApi.ts:272-279`) and receives `ApiResult<void>`.
