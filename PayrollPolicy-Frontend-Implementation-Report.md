# Payroll Policy — Frontend Implementation Report

Agent: **Agent 2** · Branch context: `feature/recruitment-frontend` · Scope: **Payroll Policy management frontend only** (no Overtime Policy, no LeavePolicy, no app/router/nav/i18n/services changes).

---

## 1. Changed files (full paths)

All files are **new** (nothing outside this list was created or modified):

```
src/features/payroll-policy/types/payrollPolicy.types.ts
src/features/payroll-policy/api/payrollPolicyApi.ts
src/features/payroll-policy/query-keys.ts
src/features/payroll-policy/hooks/usePayrollPolicies.ts
src/features/payroll-policy/hooks/usePayrollPolicy.ts
src/features/payroll-policy/hooks/useCreatePayrollPolicy.ts
src/features/payroll-policy/hooks/useUpdatePayrollPolicy.ts
src/features/payroll-policy/hooks/useDeletePayrollPolicy.ts
src/features/payroll-policy/schemas/payrollPolicySchemas.ts
src/features/payroll-policy/pages/PayrollPolicyListPage.tsx
src/features/payroll-policy/pages/PayrollPolicyDetailPage.tsx
src/features/payroll-policy/pages/CreatePayrollPolicyPage.tsx
src/features/payroll-policy/pages/UpdatePayrollPolicyPage.tsx
PayrollPolicy-Frontend-Implementation-Report.md   (this file, repo root)
```

### Exports the Coordinator must wire (routes + lazy imports)

| Route (assumed) | Component (named export) |
|---|---|
| `/payroll-policies` | `PayrollPolicyListPage` from `src/features/payroll-policy/pages/PayrollPolicyListPage` |
| `/payroll-policies/new` | `CreatePayrollPolicyPage` from `src/features/payroll-policy/pages/CreatePayrollPolicyPage` |
| `/payroll-policies/:id` | `PayrollPolicyDetailPage` from `src/features/payroll-policy/pages/PayrollPolicyDetailPage` |
| `/payroll-policies/:id/edit` | `UpdatePayrollPolicyPage` from `src/features/payroll-policy/pages/UpdatePayrollPolicyPage` |

Route paths follow the existing conventions (`/leave-policies`, `/attendance/policies`, and the concurrently-built `/overtime-policies`) and are used **internally** by every `navigate()` / breadcrumb in my pages, so they must match what the Coordinator registers. No route, nav, permission or translation file was touched by me.

---

## 2. API contracts actually used

Base URL comes from `VITE_API_BASE_URL=/api`, so axios paths below resolve to `/api/...` (same pattern as `leave-policies`).

### Endpoints (`src/features/payroll-policy/api/payrollPolicyApi.ts`)

| Method | Path | Request | Success response | Failure |
|---|---|---|---|---|
| GET | `/payroll-policies` | — | 200 `ApiResult<PayrollPolicyDto[]>` | 400 → axios throws |
| GET | `/payroll-policies/{id}` | — | 200 `ApiResult<PayrollPolicyDto>` | 400 `ApiResult` (`"Payroll policy not found."`) → axios throws |
| POST | `/payroll-policies` | `CreatePayrollPolicyDto` | 200 `ApiResult<PayrollPolicyDto>` | 400 `ApiResult` (validation messages joined by `\n`) → axios throws |
| PUT | `/payroll-policies/{id}` | `UpdatePayrollPolicyDto` | 200 `ApiResult<PayrollPolicyDto>` | 400 `ApiResult` → axios throws |
| DELETE | `/payroll-policies/{id}` | — | 200 `ApiResult` (typed `ApiResult<null>`) | 400 `ApiResult` → axios throws |

`ApiResult<T>` is reused from `src/services/api/types.ts` (`{ success, message, data }`) — also re-exported from my types file. Every thrown error is decoded with
`getApiErrorMessage(error, fallback)` from `src/services/api/apiError.ts` (the `Result.message` is surfaced; the fallback translation key is used for network/non-API failures).

### DTOs (exact field parity with the backend contract)

- `PayrollPolicyDto` — `id, name, workingDays, workingMinutesPerDay, monthlyFreeMinutes, absentDeductionFactor, enablePartialAttendanceDeduction, partialAttendanceCalculationType, partialAttendanceCalculationTypeId, partialAttendanceCalculationTypeName, partialAttendanceWithPermissionPercentage, partialAttendanceWithoutPermissionPercentage, partialAttendanceWithPermissionDeductionFactor, partialAttendanceWithoutPermissionDeductionFactor, isDefault, isActive` (response only).
- `CreatePayrollPolicyDto` — all fields **except `isActive`** (contract: no `isActive` on create).
- `UpdatePayrollPolicyDto` — every field `?: number|string|boolean | null`.
- `PartialAttendanceCalculationType = { ByDay: 1, ByPercentage: 2 } as const` + derived union type, defined in `types/payrollPolicy.types.ts`, used by the label helper, the select options and the Zod union check. `partialAttendanceCalculationType` stays typed `number` on the DTOs (exactly as the contract states).

### Client-side validation (`schemas/payrollPolicySchemas.ts`, mirrors FluentValidation)

| Field | Rule(s) | Message key |
|---|---|---|
| `name` | required, trimmed, ≤ 100 chars | `fieldRequired`, `nameTooLong` |
| `workingDays` | number > 0 | `fieldRequired`, `greaterThanZero` |
| `workingMinutesPerDay` | number > 0 | `fieldRequired`, `greaterThanZero` |
| `monthlyFreeMinutes` | number ≥ 0 | `fieldRequired`, `nonNegative` |
| `absentDeductionFactor` | number ≥ 0, max 2 decimals | `nonNegative`, `maxTwoDecimals` |
| `partialAttendanceCalculationType` | must be literal `1 \| 2` | `invalidCalculationType` |
| 2 × partial percentages | number ≥ 0, max 2 decimals | `nonNegative`, `maxTwoDecimals` |
| 2 × partial deduction factors | number ≥ 0, max 2 decimals | `nonNegative`, `maxTwoDecimals` |
| booleans | `z.boolean()` | — |
| Update schema | identical rules, each field `.optional()` (validated only when present) | same keys |

- Decimal check: `Number(value.toFixed(2)) === value` (NaN passes the refine on purpose so the earlier `z.number({ message: fieldRequired })` type issue reports "required" for cleared inputs).
- No integer/extra rules were invented (backend only requires `> 0` / `≥ 0` for those fields).
- Zod v4 (`zod@4.5.4`) message params style matches the existing payroll schemas (`z.number({ message })`).

### Business rules surfaced (never re-implemented)

- Single-default promotion/demotion → backend handles it; success updates are reflected through cache invalidation; failures (e.g. *"Cannot remove the default flag from the only default policy. Promote another payroll policy to default first."*, *"Cannot delete the default payroll policy. …"*) are shown verbatim via `useSnackbar().showError` + `FormError`.
- Only UI-side rule added (explicitly allowed): the **list-row delete button is disabled when `isDefault === true`** (the backend always rejects it), with an explanatory tooltip.

### Permissions (read-only import from `src/app/authorization/permissions.ts`)

| Action | Permission | Where gated in-page |
|---|---|---|
| List/view | `HR.PayrollPolicy.View` | route-level (Coordinator); not re-checked in-page |
| Create | `HR.PayrollPolicy.Create` | list "Create" button, empty-state action, `CreatePayrollPolicyPage` → `AccessDenied` |
| Update | `HR.PayrollPolicy.Update` | list row ✎, detail "Edit", `UpdatePayrollPolicyPage` → `AccessDenied` |
| Delete | `HR.PayrollPolicy.Delete` | list row 🗑, detail "Delete" |

---

## 3. Completed features checklist

- [x] **Types** — DTOs per contract, `PartialAttendanceCalculationType` enum (ByDay=1 / ByPercentage=2), `PARTIAL_ATTENDANCE_CALCULATION_TYPE_OPTIONS`, `getCalculationTypeLabel()` helper (mirrors `position.types.ts` style), `ApiResult` re-export.
- [x] **API layer** — 5 functions on `/payroll-policies` exactly as specified.
- [x] **Query keys** — `payrollPolicyKeys = { all, lists(), details(), detail(id) }` (holiday pattern).
- [x] **Hooks (React Query v5)** — `usePayrollPolicies`, `usePayrollPolicy` (`enabled: id > 0`), `useCreatePayrollPolicy`, `useUpdatePayrollPolicy`, `useDeletePayrollPolicy` with invalidation of list **and** detail caches (create → `lists()+details()`; update → `detail(id)+lists()+details()`; delete → `lists()+detail(id)+details()`), so a default-flag change on one row refreshes every row/detail.
- [x] **Schemas** — create + update factories taking `t()`, backend-mirroring rules, 2-decimal checks, enum 1|2 check.
- [x] **List page** — table of all rows (name, workingDays, workingMinutesPerDay, monthlyFreeMinutes, absentDeductionFactor, partial-attendance chip, calculation type label, isDefault chip, isActive chip, actions), client-side name search, skeleton/empty/error states, row click + Enter/Space → detail, Create button (create perm), per-row view/edit/delete (update/delete perms), delete via `ConfirmDialog`.
- [x] **Detail page** — `SectionCard`+`DetailRow` for **every** DTO field (`id, name, workingDays, workingMinutesPerDay, monthlyFreeMinutes, absentDeductionFactor, isDefault, isActive` in *Details*; `enablePartialAttendanceDeduction, partialAttendanceCalculationType (localized label), partialAttendanceCalculationTypeId, partialAttendanceCalculationTypeName, 4 partial values` in *Partial Attendance Deduction*), Back/Edit/Delete actions gated by permission, delete → shared `ConfirmDialog` → delete mutation, backend errors surfaced through snackbar (holiday/position pattern).
- [x] **Create page** — RHF + `zodResolver`, all create fields, permission gate → `AccessDenied`, submit disabled + spinner while pending, success → snackbar + navigate to list, validation errors per field + `FormError` for backend errors.
- [x] **Update page** — loads existing policy (`usePayrollPolicy` + `reset`), all fields incl. `isActive` and `isDefault` (update DTO), same error/permission/pending handling, success → snackbar + navigate to detail.
- [x] **Accessibility** — `aria-label` on every icon action (view/edit/delete), `rowKeyboardProps` for keyboard row activation, `PageHeader titleId` + `TableRegion labelId` for the table region name, `SectionCard title` → named groups, `ConfirmDialog` labelled dialog, visible field labels + helper text.
- [x] **RTL / dark mode / theme** — only MUI `sx` theme tokens (`text.secondary`, `divider`, `action.hover`, `error.main`, `background.default`); no hardcoded colors, no `marginLeft/Right/paddingLeft/Right`, no raw `boxShadow` (respects `ds/no-physical-direction`, `ds/no-raw-box-shadow`).
- [x] **i18n** — every user-facing string goes through `t()`; 61 keys under `payrollPolicy.*` (46 required + 15 extras) listed below, plus the pre-existing `common.home` for the first breadcrumb.

---

## 4. Loading / empty / error / success handling & permission visibility

| State | Behaviour |
|---|---|
| **List loading** | `LoadingSkeleton rows=5 columns=10` inside the card (status/`aria-live` text supplied by the shared component). |
| **List empty** | `EmptyState` `noPolicies` + `noPoliciesDescription`, with the Create button only when `create` permission exists; if the emptiness comes from the search box → `noMatches` + `noMatchesDescription` instead. |
| **List error** | `PageError` with `getApiErrorMessage(error, t("payrollPolicy.loadError"))` — the backend `Result.message` (HTTP 400) is shown when present. |
| **Detail/Edit loading** | `PageLoading`. |
| **Detail/Edit error** (incl. GET-by-id 400 `"Payroll policy not found."`) | `PageError` with `getApiErrorMessage(error, loadError fallback)`, rendered inside a `PageShell` so the breadcrumbs/title stay. |
| **Access denied** | Create/Edit pages render `AccessDenied` inside a `SectionCard` when the relevant permission is missing (after all hooks run, holiday pattern). |
| **Create/Update success** | `showSuccess(createSuccess/updateSuccess)` + navigate (create → `/payroll-policies`, update → `/payroll-policies/{id}`); query caches invalidated by the hook. |
| **Create/Update failure** | Axios 400 → `onError` → `getApiErrorMessage(error, createError/updateError)` → `FormError` at the top of the form **and** snackbar; the 200-with-`success:false` branch (defensive) does the same with `result.message`. Field-level FluentValidation messages are never parsed client-side — they are shown verbatim as the form-level message. |
| **Delete success** | `showSuccess(deleteSuccess)`; dialog closes; detail navigation back to the list (detail page); list stays and refetches (list page). |
| **Delete failure** | Dialog stays open (holiday pattern) and the backend message (e.g. *"Cannot delete the default payroll policy. …"*) is shown in the snackbar via `getApiErrorMessage`. |
| **Pending** | Submit buttons disabled + `CircularProgress` while `isSubmitting \|\| mutation.isPending`; `ConfirmDialog loading` bound to the delete mutation. |
| **Permission visibility** | Create/Edit/Delete controls are *rendered only* when `hasPermission(currentUser?.permissions, permissions.payrollPolicy.*)` is true; page-level access is additionally enforced by the `AccessDenied` branches (the list page assumes the Coordinator's route guard for `HR.PayrollPolicy.View`). |

---

## 5. Translation keys (key | EN | AR)

Namespace `payrollPolicy.*` — **46 required keys + 15 extra keys = 61 keys**. None of these exist in `src/app/i18n/translations.ts` yet (Coordinator adds EN+AR); I did not edit that file.

### Required keys (as specified)

| key | EN | AR |
|---|---|---|
| `payrollPolicy.title` | Payroll Policies | سياسات الرواتب |
| `payrollPolicy.subtitle` | Manage payroll calculation policies | إدارة سياسات احتساب الرواتب |
| `payrollPolicy.create` | Create | إنشاء |
| `payrollPolicy.edit` | Edit | تعديل |
| `payrollPolicy.delete` | Delete | حذف |
| `payrollPolicy.details` | Details | التفاصيل |
| `payrollPolicy.name` | Name | الاسم |
| `payrollPolicy.workingDays` | Working Days | أيام العمل |
| `payrollPolicy.workingMinutesPerDay` | Working Minutes per Day | دقائق العمل في اليوم |
| `payrollPolicy.monthlyFreeMinutes` | Monthly Free Minutes | الدقائق المجانية شهرياً |
| `payrollPolicy.absentDeductionFactor` | Absent Deduction Factor | معامل خصم الغياب |
| `payrollPolicy.enablePartialAttendanceDeduction` | Enable Partial Attendance Deduction | تفعيل خصم الحضور الجزئي |
| `payrollPolicy.partialAttendanceCalculationType` | Partial Attendance Calculation Type | نوع احتساب الحضور الجزئي |
| `payrollPolicy.typeByDay` | By Day | بالأيام |
| `payrollPolicy.typeByPercentage` | By Percentage | بالنسبة المئوية |
| `payrollPolicy.partialAttendanceWithPermissionPercentage` | Partial Attendance Percentage with Permission | نسبة الحضور الجزئي بإذن |
| `payrollPolicy.partialAttendanceWithoutPermissionPercentage` | Partial Attendance Percentage without Permission | نسبة الحضور الجزئي بدون إذن |
| `payrollPolicy.partialAttendanceWithPermissionDeductionFactor` | Deduction Factor with Permission | معامل الخصم مع الإذن |
| `payrollPolicy.partialAttendanceWithoutPermissionDeductionFactor` | Deduction Factor without Permission | معامل الخصم بدون الإذن |
| `payrollPolicy.isActive` | Active Status | الحالة |
| `payrollPolicy.isDefault` | Default Policy | السياسة الافتراضية |
| `payrollPolicy.yes` | Yes | نعم |
| `payrollPolicy.no` | No | لا |
| `payrollPolicy.active` | Active | نشطة |
| `payrollPolicy.inactive` | Inactive | غير نشطة |
| `payrollPolicy.default` | Default | افتراضية |
| `payrollPolicy.notDefault` | Not Default | غير افتراضية |
| `payrollPolicy.loadError` | Failed to load payroll policies. | فشل تحميل سياسات الرواتب. |
| `payrollPolicy.createSuccess` | Payroll policy created successfully. | تم إنشاء سياسة الرواتب بنجاح. |
| `payrollPolicy.updateSuccess` | Payroll policy updated successfully. | تم تحديث سياسة الرواتب بنجاح. |
| `payrollPolicy.deleteSuccess` | Payroll policy deleted successfully. | تم حذف سياسة الرواتب بنجاح. |
| `payrollPolicy.deleteConfirmTitle` | Delete Payroll Policy | حذف سياسة الرواتب |
| `payrollPolicy.deleteConfirmMessage` | Are you sure you want to delete this payroll policy? | هل أنت متأكد من حذف سياسة الرواتب هذه؟ |
| `payrollPolicy.noPolicies` | No payroll policies yet | لا توجد سياسات رواتب بعد |
| `payrollPolicy.noPoliciesDescription` | Create the first payroll policy to define how salaries are calculated. | أنشئ أول سياسة رواتب لتحديد طريقة احتساب الرواتب. |
| `payrollPolicy.viewDetails` | View details | عرض التفاصيل |
| `payrollPolicy.back` | Back | رجوع |
| `payrollPolicy.save` | Save | حفظ |
| `payrollPolicy.cancel` | Cancel | إلغاء |
| `payrollPolicy.actions` | Actions | الإجراءات |
| `payrollPolicy.fieldRequired` | This field is required | هذا الحقل مطلوب |
| `payrollPolicy.nameTooLong` | Name must be at most 100 characters | يجب ألا يتجاوز الاسم 100 حرف |
| `payrollPolicy.greaterThanZero` | Must be greater than 0 | يجب أن تكون القيمة أكبر من 0 |
| `payrollPolicy.nonNegative` | Must be 0 or greater | يجب أن تكون القيمة 0 أو أكثر |
| `payrollPolicy.maxTwoDecimals` | Must have at most 2 decimal places | يجب ألا يتجاوز الرقم خانتين عشريتين |
| `payrollPolicy.invalidCalculationType` | Invalid calculation type | نوع الاحتساب غير صالح |

### Extra keys I introduced

| key | EN | AR |
|---|---|---|
| `payrollPolicy.createTitle` | Create Payroll Policy | إنشاء سياسة رواتب |
| `payrollPolicy.editTitle` | Edit Payroll Policy | تعديل سياسة رواتب |
| `payrollPolicy.detailTitle` | Payroll Policy Details | تفاصيل سياسة الرواتب |
| `payrollPolicy.createError` | Failed to create the payroll policy. Please try again. | فشل إنشاء سياسة الرواتب. يرجى المحاولة مرة أخرى. |
| `payrollPolicy.updateError` | Failed to update the payroll policy. Please try again. | فشل تحديث سياسة الرواتب. يرجى المحاولة مرة أخرى. |
| `payrollPolicy.deleteError` | Failed to delete the payroll policy. Please try again. | فشل حذف سياسة الرواتب. يرجى المحاولة مرة أخرى. |
| `payrollPolicy.searchPlaceholder` | Search by name... | ابحث بالاسم... |
| `payrollPolicy.partialAttendanceSection` | Partial Attendance Deduction | خصم الحضور الجزئي |
| `payrollPolicy.partialAttendance` | Partial Attendance | الحضور الجزئي |
| `payrollPolicy.noMatches` | No matching payroll policies | لا توجد سياسات رواتب مطابقة |
| `payrollPolicy.noMatchesDescription` | Try a different search term. | جرّب كلمة بحث أخرى. |
| `payrollPolicy.deleteDefaultHint` | The default payroll policy cannot be deleted. | لا يمكن حذف سياسة الرواتب الافتراضية. |
| `payrollPolicy.id` | ID | المعرف |
| `payrollPolicy.partialAttendanceTypeId` | Calculation Type ID | معرف نوع الاحتساب |
| `payrollPolicy.partialAttendanceTypeName` | Calculation Type Name | اسم نوع الاحتساب |

### Existing keys reused (already translated, no action needed)

| key | EN | AR | usage |
|---|---|---|---|
| `common.home` | Home | الرئيسية | first breadcrumb on every page (same as holiday/position pages) |
| `common.loading`, `common.accessDenied`, `common.noPermission`, `common.errorFallback` | — | — | used *internally* by shared components (`PageLoading`, `LoadingSkeleton`, `AccessDenied`, `FormError`, `PageError`); not referenced directly by my code except via those components |

**Note:** until the Coordinator adds the `payrollPolicy` namespace, `t()` falls back to rendering the raw key path (that is the i18n helper's designed behaviour, so nothing breaks).

---

## 6. Remaining limitations / notes

1. **No automated tests** — this project has no test runner at all (`package.json` scripts are only `dev`, `build`, `lint`, `preview`, `ds:audit`, `ds:check`, `ds:baseline`), so **no tests were added**. Verification was done by re-reading every written file against the contract (imports, prop names, DTO field names, translation keys extracted programmatically — all 46 required keys confirmed in use).
2. **No build/lint run** — per the task rules (`npm run build` / `npm run lint` / tests are Coordinator-owned to avoid resource contention). Static-review was done against `tsconfig.app.json` flags (`verbatimModuleSyntax`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`), ESLint rules (`ds/no-physical-direction`, `ds/no-raw-box-shadow`, `react-hooks`), **and** the gated detectors of `scripts/design-system-audit.cjs` (DS-08): no raw hex/`rgba()` colors, no numeric `borderRadius` (list card uses `` `${componentTokens.card.radius}px` ``), no numeric `fontWeight` (uses `typeScale.cardTitle.fontWeight`), no physical-direction props, no raw `boxShadow`, no raw `fontSize`, no `style={{`, and all four pages render inside `<PageShell>` (`page-shell-adoption`). `ds:check` itself remains Coordinator-owned.
3. **Routes/nav/translations are not wired** — my pages navigate to `/payroll-policies[...]`; the Coordinator must register exactly those paths, add the nav entry, the route-level `HR.PayrollPolicy.View` guard, and the 61 `payrollPolicy.*` keys from section 5.
4. **Partial-attendance fields are always visible** (in their own labelled section) rather than conditionally hidden behind `enablePartialAttendanceDeduction`. Conditional reveal was explicitly *optional*; always-visible avoids two classes of bugs: (a) an invalid-but-hidden field blocking submission with no visible error, (b) any temptation to drop/reset hidden values on submit (which would silently change stored data). The checkbox is still a plain backend field and there is no added business rule.
5. **Update form always submits every field** (the update DTO allows full payloads and the backend validators apply whenever a field is present, so this is contract-safe). No "dirty-patch" logic was invented.
6. **Form defaults are UI-only** (documented so they are not mistaken for backend rules): `workingDays 5`, `workingMinutesPerDay 480`, `monthlyFreeMinutes 0`, `absentDeductionFactor 1` (matches the backend default), `partialAttendance*Percentage 0`, `partialAttendance*DeductionFactor 1`, calculation type `ByDay`, `isDefault false`, `isActive true` (update only). Backend ignores client defaults it defines itself.
7. **List-row delete is disabled for the default policy** (spec-permitted, reflects backend capability) with a tooltip explaining why; the **detail-page delete button stays enabled** even for the default policy so the backend's message (*"Cannot delete the default payroll policy. …"*) is surfaced through the standard error path rather than hidden.
8. **List is unpaginated** — the endpoint returns all rows with no paging, so the table renders everything (client-side name search only; no `TablePagination`).
9. **`GET /payroll-policies/{id}` returns 400, not 404** — handled: it becomes an axios error and renders through the shared `PageError` + `getApiErrorMessage` path (so "Payroll policy not found." shows as the page error message).
10. **No scope violations** — no file outside `src/features/payroll-policy/**` and this report was created or modified; no git commands, no builds, no other features touched.
