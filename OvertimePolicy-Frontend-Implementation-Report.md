# Overtime Policy — Frontend Implementation Report

Agent 1 · branch `feature/recruitment-frontend` · scope: `src/features/overtime-policy/**` only.

## 1. Files created

| File | Purpose |
| --- | --- |
| `src/features/overtime-policy/types/overtimePolicy.types.ts` | `OvertimePolicyDto`, `CreateOvertimePolicyDto`, `UpdateOvertimePolicyDto`, re-export `ApiResult<T>` |
| `src/features/overtime-policy/query-keys.ts` | `overtimePolicyKeys` (`all` / `lists` / `list` / `details` / `detail(id)`) |
| `src/features/overtime-policy/api/overtimePolicyApi.ts` | 5 axios calls against `apiClient` |
| `src/features/overtime-policy/hooks/useOvertimePolicies.ts` | List query, accepts `{ enabled?: boolean }` |
| `src/features/overtime-policy/hooks/useOvertimePolicy.ts` | Detail query, `enabled: id > 0` |
| `src/features/overtime-policy/hooks/useCreateOvertimePolicy.ts` | Create mutation, invalidates lists |
| `src/features/overtime-policy/hooks/useUpdateOvertimePolicy.ts` | Update mutation, invalidates detail + lists |
| `src/features/overtime-policy/hooks/useDeleteOvertimePolicy.ts` | Delete mutation, invalidates lists + detail |
| `src/features/overtime-policy/schemas/overtimePolicySchemas.ts` | `createOvertimePolicySchema(t)` / `updateOvertimePolicySchema(t)` factories (Zod v4) |
| `src/features/overtime-policy/pages/OvertimePolicyListPage.tsx` | List page |
| `src/features/overtime-policy/pages/OvertimePolicyDetailPage.tsx` | Detail page |
| `src/features/overtime-policy/pages/CreateOvertimePolicyPage.tsx` | Create form page |
| `src/features/overtime-policy/pages/UpdateOvertimePolicyPage.tsx` | Edit form page |

No files outside `src/features/overtime-policy/**` were modified. `src/app/**`, `src/components/**`, `src/services/**`, other features, `package.json` and configs are untouched. No git commands were run; the ~496 pre-existing dirty entries remain untouched (the new feature dir appears as one untracked entry).

## 2. API contract as implemented

Base: `apiClient` (`/api` baseURL) → paths below are relative to it. All responses are `ApiResult<T>` (`{ success, message, data? }`); axios throws on 4xx, and errors are surfaced with `getApiErrorMessage(error, fallback)` (`src/services/api/apiError.ts`).

| Method | Path | Request | Response |
| --- | --- | --- | --- |
| GET | `/overtime-policies` | — | `ApiResult<OvertimePolicyDto[]>` (no paging) |
| GET | `/overtime-policies/{id}` | — | `ApiResult<OvertimePolicyDto>`; 404 body message `Overtime policy not found.` |
| POST | `/overtime-policies` | `CreateOvertimePolicyDto` | `ApiResult<OvertimePolicyDto>` |
| PUT | `/overtime-policies/{id}` | `UpdateOvertimePolicyDto` | `ApiResult<OvertimePolicyDto>` |
| DELETE | `/overtime-policies/{id}` | — | `ApiResult<null>`; 400 examples: `The default overtime policy cannot be deleted. Set another policy as default first.` / `Cannot remove the default flag from the only default overtime policy. Set another policy as default first.` |

DTOs match the backend exactly:

- `OvertimePolicyDto`: `id, name, normalMultiplier, weekendMultiplier, minimumWeekendHolidayWorkMinutes, holidayMultiplier, workingHoursPerDay, maxHoursPerDay, minimumNormalOvertimeMinutes, requireApproval, isActive, isDefault`
- `CreateOvertimePolicyDto`: same fields minus `isActive`
- `UpdateOvertimePolicyDto`: every field optional (`?: T | null`), including `isActive`

Validation mirrored in Zod: `name` required, max 200 chars; multipliers ≥ 0 with max 2 decimals; `minimumWeekendHolidayWorkMinutes` ≥ 0; `workingHoursPerDay` > 0; `maxHoursPerDay` > 0; `minimumNormalOvertimeMinutes` ≥ 0.

## 3. Feature checklist

- **List** (`OvertimePolicyListPage`): 10 columns (name, 3 multipliers, working/max hours, requireApproval/isDefault/isActive badges, actions), row click + `rowKeyboardProps` keyboard activation → detail, per-row view/edit/delete buttons with `aria-label`s, create button in header. No pagination/search/filter (backend returns a plain array; scope was plain CRUD).
- **Detail** (`OvertimePolicyDetailPage`): breadcrumbs, three `SectionCard` groups with `DetailRow`s for all 11 fields, booleans rendered as `StatusBadge`s, back/edit/delete header actions.
- **Create** (`CreateOvertimePolicyPage`): RHF `Controller` + `zodResolver`, checkbox fields `requireApproval` / `isDefault` (no `isActive` on create, per backend), submit → navigate to list.
- **Update** (`UpdateOvertimePolicyPage`): same form plus `isActive` checkbox; form `reset()` from the loaded policy in a `useEffect`; submit → navigate back to detail.
- **Delete**: shared `ConfirmDialog` on list and detail; success → snackbar + navigation/refresh; the delete action is **disabled where `isDefault === true`** (the backend always rejects deleting the default policy).
- **Permissions**: every page gates on `hasPermission(currentUser?.permissions, permissions.overtimePolicy.{view,create,update,delete})` and renders `AccessDenied` (or hides the action) otherwise. The list query runs with `enabled: canView` so unauthorized users never fetch data.
- **Theme/a11y**: only shared components (`PageShell`, `PageHeader`, `SectionCard`, `StatusBadge`, `DetailRow`, `EmptyState`, `PageError`, `PageLoading`, `FormError`, `LoadingSkeleton`, `TableRegion`, `ConfirmDialog`, `AccessDenied`) and theme tokens; numeric inputs use `slotProps={{ htmlInput: { min, step } }}` (`step: "any"` for multipliers/hours, `step: 1` for minutes).

## 4. State handling

- **Loading**: list → `LoadingSkeleton rows={5} columns={10}`; detail/edit → `PageLoading`.
- **Empty**: list → `EmptyState` with `noPolicies` / `noPoliciesDescription` and a create action for users with create permission.
- **Error**: load failures → `PageError` with `getApiErrorMessage(error, t("overtimePolicy.loadError"))` and a back action (list renders it inside the card). Mutation failures → snackbar + `FormError` (`createError` / `updateError` / `deleteError` fallbacks); backend `result.message` shown when `success === false`.
- **Success**: `createSuccess` / `updateSuccess` / `deleteSuccess` snackbars, then navigation + query invalidation.
- **Permission denied**: `AccessDenied` inside a `SectionCard`, with the page header/breadcrumbs kept for context.

## 5. Translation keys (namespace `overtimePolicy.*`)

Mandated keys (42) plus 7 extras used by the implementation — all must be added to `translations.ts` (EN + AR) by the Coordinator. `common.home` is reused and already exists.

| Key | EN | AR |
| --- | --- | --- |
| `title` | Overtime Policies | سياسات العمل الإضافي |
| `subtitle` | Manage overtime multipliers, thresholds and approval rules | إدارة مضاعفات العمل الإضافي وحدوده وقواعد اعتماده |
| `create` | Create Policy | إنشاء سياسة |
| `createTitle` *(extra)* | Create Overtime Policy | إنشاء سياسة عمل إضافي |
| `edit` | Edit | تعديل |
| `editTitle` *(extra)* | Edit Overtime Policy | تعديل سياسة العمل الإضافي |
| `details` | Details | التفاصيل |
| `name` | Policy name | اسم السياسة |
| `normalMultiplier` | Normal multiplier | المضاعف العادي |
| `weekendMultiplier` | Weekend multiplier | مضاعف أيام الراحة |
| `holidayMultiplier` | Holiday multiplier | مضاعف العطلات |
| `minimumWeekendHolidayWorkMinutes` | Minimum weekend/holiday work minutes | الحد الأدنى لدقائق العمل في أيام الراحة والعطلات |
| `workingHoursPerDay` | Working hours per day | ساعات العمل اليومية |
| `maxHoursPerDay` | Max hours per day | الحد الأقصى للساعات يوميًا |
| `minimumNormalOvertimeMinutes` | Minimum normal overtime minutes | الحد الأدنى لدقائق العمل الإضافي العادي |
| `requireApproval` | Require approval | يتطلب اعتمادًا |
| `isActive` | Active | مفعّلة |
| `isDefault` | Default policy | السياسة الافتراضية |
| `yes` | Yes | نعم |
| `no` | No | لا |
| `active` | Active | نشطة |
| `inactive` | Inactive | غير نشطة |
| `default` | Default | افتراضية |
| `notDefault` | Not default | غير افتراضية |
| `loadError` | Failed to load overtime policies. | فشل تحميل سياسات العمل الإضافي. |
| `createSuccess` | Overtime policy created successfully. | تم إنشاء سياسة العمل الإضافي بنجاح. |
| `updateSuccess` | Overtime policy updated successfully. | تم تحديث سياسة العمل الإضافي بنجاح. |
| `deleteSuccess` | Overtime policy deleted successfully. | تم حذف سياسة العمل الإضافي بنجاح. |
| `deleteConfirmTitle` | Delete overtime policy? | حذف سياسة العمل الإضافي؟ |
| `deleteConfirmMessage` | This action cannot be undone. | لا يمكن التراجع عن هذا الإجراء. |
| `noPolicies` | No overtime policies yet | لا توجد سياسات عمل إضافي بعد |
| `noPoliciesDescription` | Create your first policy to start configuring overtime rules. | أنشئ سياستك الأولى لبدء تكوين قواعد العمل الإضافي. |
| `viewDetails` | View details | عرض التفاصيل |
| `back` | Back | رجوع |
| `save` | Save | حفظ |
| `cancel` | Cancel | إلغاء |
| `actions` | Actions | الإجراءات |
| `required` | This field is required. | هذا الحقل مطلوب. |
| `nameTooLong` | Name must be 200 characters or fewer. | يجب ألا يتجاوز الاسم 200 حرف. |
| `nonNegative` | Value cannot be negative. | لا يمكن أن تكون القيمة سالبة. |
| `maxTwoDecimals` | At most two decimal places are allowed. | يُسمح بمنزلتين عشريتين كحد أقصى. |
| `greaterThanZero` | Value must be greater than zero. | يجب أن تكون القيمة أكبر من صفر. |
| `fieldRequired` | Enter a valid number. | أدخل رقمًا صالحًا. |
| `createError` *(extra)* | Failed to create overtime policy. | فشل إنشاء سياسة العمل الإضافي. |
| `updateError` *(extra)* | Failed to update overtime policy. | فشل تحديث سياسة العمل الإضافي. |
| `deleteError` *(extra)* | Failed to delete overtime policy. | فشل حذف سياسة العمل الإضافي. |
| `multipliersSection` *(extra)* | Multipliers | المضاعفات |
| `hoursSection` *(extra)* | Daily hours & thresholds | الساعات اليومية والحدود |

## 6. Assumptions for the Coordinator

1. **Routes** (to be registered by you; nothing outside the feature was touched):
   - `/overtime-policies` → `OvertimePolicyListPage`
   - `/overtime-policies/new` → `CreateOvertimePolicyPage`
   - `/overtime-policies/:id` → `OvertimePolicyDetailPage`
   - `/overtime-policies/:id/edit` → `UpdateOvertimePolicyPage`
2. **Permissions**: `permissions.overtimePolicy.{view,create,update,delete}` already exist in `src/app/authorization/permissions.ts` (`HR.OvertimePolicy.*`) and are only imported, never modified.
3. **Seed values in forms are UI defaults only**, not business rules: name `""`, multipliers `1`, `minimumWeekendHolidayWorkMinutes` `60` (backend default), `workingHoursPerDay` `8`, `maxHoursPerDay` `12`, `minimumNormalOvertimeMinutes` `30`, booleans `false` (`isActive: true` on edit before load).
4. **Invalid/missing `:id`** (`NaN`) disables the detail query; the page falls through to `PageError` with the `loadError` fallback.

## 7. Limitations

- No test runner exists in this repo, and per scope no `npm run build` / `npm run lint` / tests were executed — code was verified by re-reading every created file against the shared component APIs (`components/index.ts`, `PageShell`, `SectionCard`, `ConfirmDialog`, `StatusBadge`, `DetailRow`, `TableRegion`, `EmptyState`, `PageError`, `LoadingSkeleton`) and against existing feature patterns (`holiday`, `leave`, `payroll-policy`, `attendance`).
- The list endpoint has no paging/search; if the backend later adds them, `useOvertimePolicies` and the list page need extending.
- Delete is only gated client-side for the default policy; the backend remains the authority and its 400 messages are surfaced verbatim.
