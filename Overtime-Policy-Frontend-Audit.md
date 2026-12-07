# Overtime Policy — Frontend Audit (Agent 1)

**Repo:** `C:\Users\Hashem\source\repos\MicroERP.Frontend` (read-only audit; no source files modified)
**Date:** 2026-11-13
**Scope:** Overtime Policy / overtime settings & configuration / overtime management UI only. Payroll Policy excluded except shared-frontend-dependency notes.

---

## 1. Executive verdict

| Question | Answer |
|---|---|
| Does a dedicated **Overtime Policy management page** exist? | **NO — verified absent.** |
| Is it hidden by routing/nav/permission? | **No — it does not exist at all.** There is no route, no nav entry, no permission constant, no API service, no hooks, no page component. Nothing is merely "gated". |
| What overtime UI DOES exist? | **Overtime transaction (request) pages**: list/pending/unpaid/employee/detail/create/update + an overtime report. These manage individual overtime *requests*, not policy. |
| Nearest adjacent feature | **Attendance Policies** CRUD (`/attendance/policies`) — an attendance-penalty policy, **not** an overtime policy (its DTO has zero overtime fields). |
| Classification | **Feature gap / not implemented on the frontend.** Backend-side overtime-policy computation is implied by UI copy ("recalculated on the server") but is not exposed or configurable anywhere in the frontend. |

---

## 2. Search coverage & evidence of absence

Searches performed (via grep/glob/read over `src/` and repo root):

| Pattern | Result |
|---|---|
| `(?i)overtime.?policy\|OvertimePolic` in `src/` | **0 matches** (confirms coordinator's preliminary grep) |
| `(?i)overtime.?polic\|polic.*overtime` in repo `*.md` | **1 match only**: `LeavePolicy-Seeder-Audit.md:41` (a pre-existing audit doc, see §7) |
| `["'`]/[A-Za-z]*[Pp]olic` (API path literals) | **5 matches, all `/AttendancePolicy`** — `src/features/attendance/api/attendanceApi.ts:485,494,503,514,523`. No `/OvertimePolicy` or any other `*Policy` endpoint exists in `src/` |
| `(?i)"/[a-z]*(setting\|configuration\|setup)` (settings endpoints) | 0 matches |
| Files matching `src/features/payroll/**/*Polic*` | 0 matches (observation only; Payroll Policy is Agent 2's scope) |
| `(?)iOvertimePolic` in `src/services/` (`apiClient.ts`, `types.ts`, `apiError.ts`) | 0 — shared API client contains no overtime-policy code |

**Verified fact:** the frontend contains no symbol, route, string, translation key, or API path named "overtime policy".

---

## 3. What exists instead: OVERTIME TRANSACTION pages (NOT policy management)

### 3.1 Routes — `src/app/router/AppRouter.tsx`

All are children of `<Route element={<ProtectedRoute />}>` (line 219) → `<Route element={<AppLayout />}>` (line 233), so parent layout is **AppLayout** for every one:

| Route path | Component | Permission (line) |
|---|---|---|
| `/attendance/overtime` (lines 765-773) | `OvertimeListPage mode="all"` | `HR.Overtime.View` (768, 772) |
| `/attendance/overtime/pending` (774-782) | `OvertimeListPage mode="pending"` | `HR.Overtime.View` (777, 781) |
| `/attendance/overtime/unpaid` (783-791) | `OvertimeListPage mode="unpaid"` | `HR.Overtime.View` (786, 790) |
| `/attendance/overtime/new` (792-800) | `CreateOvertimePage` | `HR.Overtime.Create` (795, 799) |
| `/attendance/overtime/employee/:employeeId` (801-809) | `OvertimeListPage mode="employee"` | `HR.Overtime.View` (804, 808) |
| `/attendance/overtime/:id` (810-818) | `OvertimeDetailPage` | `HR.Overtime.View` (813, 817) |
| `/attendance/overtime/:id/edit` (819-827) | `UpdateOvertimePage` | `HR.Overtime.Update` (822, 826) |
| `/attendance/reports/overtime` (843-851) | `OvertimeReportsPage` | `HR.Overtime.View` (846, 850) |

Page imports: `AppRouter.tsx:42-46` (`OvertimeReportsPage`, `OvertimeListPage`, `OvertimeDetailPage`, `CreateOvertimePage`, `UpdateOvertimePage`).

### 3.2 Sidebar/navigation — `src/app/navigation.ts`

- Overtime group (lines 193-224): labelKey `navigation.overtime`, path `/attendance/overtime`, permission `HR.Overtime.View`, icon `AccessTime`; children: `navigation.overtimeList` (200-204), `navigation.overtimePending` (205-210), `navigation.overtimeUnpaid` (211-216), `navigation.overtimeReport` → `/attendance/reports/overtime` (217-222). **No "policy" child exists in this group.**
- Adjacent Attendance Policies entry (lines 187-192): labelKey `attendance.policiesTitle`, path `/attendance/policies`, permission `HR.Attendance.View`, icon `Policy`.

### 3.3 Supported operations (transactions)

- **View:** list (all/pending/unpaid/employee), detail, report — `src/features/attendance/pages/OvertimeListPage.tsx`, `OvertimeDetailPage.tsx`, `OvertimeReportsPage.tsx`
- **Create:** manual request — `CreateOvertimePage.tsx` (permission `HR.Overtime.Create`)
- **Edit:** pending-only — `UpdateOvertimePage.tsx:275` renders `attendance.overtime.onlyPendingEdit` guard; page-level check `hasPermission(..., permissions.overtime.update)` at `UpdateOvertimePage.tsx:74`
- **Approve / Reject / Bulk-approve:** hooks `useApproveOvertime`, `useRejectOvertime`, `useBulkApproveOvertime` (`hooks/useOvertimes.ts:174-195`), UI in `OvertimeDetailPage`/`OvertimeListPage` + `components/RejectOvertimeDialog.tsx`
- **Cancel / Delete:** `useCancelOvertime` (207), `useDeleteOvertime` (217)

### 3.4 Permissions — `src/app/authorization/permissions.ts`

- `overtime` group, lines 91-97: `HR.Overtime.View`, `HR.Overtime.Create`, `HR.Overtime.Update`, `HR.Overtime.Delete`, `HR.OvertimeApproval.Approve`, `HR.OvertimeApproval.Reject`
- **No `overtimePolicy` (or similar) permission group exists.** Compare: `leavePolicy` group exists at lines 188-192 (`HR.LeavePolicy.*`) — Leave Policy has dedicated permissions; Overtime Policy has none.
- Attendance-policy routes reuse `HR.Attendance.View/Create/Update` (`AppRouter.tsx:749, 758, 763`).

---

## 4. The adjacent-but-different feature: ATTENDANCE POLICIES (not overtime policy)

Exists and fully functional — but it is an **attendance penalties/limits policy**, and it must not be confused with an overtime policy.

- **Route:** `/attendance/policies` (list) → `AppRouter.tsx:746-754`, `RequirePermission "HR.Attendance.View"`; `/attendance/policies/new` (755-759, `HR.Attendance.Create`); `/attendance/policies/:id/edit` (760-764, `HR.Attendance.Update`). **Delete** has no dedicated route — handled in-page via dialog (`AttendancePoliciesPage.tsx:108-128, 416-425`).
- **Layout:** AppLayout (same parent chain as §3.1).
- **Nav:** `navigation.ts:187-192` (`attendance.policiesTitle`, permission `HR.Attendance.View`).
- **Pages:** `src/features/attendance/pages/AttendancePoliciesPage.tsx` (list, search, delete dialog), `CreateAttendancePolicyPage.tsx`, `UpdateAttendancePolicyPage.tsx`.
- **Operations:** view/create/edit/delete — all four supported.
- **DTO evidence (verified):** `AttendancePolicyDto` at `src/features/attendance/types/attendance.types.ts:340-362`, `CreateAttendancePolicyDto` 364-385, `UpdateAttendancePolicyDto` 387-408. Fields are only: name, penalty points (absent/partial-attendance/unpaid-leave/annual-leave/sick-leave/missing-check-in/out/early-leave), leave limits, late/lost-time grace & minutes-per-point, minimum work minutes, min/max performance score, `isDefault`. **Zero overtime fields.** The form (`UpdateAttendancePolicyPage.tsx:84-108`) maps exactly these fields; there is no Overtime section rendered.
- **Schemas:** `src/features/attendance/schemas/attendancePolicySchemas.ts` — no overtime field.
- **API:** `attendanceApi.ts:482-523` → `GET /AttendancePolicy`, `GET /AttendancePolicy/{id}`, `POST /AttendancePolicy`, `PUT /AttendancePolicy/{id}`, `DELETE /AttendancePolicy/{id}`.
- **Hooks:** `src/features/attendance/hooks/useAttendancePolicies.ts` (queries `attendanceKeys.policies.all/detail`, mutations invalidate `policies.all` (+ `policies.detail(id)` on update) — lines 16-75).
- **Query keys:** `src/features/attendance/query-keys.ts:70-72`.

### 4.1 Orphaned overtime-policy translation keys under `attendance.policy` (important evidence)

English (`src/app/i18n/translations.ts`, namespace `attendance.policy`):
- line 603 `holidayOvertimeRateLabel: "Holiday overtime rate"`
- line 634 `overtimeRate: "Overtime Rate"`
- line 635 `overtimeRateLabel: "Overtime rate"`
- line 636 `overtimeSection: "Overtime"`
- line 652 `weekendOvertimeRateLabel: "Weekend overtime rate"`

Arabic equivalents (same file):
- line 4589 `holidayOvertimeRateLabel: "نسبة العمل الإضافي في العطلات"`
- lines 4619-4621 `overtimeRate` / `overtimeRateLabel` / `overtimeSection` (`"نسبة العمل الإضافي"`, `"العمل الإضافي"`)
- line 4636 `weekendOvertimeRateLabel: "نسبة العمل الإضافي في عطلة نهاية الأسبوع"`

**Verified:** these keys are **referenced nowhere** — grep for `policy\.(overtime|holidayOvertime|weekendOvertime)` returns 0 files, and grep for `holidayOvertimeRateLabel|weekendOvertimeRateLabel|overtimeSection` returns only their definitions in `translations.ts`. They are dead strings, presumably left over from a planned (or removed) overtime-rate section inside the attendance policy form.

---

## 5. How the frontend currently CONSUMES overtime "policy"

There is no policy fetch. Overtime rates/multipliers reach the UI only as **per-record, server-computed values** inside overtime responses:

1. **Server-side recalculation (documented in UI copy):**
   - `translations.ts:997` (create hint): *"Total minutes, rate, multiplier and amount are recalculated on the server."*
   - `translations.ts:1041-1042` (update hint): a save may change schedule **or exactly one calculation value (hourly rate, multiplier, amount)**.
   - `translations.ts:1018`: only one calculation value can change at a time.
2. **Create form takes no rate input:** `CreateManualOvertimeDto` (`attendance.types.ts:754-760`) = employeeId, start/end, type, reason only. `Select-String` over `CreateOvertimePage.tsx` for `policy|rate|multiplier` returns **0 matches**.
3. **Update form can override per-record calc values:** `UpdateOvertimeDto` (`attendance.types.ts:762-770`) includes optional `hourlyRate`, `multiplier`, `amount`; edited in `UpdateOvertimePage.tsx:335-363` with change-mode guard logic at lines 96-150.
4. **Read/display of server-provided rate data:**
   - `EmployeeOvertimeDto` / `OvertimeRowDto` / `OvertimeReportItemDto` carry `hourlyRate`, `multiplier`, `amount` — `attendance.types.ts:693-694, 744-745, 815-816`
   - Displayed in `OvertimeListPage.tsx:689, 798`, `OvertimeDetailPage.tsx:335-336`, `OvertimeReportsPage.tsx:481, 522`, `UpdateOvertimePage.tsx:348`.
5. **No endpoint returns a policy object.** All `*Policy*` API literals are `/AttendancePolicy` (§2). Nothing like `GET /OvertimePolicy` exists.

**Conclusion:** from the frontend's perspective, overtime policy configuration is **backend-internal**; the client only receives its computed results (hourlyRate/multiplier/amount) per overtime record. *(Assumption flagged: whether the backend stores this in an `OvertimePolicy` table cannot be confirmed from this repo — see §7.)*

### 5.1 API integration map (transactions, for reference)

Service file: `src/features/attendance/api/attendanceApi.ts`

| Function | HTTP | Path (lines) |
|---|---|---|
| `getOvertimeReport` | GET | `/OvertimeReports` (786-794) |
| `exportOvertimeReport` | GET | `/OvertimeReports/export` (796-804) |
| `exportOvertimePdf` | GET | `/OvertimeReports/export/Pdf` (806-814) |
| `exportOvertimeEmployeeReport` | GET | `/OvertimeReports/export/employee` (816-824) |
| `getOvertimes` | GET | `/EmployeeOvertimes` (829-834) |
| `getOvertime` | GET | `/EmployeeOvertimes/{id}` (836-843) |
| `getEmployeeOvertimes` | GET | `/EmployeeOvertimes/employee/{id}` (845-852) |
| `getPendingOvertimes` | GET | `/EmployeeOvertimes/pending` (854-859) |
| `getUnpaidOvertimes` | GET | `/EmployeeOvertimes/unpaid` (861-866) |
| `createOvertime` | POST | `/EmployeeOvertimes` (868-876) |
| `updateOvertime` | PUT | `/EmployeeOvertimes/{id}/UpdateOvertime` (878-887) |
| `approveOvertime` | PUT | `/EmployeeOvertimes/{id}/approve` (889-896) |
| `bulkApproveOvertime` | POST | `/EmployeeOvertimes/bulk-approve` (899-908) |
| `rejectOvertime` | PUT | `/EmployeeOvertimes/{id}/reject` (910-920) |
| `cancelOvertime` | PUT | `/EmployeeOvertimes/{id}/cancel` (922-931) |
| `deleteOvertime` | DELETE | `/EmployeeOvertimes/{id}` (933-940) |

React Query hooks: `src/features/attendance/hooks/useOvertimes.ts` — `useOvertimeRows` (single query behind all list modes via `/OvertimeReports`, doc comment lines 41-52), `useOvertime` (133), mutations (155-224). **Cache invalidation:** shared `useOvertimeInvalidation()` (lines 142-153) invalidates `attendanceKeys.overtime.all()` **and** `attendanceKeys.overtimeReports.root()` on every mutation; `staleTime = 30_000` (line 33). Query keys: `query-keys.ts:145-157` (`overtime.*`, `overtimeReports.*`).

Report cards entry point: `ReportsIndexPage.tsx:140-144` (overtime report card → `/attendance/reports/overtime`).

---

## 6. i18n / RTL-LTR

- **Overtime transaction strings:** fully translated EN + AR — `attendance.overtime.*` block EN at `translations.ts:975-1046`, AR counterpart at ~4966-5043 (e.g. AR `updateHintTitle` line 5008); report keys `attendance.reports.overtimeRate` etc. EN 1076-1083; nav keys `navigation.overtime*` EN 199-203; type/status/source labels EN 811-823.
- **Overtime *policy* strings:** only the five **orphaned** `attendance.policy.*overtime*` keys (§4.1), present in **both EN and AR** but referenced nowhere. There is no `attendance.overtimePolicy.*` (or any dedicated) namespace.
- **RTL/LTR:** handled globally, so any future policy page inherits it automatically:
  - `src/app/providers/AppSettingsProvider.tsx:57` (`lang === "ar" ? "rtl" : "ltr"`), lines 72-78 set `root.dir`
  - `src/app/theme/theme.ts:29,146-190` derives MUI theme direction from locale
  - `src/app/theme/emotionCache.ts:2-13` stylis RTL plugin; `src/app/providers/AppProviders.tsx:38` picks `rtlCache` vs `ltrCache`
  - `LoginPage.tsx:117` renders `dir={direction}`; design doc `docs/design-system/rtl.md`
  - **No overtime-policy-specific RTL work is needed or exists.**

---

## 7. Is it hidden by routing / navigation / permission?

**No.** Verified for each layer:

1. **Routing:** every `Route` element in `AppRouter.tsx` was enumerated for policy/overtime paths — only `/attendance/policies*` (attendance) and `/attendance/overtime*` + `/attendance/reports/overtime` (transactions) exist. No commented-out or conditional overtime-policy route.
2. **Navigation:** `navigation.ts` overtime group (193-224) has exactly 4 children, none policy-related; no dormant/desired-entry.
3. **Permissions:** `permissions.ts` has no overtime-policy constant to grant or deny; `RequirePermission` (`RequirePermission.tsx:12-29`) simply renders `AccessDenied` when a check fails — but there is nothing to gate.
4. **Feature-flag / env:** no matches for settings/configuration endpoints (§2).

The feature is **absent, not hidden**.

---

## 8. Backend hint (cross-repo evidence, not frontend code)

- `LeavePolicy-Seeder-Audit.md:41` (pre-existing audit doc at repo root) references **`OvertimePolicySeeder`** (`MicroERP.Persistence\Seed\OvertimePolicySeeder.cs`) as *never invoked* (corroborated by `docs\ATTENDANCE-DEMO-SEEDER-PLAN.md:287`).
- **Assumption (not verified in this repo):** the backend likely has an `OvertimePolicy` entity/table that no frontend UI, API client function, or seeder invocation currently targets. The frontend audit cannot confirm backend routes/DTOs.

---

## 9. Missing pieces (not implemented)

If an Overtime Policy **management** feature were to be added, every layer is missing (nothing partially exists except the 5 orphaned translation keys):

| Layer | Status | Closest existing pattern to mirror |
|---|---|---|
| Permission constant | ❌ Missing — no `overtimePolicy.*` (e.g. `HR.OvertimePolicy.View/Create/Update/Delete`) | `permissions.ts:91-97` (`overtime`), `188-192` (`leavePolicy`) |
| Route(s) | ❌ Missing (e.g. `/attendance/overtime/policies`, `.../new`, `.../:id/edit`) | `AppRouter.tsx:746-764` (attendance policies) |
| Nav entry | ❌ Missing (child under `navigation.overtime` group) | `navigation.ts:187-192`, `193-224` |
| Page component(s) | ❌ Missing (list/create/edit — likely no per-record delete if singleton) | `AttendancePoliciesPage.tsx`, `Create/UpdateAttendancePolicyPage.tsx` |
| DTOs / types | ❌ Missing (no `OvertimePolicyDto`, `Create/UpdateOvertimePolicyDto`) | `attendance.types.ts:340-408` |
| API service functions | ❌ Missing (no `/OvertimePolicy*` endpoint calls) | `attendanceApi.ts:482-523` |
| React Query hooks | ❌ Missing (`useOvertimePolicies` etc.) | `useAttendancePolicies.ts:16-75` |
| Query keys | ❌ Missing (`attendanceKeys.overtimePolicy.*`) | `query-keys.ts:70-72` |
| Zod schemas (forms) | ❌ Missing | `attendancePolicySchemas.ts` |
| Translations EN | ⚠️ Partial — 5 orphaned keys under `attendance.policy` (§4.1); no management-UI strings (title/list/create/edit/delete/success/error) | `translations.ts:582-653` |
| Translations AR | ⚠️ Partial — same 5 orphaned keys (§4.1); same gap for management strings | `translations.ts:4568-4637` |
| RTL/LTR support | ✅ Inherited globally (§6) — no extra work | `AppSettingsProvider.tsx`, `emotionCache.ts` |
| Cache invalidation for policy reads | ❌ Missing | `useAttendancePolicies.ts` + `useOvertimes.ts:142-153` |

---

## 10. Shared frontend dependencies (Payroll Policy boundary note)

Not investigated (Agent 2 owns Payroll Policy); noted only as shared infrastructure an overtime-policy feature would touch:

- **`src/app/router/AppRouter.tsx`** — single router; both features register routes here.
- **`src/app/navigation.ts`** — single nav tree.
- **`src/app/authorization/permissions.ts`** — single permission constants file.
- **`src/services/api/apiClient.ts`** — shared HTTP client; no policy-specific code.
- **`src/app/i18n/translations.ts`** — single EN/AR translation file (7,948 lines).
- **Overtime data flowing into payroll (verified observation):** `src/features/payroll/types/payroll.types.ts:55,113,128,...` (`totalOvertime`), `payrollApi.ts:403`, report pages under `payroll/pages/reports/*` — payroll *consumes* overtime totals; no payroll-side overtime rate/policy configuration was found by pattern search (delegated to Agent 2).
- **Audit feature:** `src/features/audit/pages/AuditLogListPage.tsx:71` lists entity `"EmployeeOvertime"`; `src/features/audit/utils/getEventDisplay.tsx:94-95` maps its update event — an overtime-policy entity is not present there.

---

## 11. Verified facts vs assumptions

**Verified (from code, with citations above):**
- Zero `overtime policy` matches anywhere in `src/`.
- All overtime routes/nav/permissions/operations are transaction-scoped (§3).
- Attendance Policies exists but its DTO/forms contain no overtime fields (§4).
- The 5 `attendance.policy.*overtime*` translation keys exist in EN+AR and are referenced nowhere (§4.1).
- No `*Policy*` API path except `/AttendancePolicy` (§2).
- Rate/multiplier/amount are displayed from server responses; create form has no rate input; UI copy states server recalculation (§5).
- RTL/LTR is a global concern handled by app providers (§6).
- Nothing is route/nav/permission-hidden — the feature is absent (§7).

**Assumptions (unverified in this repo):**
- Backend has an `OvertimePolicy` entity — inferred solely from `LeavePolicy-Seeder-Audit.md:41` (`OvertimePolicySeeder` reference); backend source not audited here.
- Orphaned `attendance.policy` overtime keys suggest an overtime-rate section was planned (or removed) inside the attendance-policy UI.
- Whether backend computes `multiplier` from weekend/holiday-specific rates (implied by `holidayOvertimeRateLabel`/`weekendOvertimeRateLabel` and `OvertimeType.Weekend/Holiday`) cannot be confirmed from frontend code.
