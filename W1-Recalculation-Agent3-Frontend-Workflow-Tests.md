# W1 Recalculation — Agent 3 Deliverable: Frontend Workflow, Permissions/User Feedback, Test & Acceptance Analysis

**Window 1 (Leave Policy) · Three-agent READ-ONLY planning team · Agent 3 (Frontend / Workflow / Tests)**

> **READ-ONLY STATEMENT:** This document was produced by static file inspection only. No existing file was modified; no source, DTO, TODO.md, report, package.json, or configuration file was changed. No build, test execution, lint/typecheck, app startup, browser verification, database access, or git mutation was performed. Exactly one file was created: this one. Backend repository (`C:\Users\Hashem\source\repos\Micro ERP`) was read for contract/permission evidence only.
>
> **CLOSEOUT UPDATE (Agent 3, documentation-only):** this same file was later edited to incorporate Approved Decisions OD-17–OD-20, the approved target workflow (§3.6), and the OD-20 hand-off verification (§8.1). Still exactly one file touched; no other file, source, package, app run, browser, or git operation was involved.
>
> **FROZEN FORMULA (decided; not reopened by this agent):**
>
> `NewBalance = max(NewEntitlementAsOfRecalculationDate - PreviouslyUsedDays, 0)`
>
> Historical `UsedDays` is preserved. Scope decisions cited, not reopened: `scripts/i18n-pending/TODO.md` Phase 0 §2.11 (`:970`), §2.10 contract (`:968`), Q-B7 Option C (`:1045`); `LeavePolicy-W2-Window1-Dependency-Checklist.md` H-1 (`:44`), H-3/R4 (`:23`, `:46`); `LeavePolicy-W2-Unresolved-Questions.md` R3 (`:16`), R5 (`:17`) — cited, NOT closed.

**Tag legend:** `[EVIDENCE]` = verified by static read with `file:line` · `[PROPOSAL]` = recommendation/plan only, not a decided fact · `[OPEN]` = unresolved, needs coordinator/user ruling.

---

## Approved Decisions (OD-17 – OD-20)

Authoritative rulings incorporated into this document. **Do not reopen, reinterpret, or silently change.** All original findings and evidence above/below are preserved unchanged; where a decision supersedes an earlier `[OPEN]`/`[PROPOSAL]` status, the original text remains as recorded evidence and the status is annotated "superseded/approved by OD-x".

| OD | Decision (as approved) | Status in this document |
|---|---|---|
| **OD-17 — Frontend Testing** | Approved FE test strategy: **Vitest** for unit/component tests; **Playwright** for browser E2E tests. Coverage must include: **Preview → HR confirmation → Apply**; **expired/invalid preview**; **success and failure**; relevant **EN/AR and RTL/LTR** behavior. This supersedes the prior §7 honest gap ("no FE test framework exists") — the *strategy* is now approved while the gap itself remains factual evidence of the current repo state. **Introducing/installing Vitest or Playwright is implementation work NOT authorized by this documentation task.** | **APPROVED (OD-17)** — reflected in §7 (tooling gap preserved + strategy recorded; FE-12 added for expired/invalid preview) |
| **OD-18 — Cache Invalidation** | After a **successful policy save**: invalidate the relevant balance caches **for the affected leave type** — do this **even if Apply has not happened**. **Do not** modify persisted employee balances. **Do not** trigger recalculation. | **APPROVED (OD-18)** — reflected in §3.6 step 2, §3.2, AC-8, FE-Q5 |
| **OD-19 — H-3/R4 Closure** | Frontend H-3/R4 may be marked resolved only after **(1) static closure review AND (2) runtime smoke check confirming actual behavior**. Static inspection alone is insufficient. Runtime verification must never be claimed without actual evidence. Static and runtime evidence are recorded **separately** (§1). | **APPROVED (OD-19)** — rule approved; **runtime smoke check NOT performed** (app execution forbidden in this task) ⇒ **H-3/R4 remains OPEN / runtime-unverified** |
| **OD-20 — Agent 3 Handoff** | This document is accepted as the official Window 2 hand-off artifact for **H-1, R5, V-6, AC-12**, conditional on first verifying the document exists and covers all four items; incomplete coverage must be reported as a precise gap; no fabrication. Verification method: read the W2 reference lines (allowed, read-only) and confirm coverage. | **APPROVED (OD-20) — VERIFIED**: per-item verdicts recorded in §8.1 (H-1 EXISTS/COVERED, R5 EXISTS/COVERED, V-6 EXISTS/COVERED with R4-runtime caveat, AC-12 EXISTS/COVERED) |

**Scope note:** OD-13 (not owned by this agent, cited only where the task directs) approved the full Preview/Apply workflow as the *target scope*; **no implementation of OD-13/OD-17 scope is authorized by this documentation task.**

---

## 1. Current HR Leave Policy approval/edit workflow (frontend)

**Feature location:** there is no `src/features/leave-policy`; the whole feature lives under `src/features/leave` `[EVIDENCE]`.

| Concern | Location | Evidence |
|---|---|---|
| List page | `src/features/leave/pages/LeavePoliciesPage.tsx` | gates `canCreate/canUpdate/canDelete/canView` `:42-54`; delete via `ConfirmDialog` `:467-477` with `deleteMutation.isPending` `:474` |
| Create page | `src/features/leave/pages/CreateLeavePolicyPage.tsx` | permission gate `:77-80`, `AccessDenied` `:122-136`; submit `onSubmit` `:154-168`; pending disable `:371-373` |
| Update page | `src/features/leave/pages/UpdateLeavePolicyPage.tsx` | permission gate `:88-91`, `AccessDenied` `:145-159`; payload builder `buildUpdatePayload` `:44-74`; submit `:218-240`; pending disable + spinner `:447-458` |
| Detail page | `src/features/leave/pages/LeavePolicyDetailPage.tsx` | `canView/canUpdate` `:23-27`; Edit button → `/leave-policies/:id/edit` `:128-131` |
| Routes | `src/app/router/AppRouter.tsx` | `/leave-policies` `:467-475`, `/new` `:476-484`, `/:id` `:485-493`, `/:id/edit` `:494-502` — all wrapped in `<RequirePermission>` |
| API layer | `src/features/leave/api/leavePolicyApi.ts` | pure CRUD: GET `:71-78`, GET-by-id `:80-87`, POST `:89-97`, PUT `:99-108`, DELETE `:110-117` against `/leave-policies` |
| Mutations | `src/features/leave/hooks/useLeavePolicies.ts` | create `:32-43`, update `:45-64`, delete `:66-79`; update invalidates `leaveKeys.policies.all()` + `leaveKeys.policies.detail(id)` `:55-62` |
| Query keys | `src/features/leave/query-keys.ts` | `policies.all()/detail(id)` `:66-69`; balance keys `employeeBalances` `:24-27`, `employeeBalance` `:28-29`, `balanceSummary` `:13-17`, `myBalance` `:31-32`, `balanceReports` `:18-23` |
| Validation | `src/features/leave/schemas/leavePolicySchemas.ts` | per-type requiredness incl. Special `maximumDaysPerRequest` `:84-89`; 2-decimal rule `:22-26` |

**Workflow reality today:** HR edits a policy → zod-validated form → `PUT /leave-policies/{id}` → snackbar → navigate to list → react-query invalidation of *policy* caches only. **There is no approval step, no choice prompt, no impact preview, and no balance-cache invalidation anywhere in the leave-policy flow** `[EVIDENCE: useLeavePolicies.ts:55-62 invalidates only policies.*; no call to leaveKeys.employeeBalances/balanceSummary/myBalance from any policy hook — grep of hooks confirms balance invalidation exists only inside balance hooks e.g. useLeaveBalances.ts:34-38]`.

**Contract-drift status (static re-verification for R4/H-3, 2026-11-11):**
- `maximumDaysPerRequest` **is now present** in FE src: `leavePolicy.types.ts:10,35,47`, `leavePolicyApi.ts:19,34`, `leavePolicySchemas.ts:17,84`, `UpdateLeavePolicyPage.tsx:137,371-386` `[EVIDENCE]` — this contradicts the older W2 snapshot `LeavePolicy-W2-Window1-Dependency-Checklist.md:23` ("0 matches in frontend src"), i.e. the W1 FE track landed after that report; **runtime unverified** `[OPEN R4]`.
- FE create/update payloads **no longer send `requiresBalance`** (`buildCreatePayload` `CreateLeavePolicyPage.tsx:40-68`, `buildUpdatePayload` `UpdateLeavePolicyPage.tsx:44-74` contain no such key; grep of `src/features/leave` shows `requiresBalance` only as a *response/display* field `leavePolicy.types.ts:13`, `LeavePolicyDetailPage.tsx:206-214`, `LeavePoliciesPage.tsx:322,392-396`) `[EVIDENCE]` — H-3's "requiresBalance still sent" claim is stale for the current tree.
- FE naming is `maximumDaysPerYear` (not `maxDaysPerYear`) `leavePolicy.types.ts:9` `[EVIDENCE]`.
- BE response DTO now includes `LeaveTypeName` and `IsActive`: `Micro ERP\Application\Features\Leaves\EmployeeLeaveBalances\DTOs\LeavePolicyDto.cs:13,34` `[EVIDENCE]` — the old LP3-01 wire mismatch (`TODO.md:642`) is statically resolved in current source; **runtime unverified** `[OPEN R4]`.

**H-3/R4 evidence — recorded SEPARATELY per OD-19:**
- **STATIC closure-review evidence (performed):** the four bullets above, dated 2026-11-11, static re-verification against current source: (a) `maximumDaysPerRequest` present in FE src; (b) `requiresBalance` no longer sent in create/update payloads; (c) FE naming is `maximumDaysPerYear`; (d) BE DTO includes `LeaveTypeName`/`IsActive`. **Static review alone is explicitly insufficient for closure (OD-19).**
- **RUNTIME smoke-check evidence: NONE — NOT PERFORMED.** Obtaining it would require starting/running the application, which is forbidden in this task; no runtime evidence exists and none is claimed. Per OD-19, **H-3/R4 status: OPEN / runtime-unverified** — the closure *rule* is APPROVED (OD-19), the *closure itself* is not; the `[OPEN R4]` tags above remain OPEN under that rule.

---

## 2. How recalculation *should* be triggered — current API contract vs §2.11 need (the GAP)

**Current backend contract (read-only evidence):**
- `LeavePolicyController` is **CRUD-only**: GET `:25-38`, GET-by-id `:42-57`, POST `:61-76`, PUT `:80-97`, DELETE `:101-116` (`Micro ERP\Micro ERP\Controllers\EmployeeLeave\LeavePolicyController.cs`) `[EVIDENCE]`. No preview, no impact, no choice, no recalculation endpoint. Repo-wide grep for `recalculat|preview` in `*.cs` returns **attendance-only** hits (`AttendanceRecalculateService.cs`, `AttendanceTestController.cs`) — zero leave-policy hits `[EVIDENCE]`.
- `LeavePolicyService.UpdateAsync` (`LeavePolicyService.cs:178-277`) validates, mutates **only the policy row** (DPM/MDY/negative pair/MDPR/`IsActive`), and calls `SaveChangesAsync` `:272`. **Zero reads/writes of `EmployeeLeaveBalances`** `[EVIDENCE]` (consistent with `LeavePolicy-W2-Agent2-Leave-Balance-Report.md:110`).
- `UpdateLeavePolicyDto` (`UpdateLeavePolicyDto.cs:3-21`) has no field to carry an HR choice or recalculation flag `[EVIDENCE]`.
- Permission model exists per action: `[Authorize(Policy = HRPermissions.LeavePolicy.*)]` on each endpoint (`LeavePolicyController.cs:26,43,62,81,102`) `[EVIDENCE]`.

**What §2.11/Q-B7 requires (cited, not reopened):**
1. Explicit HR choice when modifying a policy that has annual balances (`TODO.md:970` §2.11 item 1).
2. Decline → balances unchanged, new policy applies to future creation (`:970` item 2).
3. Accept → recalculation, used days preserved, clamp ≥ 0, frozen formula (`:970` item 3; Q-B7 Option C `:1045`).
4. Impact on affected employees must be **SHOWN**; **no automatic recalculation** without explicit approval (`:1045`; `LeavePolicy-Window2-Product-Decisions.md:64`).
5. W1 implements the interaction **only if supportable without implementing the balance service**; otherwise **document the integration contract only — no simulated success** (`TODO.md:970`, default `:1016`).

**The GAP, precisely:**

| Needed by §2.11 | Exists today? | Evidence |
|---|---|---|
| Impact-preview read (who is affected, old vs new balance) | **No** | controller `:25-116` has no preview route; no service method `[EVIDENCE]` |
| Choice capture (accept/decline) on/after policy update | **No** | `UpdateLeavePolicyDto.cs:3-21` has no choice field `[EVIDENCE]` |
| Accept → apply `max(New − Used, 0)` | **No** | `LeavePolicyService.cs:178-277` touches no balances `[EVIDENCE]` |
| Decline → explicit no-op guarantee | **No mechanism needed today** (PUT already doesn't touch balances) | `LeavePolicyService.cs:196-272` `[EVIDENCE]` — but this is *silent divergence*, not a governed choice |
| Permission for the choice/apply action | Undefined (only View/Create/Update/Delete exist) | `HRPermissions.cs:89-95` `[EVIDENCE]` |

**Conclusion / recommended option:** No supported contract exists. Per `TODO.md:1016` (default when unsupported) and H-1/`R5`, Window 1 must ship the **documented-contract-only option** — **no choice UI wired to a non-existent endpoint, no simulated success** `[EVIDENCE of the decision]`. The choice UI below is a `[PROPOSAL]` gated on the contract in §3 landing.

**[PROPOSAL — contract sketch, NOT a decided endpoint set; coordinate with R3, R5, O-5 (`LeavePolicy-W2-Unresolved-Questions.md:16,17,47`))]:**
- `GET /api/leave-policies/{id}/recalculation-preview` → `{ affectedBalances: [{ employeeId, employeeName, year, currentBalance, usedDays, newEntitlementAsOfRecalculationDate, newBalance }], hasReductions: boolean }` — server computes the frozen formula; FE never computes entitlements.
- `PUT /api/leave-policies/{id}/recalculation` (or an extension of the existing PUT with `{ applyToExistingBalances: boolean }`) → `{ applied: boolean, affectedCount: number }`; **decline** = plain existing PUT (balances untouched).
- Both gated by a permission decision (see FE-Q3). All shapes `[PROPOSAL]` until ruled.

---

## 3. Required frontend changes (PLAN ONLY — everything below is [PROPOSAL] unless tagged otherwise)

**Gate (original text preserved):** none of 3.1–3.5 may be built until FE-Q1 (contract-only vs interaction) and FE-Q2 (endpoint shape) are ruled. `TODO.md:1016`: default = document contract only.
**[SUPERSEDED/approved by OD-13 via FE-Q1]:** FE-Q1 is now **APPROVED (OD-13)** — the full Preview/HR-confirmation/Apply build is the approved **target scope**; FE-Q2 (endpoint shape) remains `[OPEN]`; and **implementation is NOT authorized by this documentation task** — until a separate implementation authorization exists, the `TODO.md:1016` contract-only default still governs actual behavior, and nothing below may be built.

**3.1 Choice UI placement** `[PROPOSAL]`
- New component `src/features/leave/components/RecalculationChoiceDialog.tsx` (modeled on `ConfirmDialog.tsx:15-25` props pattern — `open/title/message/loading/onConfirm/onCancel`, actions `:81-101`), extended with an **impact table** ("SHOWN" per Q-B7) and three actions: *Apply to existing balances* (confirm), *Keep balances unchanged* (decline), *Cancel edit*.
- Opened from `UpdateLeavePolicyPage.tsx` `onSubmit` `onSuccess` branch `:225-228` **only when** the preview response says `hasReductions === true` (eligibility detection = server-driven `[PROPOSAL]`; client-side entitlement math is forbidden `[PROPOSAL]`).

**3.2 API calls** `[PROPOSAL]`
- Add `getLeavePolicyRecalculationPreview(id)` and `applyLeavePolicyRecalculation(id, { applyToExistingBalances })` to `leavePolicyApi.ts` (alongside existing CRUD `:71-117`), reusing `apiClient` (`services/api/apiClient.ts:5-17`) and the wire→domain adapter style (`leavePolicyApi.ts:26-40`).
- New hooks in `useLeavePolicies.ts`: preview = `useQuery` keyed `leaveKeys.policies.recalculationPreview(id)` (extend `query-keys.ts:66-69` `[PROPOSAL]`); apply = `useMutation` whose `onSuccess` invalidates `policies.all()`, `policies.detail(id)` **plus** `leaveKeys.employeeBalances`-family keys: `employeeBalances`, `employeeBalance`, `balanceSummary`, `myBalance`, `balanceReports`, `summary` (`query-keys.ts:8-32`) — following the existing balance invalidation precedent `useLeaveBalances.ts:34-38,59-63` `[PROPOSAL]`. Without this, balance pages show stale values after an accepted recalculation `[PROPOSAL]`.
- **[SUPERSEDED/approved by OD-18]:** balance-cache invalidation is additionally required **on any successful policy save for the affected leave type, even if Apply never happens** (see §3.6 step 2); invalidation only — no persisted employee-balance modification, no recalculation trigger.

**3.3 User feedback flow** `[PROPOSAL]`
- Loading: dialog `loading` prop bound to `applyMutation.isPending` (pattern: `ConfirmDialog.tsx:93-96` spinner; `UpdateLeavePolicyPage.tsx:450-455`).
- Success (accept): `showSuccess(t("leavePolicy.recalculationApplied"))` then invalidate; success (decline): `showSuccess(t("leavePolicy.recalculationDeclined"))` — reuse `useSnackbar().showSuccess/showError` (`SnackbarContext.tsx:5-12`).
- Failure: `getApiErrorMessage(err, t("leavePolicy.recalculationError"))` (`apiError.ts:30-57`) + `showError` — exact pattern `UpdateLeavePolicyPage.tsx:233-237`.
- **Never** show success if the call was not made (`TODO.md:1016` no-simulated-success rule) `[EVIDENCE]`.

**3.4 i18n keys** `[PROPOSAL]` — add under existing `leavePolicy.*` blocks (EN `src/app/i18n/translations.ts:3647-3705`, AR `:7568`+):
`recalculationPromptTitle`, `recalculationPromptMessage`, `recalculationImpactSection`, `recalculationColumnEmployee`, `recalculationColumnCurrentBalance`, `recalculationColumnNewEntitlement`, `recalculationColumnNewBalance`, `recalculationColumnUsedDays`, `recalculationAccept`, `recalculationDecline`, `recalculationApplied`, `recalculationDeclined`, `recalculationError`, `recalculationPreviewError`. Both locales must ship together (EN+AR parity) `[PROPOSAL]`.

**3.5 What must NOT change** `[EVIDENCE of scope]`
- No change to `EmployeeSpecialLeaveService` (forbidden by mission; deferred `TODO.md:998`).
- No move of work into `LeaveBalanceService`/`LeaveBalanceGenerator` (Window 3/W2 scope `TODO.md:970`).
- No change to the formula, `UsedDays`, or business rules (Agent 1 ownership).

**3.6 Approved target workflow — Leave Policy page after a successful save (OD-13 FE side, documented here)** `[scope APPROVED by OD-13; concrete shapes remain [PROPOSAL]; implementation NOT authorized by this task]`

Sequence starting from the Leave Policy page (`UpdateLeavePolicyPage.tsx`) after HR presses Save:

1. **Save = policy only.** `PUT /leave-policies/{id}` succeeds → success snackbar → navigate to list → *policy* caches invalidated (`useLeavePolicies.ts:55-62`). **Save does NOT automatically recalculate balances** (OD-18; AC-5; `LeavePolicyService.cs:178-277` writes no balance rows) `[EVIDENCE]`.
2. **Cache invalidation on successful save (OD-18).** Invalidate the relevant balance caches **for the affected leave type** — even though Apply has not happened — so balance pages cannot show entitlements inconsistent with the just-saved policy. This **does not modify persisted employee balances** and **does not trigger any recalculation** (react-query refetch only; keys `query-keys.ts:8-32`; precedent `useLeaveBalances.ts:34-38`) `[EVIDENCE: keys] · [PROPOSAL: wiring]`.
3. **Preview.** When the server indicates the change affects existing balances, fetch the impact preview (`GET /leave-policies/{id}/recalculation-preview` — shape `[PROPOSAL]`, §2): affected employees with current balance, used days, new entitlement as of recalculation date, and new balance — computed **server-side** with the frozen formula (client-side entitlement math forbidden).
4. **Explicit confirmation.** The impact is SHOWN and HR must explicitly choose: **Apply to existing balances**, **Keep balances unchanged** (decline), or cancel. No implicit/auto-apply; a plain save with no confirmation = decline-by-default, balances untouched (Q-B7 "NO automatic recalculation", `TODO.md:1045`) `[EVIDENCE of rule]`.
5. **Apply.** Only on explicit confirmation is the apply call made (`PUT /leave-policies/{id}/recalculation` or `applyToExistingBalances` — shape `[PROPOSAL]`, §2). On success: invalidate policy + balance caches for the affected leave type (OD-18) and show success feedback.
6. **Expired / invalid preview handling.** If the preview is stale/expired or rejected by the server, the frontend must **not** apply: surface the error via `getApiErrorMessage` + `showError` (`apiError.ts:30-57`; pattern `UpdateLeavePolicyPage.tsx:233-237`), require a fresh preview before any Apply attempt, and never fall back to a silent apply or show success without a real successful call (`TODO.md:1016`) `[PROPOSAL: exact status codes] · [EVIDENCE: feedback patterns]`.
7. **Result feedback.** Apply success → `showSuccess` + cache invalidation; apply failure → `showError` with server message, dialog stays usable, no success toast (patterns §4; scenarios FE-5, FE-7, FE-12).

**Status:** the above is the **approved target workflow** (full Preview/Apply scope, OD-13); request/response shapes remain `[PROPOSAL]` until implementation authorization; **nothing here is implemented** — no §2.11 endpoints exist (§2 GAP) and no build is authorized by this task.

---

## 4. Loading / success / failure / retry behavior — reusable existing patterns

| Pattern | Where | Evidence |
|---|---|---|
| Pending state on submit | `isSubmitting \|\| updateMutation.isPending` disables button + 16px spinner | `UpdateLeavePolicyPage.tsx:447-458`; same in `CreateLeavePolicyPage.tsx:371-373` |
| Success branch (result.success false handled separately) | `showSuccess(t(...Success))` + `navigate`; else `showError(result.message \|\| t(...Error))` | `UpdateLeavePolicyPage.tsx:225-232`; `CreateLeavePolicyPage.tsx:156-163` |
| Transport/validation failure | `onError` → `getApiErrorMessage(mutationError, t(...Error))` | `UpdateLeavePolicyPage.tsx:233-237` |
| Error message extraction (message → detail → first validation error → fallback) | `src/services/api/apiError.ts:30-57` | `[EVIDENCE]` |
| Snackbar API | `showSuccess/showError/showSnackbar(severity)` | `src/app/providers/SnackbarContext.tsx:5-12` |
| Query invalidation keys | `leaveKeys.policies.all()/detail(id)` after create/update/delete | `useLeavePolicies.ts:37-41,55-62,70-77`; keys `query-keys.ts:66-69` |
| Balance-cache invalidation precedent (needed after accept) | invalidates `employeeBalances` + `balanceSummary` | `useLeaveBalances.ts:34-38,59-63,82-86` |
| Global retry config | react-query `queries.retry: 1`, `refetchOnWindowFocus: false`; mutations default to no retry | `src/app/providers/AppProviders.tsx:20-27` `[EVIDENCE]` |
| 404-vs-load error branching on detail | `isLeavePolicyNotFound` → dedicated `PageError` | `leavePolicyApi.ts:60-69`; `UpdateLeavePolicyPage.tsx:96,179-193` |
| Confirmation dialogs | `ConfirmDialog` with `loading={mutation.isPending}` | `LeavePoliciesPage.tsx:467-477`; `LeaveDetailPage.tsx:483-491` |

**Caveat `[EVIDENCE]`:** LP3-04 (`TODO.md:647`) documented queries firing before permission gates; current routes are wrapped in `<RequirePermission>` (`AppRouter.tsx:469-473,477-483,486-492,495-501`) and pages still re-check in-component (`UpdateLeavePolicyPage.tsx:88-91`) — but `useLeavePolicy(policyId)` at `:85` runs before the `canUpdate` early-return `:145`, so a direct URL hit by a non-privileged user still issues one request (server 403s it). Any new preview query should add an `enabled: canUpdate` gate `[PROPOSAL]`, mirroring the `enabled` pattern noted at `TODO.md:647`.

---

## 5. Permissions and user feedback (existing authorization evidence only)

**Permission constants (both sides agree on strings):**
- FE: `permissions.leavePolicy.{view,create,update,delete}` = `HR.LeavePolicy.View/Create/Update/Delete` — `src/app/authorization/permissions.ts:188-193` `[EVIDENCE]`.
- BE: `HRPermissions.LeavePolicy.{View,Create,Update,Delete}` — `Application\Authorization\Permissions\HRPermissions.cs:89-95` `[EVIDENCE]`.

**Enforcement points:**
- Route level: `<RequirePermission permission="HR.LeavePolicy.*">` on all four routes — `AppRouter.tsx:467-502`; component `RequirePermission.tsx:12-29` renders `AccessDenied` when `useHasAllPermissions` fails.
- Page level (defense in depth): `hasPermission(currentUser?.permissions, permissions.leavePolicy.update)` — `UpdateLeavePolicyPage.tsx:88-91` → `AccessDenied` `:145-159`; create `CreateLeavePolicyPage.tsx:77-80,122-136`; list buttons `LeavePoliciesPage.tsx:42-54,194,411,431`; detail edit `LeavePolicyDetailPage.tsx:27,128-131`.
- Check semantics: exact string membership, empty ⇒ false — `authorization.ts:6-15` `[EVIDENCE]`.
- User context: `currentUser.permissions: string[]` — `auth.types.ts:17` `[EVIDENCE]`.
- Server level: `[Authorize(Policy = HRPermissions.LeavePolicy.*)]` per action — `LeavePolicyController.cs:26,43,62,81,102` `[EVIDENCE]`.

**Role-assignment data: NOT statically verifiable** `[OPEN]`. Repo-wide grep for `HR.LeavePolicy` in backend `*.cs` returns **only** `HRPermissions.cs:91-94` (constant definitions; controller references the constants so the literal appears once). `MicroERP.Persistence\Authorization\PermissionSeeder.cs` contains **0 matches for `HR.`** and only seeds a SuperAdmin role (`:13,70-73`). Therefore: which application role (HR? SuperAdmin only?) actually holds `HR.LeavePolicy.Update` cannot be confirmed from source — it requires DB/seed inspection (out of this agent's permitted scope). This matches the coordinator's own evidence gap (`LeavePolicy-W2-Final-Coordinator-Report.md:66` "role→permission data for 'HR only'").

**User-feedback implication for any future choice dialog:** the dialog must be reachable only for users passing both the route gate and `hasPermission(..., permissions.leavePolicy.update)`; a 403 from a future recalculation endpoint must surface via `getApiErrorMessage` + `showError` (`UpdateLeavePolicyPage.tsx:233-237` pattern), never as a silent no-op `[PROPOSAL]`.

---

## 6. Backend integration test scenarios (scenario IDs only — no code written)

**Existing infrastructure `[EVIDENCE]`:**
- `Tests\MicroERP.LeavePolicyTests\LeavePolicyServiceTests.cs` — xUnit, per-test `UseInMemoryDatabase(Guid)` fixture (`:19-23`), explicit removal of HasData-seeded rows (`:30-34`), service constructed with both validators (`:25-28`), `IDisposable` teardown (`:37-40`).
- Test count: **23 `[Fact]` + 1 `[Theory]` with 9 `[InlineData]` rows = 32 test cases** (theory at `:141-150`, `Create_EveryLeaveType_DerivesRequiresBalance`).
- **Not registered in `Micro ERP.sln`**: solution lists only `MicroERP.SelfServiceTests` among test projects — `LeavePolicyTests` appears nowhere in the `.sln` `[EVIDENCE]` (execution requires `dotnet test <csproj>` directly; not run here).

**Proposed recalculation *contract* test scenario IDs** `[PROPOSAL — write-up only; execution out of scope; shape contingent on FE-Q2/R5]`:
- **RC-1** Decline path: policy PUT with `applyToExistingBalances=false` → policy row updated; every `EmployeeLeaveBalance` row byte-identical (incl. `UsedDays`, `TotalDays`).
- **RC-2** Accept path: `apply=true` with reduction → for each affected row `TotalDays == max(New − Used, 0)` and `UsedDays` unchanged (formula `TODO.md:1045`).
- **RC-3** Clamp: `Used > New` → `TotalDays == 0`, never negative.
- **RC-4** Accept with entitlement *increase* → balances rise; `UsedDays` preserved.
- **RC-5** Boundary: `New == Used` → 0; `Used == 0` → `New`; `New == 0` → 0.
- **RC-6** Preview ↔ apply consistency: preview rows equal the post-apply result set (same `recalculationDate`).
- **RC-7** No explicit approval ⇒ no recalculation: bare `PUT /leave-policies/{id}` mutates zero balance rows (regression guard for Q-B7 "NO automatic recalculation", `TODO.md:1045`).
- **RC-8** Authorization: preview/apply endpoints return 403 without the chosen permission; 401 unauthenticated (`LeavePolicyController.cs:11,26` pattern).
- **RC-9** Non-balance/`requiresBalance=false` types (Unpaid/Maternity/Paternity/classified Special): preview reports zero affected rows; apply is a no-op success.
- **RC-10** Concurrency: apply vs in-flight leave approve/cancel — **blocked** on Q-3 (`LeavePolicy-W2-Unresolved-Questions.md:20`); scenario recorded, not designable yet `[OPEN]`.
- **RC-11** Response contract: camelCase fields match the FE wire adapter exactly (guards against a new LP3-01-style drift, `TODO.md:642`).
- **RC-12** Idempotency: applying twice without a new policy change yields the same balances (second call detects no pending choice / no-op).

---

## 7. Frontend test scenarios + approved testing strategy (OD-17)

**Tooling gap `[EVIDENCE]` (preserved — factual repo state, unchanged by this document):**
- `package.json` scripts = `dev/build/lint/preview/ds:*` only — **no `test` script** (`package.json:6-14`).
- devDependencies contain **no** vitest/jest/playwright/cypress/testing-library (`package.json:34-46`).
- Filesystem scan: **0** `*.test.*` / `*.spec.*` files under `src` (and 0 in the repo excluding `node_modules`).
- ⇒ The frontend repo has **no test framework at all**.
- **[SUPERSEDED/approved by OD-17 — FE-Q6 resolved]:** the approved FE testing strategy is **Vitest** for unit/component tests and **Playwright** for browser E2E tests. Required coverage (OD-17): Preview → HR confirmation → Apply; expired/invalid preview; success and failure; relevant EN/AR and RTL/LTR behavior. The gap above remains valid evidence of current repo state; **introducing/installing Vitest or Playwright is implementation work NOT authorized by this documentation task** (no package added, no script created). Until such authorization exists, the scenarios below remain runnable only as manual checks.

**OD-17 coverage mapping** `[PROPOSAL — scenario IDs]`:
- Preview → HR confirmation → Apply: **FE-2**, **FE-4** (and FE-3 decline path).
- Expired/invalid preview: **FE-12** (added below, required by OD-17).
- Success and failure: **FE-4** (success), **FE-7** (failure), **FE-1** (no fake success).
- EN/AR + RTL/LTR behavior: **FE-9** (locale switch + RTL per `docs/design-system/rtl.md`).

**Manual/E2E scenario IDs** `[PROPOSAL]`:
- **FE-1 (no-fake-success):** while no §2.11 endpoint exists, saving an Annual policy shows only the existing `leavePolicy.updateSuccess` snackbar; **no** recalculation prompt, **no** recalculation success text anywhere (`TODO.md:1016`).
- **FE-2 (gated prompt):** once the contract ships, the choice dialog appears only for policies the server flags as affecting existing balances — and never on Create.
- **FE-3 (decline):** choose "keep balances unchanged" → `LeaveBalanceListPage`/`MyLeaveBalancePage` values identical before/after; policy list shows the new entitlement.
- **FE-4 (accept + impact SHOWN):** impact table lists affected employees with current balance / new entitlement / new balance / used days **before** approval; after accept, balance pages reflect `max(New − Used, 0)` after refetch.
- **FE-5 (loading):** during preview/apply, dialog confirm button disabled with spinner (`ConfirmDialog.tsx:93-96` pattern); double-submit impossible.
- **FE-6 (permission denied):** user without `HR.LeavePolicy.Update` → route shows `AccessDenied` (`RequirePermission.tsx:20-26`); direct URL `/leave-policies/1/edit` same.
- **FE-7 (server error):** force 400/500 on apply → snackbar shows backend `message` via `getApiErrorMessage` (`apiError.ts:40-42`), dialog stays open, no success toast.
- **FE-8 (retry):** kill network on the preview GET → single automatic retry (`AppProviders.tsx:23 retry:1`) then `PageError`/inline error; no infinite loop.
- **FE-9 (i18n):** all new keys render in EN and AR (switch locale; RTL check per `docs/design-system/rtl.md`), zero raw key strings.
- **FE-10 (stale-cache):** after accepted recalculation, navigate list → detail → balances; no stale balance numbers (validates the §3.2 invalidation proposal).
- **FE-11 (contract regression):** create + edit each leave-type family (Annual/Sick, Emergency, Unpaid, Special {7,8,9}) and confirm the wire payload contains no `requiresBalance` and includes `maximumDaysPerRequest` for Special (static expectation `leavePolicy.types.ts:35,47`).
- **FE-12 (expired/invalid preview — required by OD-17):** attempt Apply against an expired or otherwise invalid preview → no apply executed, no success toast, error surfaced via `getApiErrorMessage` + `showError`, fresh preview required before retrying (§3.6 step 6). `[PROPOSAL-gated on contract]`

---

## 8. End-to-end acceptance criteria (traceable to §2.11 / Q-B7)

| ID | Acceptance criterion | Traceability | Tag |
|---|---|---|---|
| **AC-1** | While no real §2.11 workflow exists in the backend, the frontend offers **no** recalculation choice UI and displays **no** recalculation success message after a policy save (no simulated success). | `TODO.md:970,1016` | `[EVIDENCE-gated]` |
| **AC-2** | Policy Create/Update/Delete behavior is unchanged: `PUT /leave-policies/{id}` → success snackbar → navigate → policy caches invalidated; failure → error snackbar with server message. | `UpdateLeavePolicyPage.tsx:218-240`; `useLeavePolicies.ts:45-64` | `[EVIDENCE]` |
| **AC-3** | When the contract is supported: HR is offered an **explicit choice** on modifying a policy with annual balances; **decline ⇒ balances unchanged** (policy applies to future creation); **accept ⇒ recalculation with `UsedDays` preserved and `NewBalance = max(New − UsedDays, 0)`.** | `TODO.md:970(1)(2)(3)`; formula header of this doc | `[PROPOSAL-gated on FE-Q1/Q2]` — **[SUPERSEDED/approved: FE-Q1 scope APPROVED via OD-13; FE-Q2 still OPEN; implementation not authorized]** |
| **AC-4** | Before approval, the **impact is SHOWN** for exactly the affected employees (current balance, new entitlement as of recalculation date, new balance, used days). | Q-B7 Option C `TODO.md:1045`; `LeavePolicy-Window2-Product-Decisions.md:64` | `[PROPOSAL-gated]` — **[scope APPROVED via OD-13; content contract FE-Q4 still OPEN]** |
| **AC-5** | **No automatic recalculation** ever occurs without explicit HR approval; a plain policy save never mutates any balance row. | `TODO.md:1045` | `[EVIDENCE]` (today: guaranteed by `LeavePolicyService.cs:178-277`; must remain a test RC-7 after the contract ships) |
| **AC-6** | All four policy routes remain gated by `HR.LeavePolicy.*` at route level **and** page level; unauthorized users get `AccessDenied`, never a broken form. | `AppRouter.tsx:467-502`; `UpdateLeavePolicyPage.tsx:88-91,145-159` | `[EVIDENCE]` |
| **AC-7** | Every async interaction exposes pending state, distinct success/failure snackbars, and uses `getApiErrorMessage` fallbacks — consistent with existing patterns. | §4 table | `[EVIDENCE-pattern]` |
| **AC-8** | After an accepted recalculation, balance-related react-query caches (`employeeBalances`, `balanceSummary`, `myBalance`, `balanceReports`, `summary`) are invalidated so balance pages cannot show pre-recalculation values. | `query-keys.ts:8-32`; precedent `useLeaveBalances.ts:34-38` | **[SUPERSEDED/approved by OD-18]** — also required after a **successful plain policy save** for the affected leave type (even without Apply); invalidation only: no persisted-balance modification, no recalculation trigger |
| **AC-9** | All new UI strings exist in **both** EN and AR translation blocks with no raw-key leakage. | `translations.ts:3647-3705` (EN), `:7568+` (AR) | `[PROPOSAL]` |
| **AC-10** | No frontend change modifies `EmployeeSpecialLeaveService`, `LeaveBalanceService`, or `LeaveBalanceGenerator`; the formula and `UsedDays` handling are implemented **only** by the backend balance layer (Agent 2 / W2 scope). | `TODO.md:970,998`; mission restrictions | `[EVIDENCE-scope]` |
| **AC-11** | Recalculation preview/apply endpoints (when built) enforce a documented permission; 403/401 surface as user-readable errors, not silent failures. | `LeavePolicyController.cs:26,43,62,81,102`; `apiError.ts:30-57` | `[PROPOSAL-gated on FE-Q3]` |
| **AC-12** | The documented §2.11 integration contract artifact (this document §2/§3) exists at the frontend repo root for the W2 hand-off, closing the "not found" RFI. | H-1 `:44`, R5 `LeavePolicy-W2-Unresolved-Questions.md:17`, V-6 `:60` | **[VERIFIED — OD-20: EXISTS/COVERED, see §8.1]** — accepted as the official Window 2 hand-off artifact |

### 8.1 OD-20 hand-off verification — H-1 / R5 / V-6 / AC-12 (per-item verdicts)

**Method (allowed, read-only):** re-read the W2 reference lines on 2026-11-11; confirmed this document's coverage of each item against its §2 (the GAP + integration contract) and §3 (frontend contract plan / workflow). No fabrication; no W2 file was modified.

| Item | Reference (as read) | Requirement | Covered by (this doc) | Verdict |
|---|---|---|---|---|
| **H-1** | `LeavePolicy-W2-Window1-Dependency-Checklist.md:44` — §2.11/Q-B7 trigger + integration contract owed; "**no contract found at repo root**" | W1 documents the §2.11 trigger/choice integration contract at the frontend repo root | §2 (GAP table + contract sketch), §3 (FE contract plan), §3.6 (approved workflow) | **EXISTS / COVERED** — this file is at the frontend repo root |
| **R5** | `LeavePolicy-W2-Unresolved-Questions.md:17` — §2.11/Q-B7 **trigger contract from W1**; "no … contract document found at repo root [RFI]" | Same contract artifact; answers contract-only-vs-interaction (contract documented; target build scope per OD-13) | §2, §3, §3.6; FE-Q1 status | **EXISTS / COVERED** |
| **V-6** | `LeavePolicy-W2-Unresolved-Questions.md:60` — "**W1 FE-track completion (R4)** and any W1 §2.11 contract document (R5) — not found at repo root" | (a) §2.11 contract presence; (b) W1 FE-track/R4 status | (a) §2/§3; (b) §1 contract-drift static re-verification + FE-Q7/OD-19 | **EXISTS / COVERED** — (a) contract present; (b) R4 status addressed in §1 with static evidence. *Coverage ≠ closure:* R4 **runtime remains OPEN/unverified (OD-19)** — precise caveat, not a gap in the artifact |
| **AC-12** | This document's §8 AC-12 row | "the documented §2.11 integration contract artifact exists at the frontend repo root for the W2 hand-off" | §2/§3 contract documentation; file present at repo root | **EXISTS / COVERED** |

**OD-20 conclusion:** all four items verified **EXISTS/COVERED**; the W2 "not found at repo root" RFI statements were accurate for their snapshot, and this artifact now exists. Accepted as the official Window 2 hand-off for **H-1, R5, V-6, AC-12**, with the honest V-6(b) runtime caveat above (no runtime evidence claimed).

---

## Ownership statement

- **Agent 3 owns:** frontend workflow plans, permissions/user-feedback analysis, and test/acceptance analysis for the frozen formula — all delivered above as documentation only.
- **Agent 1 owns:** business rules (formula semantics, eligibility, entitlement rules). This agent did not reopen or re-derive them; `NewEntitlementAsOfRecalculationDate` semantics remain **Q-3** `[OPEN]`.
- **Agent 2 owns:** backend architecture/transactions (preview/apply endpoints, transaction boundaries, bulk mutation). Endpoint shapes in §2/§3 are `[PROPOSAL]` inputs for Agent 2/coordinator, not decisions.
- **Explicit non-goals honored:** no modification of `EmployeeSpecialLeaveService`; no work moved into `LeaveBalanceService`/`LeaveBalanceGenerator`; no simulated recalculation; R3/R5/Q-3/O-5 cited but not closed; no source/build/test/lint/git action taken.
- **Closeout (OD-17–OD-20):** this agent documented the four approved decisions, the approved target workflow (§3.6), the Vitest+Playwright strategy (OD-17, not installed), the OD-19 static/runtime evidence split, and the OD-20 hand-off verification (§8.1) — still documentation-only, still exactly one file touched (this one).

## Open decisions for coordinator / user

1. **FE-Q1** — Does Window 1 ship **documented-contract-only** (recommended: default per `TODO.md:1016`, since no endpoint exists) or authorize building the choice UI against a net-new endpoint? *(Depends on R5.)* — **APPROVED (OD-13): full Preview/HR-confirmation/Apply build is the approved target scope; authorization pending — implementation NOT granted by this documentation task; contract-only default remains in force until that authorization exists.**
2. **FE-Q2** — Contract shape for preview + choice/apply: separate preview GET + choice PUT vs one PUT with `applyToExistingBalances`? Response row shape and pagination? *(Coordinates R3, O-5; Agent 2 must own the server side.)* `[OPEN]` — **remains genuinely OPEN (no OD covers endpoint shape).**
3. **FE-Q3** — Permission for recalculation endpoints: reuse `HR.LeavePolicy.Update` or introduce a new `HR.LeavePolicy.Recalculate` (requires backend constant + seeding + FE `permissions.ts` addition)? Role→permission assignment itself is unverifiable statically (§5). `[OPEN]` — **remains genuinely OPEN (no OD covers endpoint permissions).**
4. **FE-Q4** — "Impact SHOWN" content contract: exact columns, affected-row scope (current year vs all years — constrained by Q-3 and the §2.11 no-invention rule), and how rows exceeding a display limit are handled. `[OPEN]` — **remains genuinely OPEN (OD-13 approves the scope, not the content contract).**
5. **FE-Q5** — Interim safety: should a plain policy save (decline-by-default) invalidate balance caches anyway, given today's silent divergence between updated policies and existing balances (`LeavePolicyService.cs:178-277` never touches balances)? — **APPROVED (OD-18): yes — after successful policy save, invalidate relevant balance caches for the affected leave type even if Apply has not happened; no persisted balance modification; no recalculation triggered.**
6. **FE-Q6** — Test tooling: introduce a FE test framework for AC coverage, or accept manual/E2E-only verification (§7) for W1? — **APPROVED (OD-17): Vitest (unit/component) + Playwright (browser E2E), covering Preview → confirmation → Apply, expired/invalid preview, success/failure, EN/AR + RTL/LTR. Introducing/installing them is implementation work NOT authorized by this task.**
7. **FE-Q7** — R4/C-19 closure: static evidence now shows `maximumDaysPerRequest` present, `requiresBalance` not sent, `maximumDaysPerYear` naming, and BE `IsActive`/`LeaveTypeName` in the response DTO (§1) — confirm with a runtime smoke check before marking R4 resolved. — **APPROVED (OD-19): closure requires static review AND runtime smoke check; static evidence recorded (§1), runtime smoke NOT performed (app execution forbidden here) ⇒ H-3/R4 status remains OPEN / runtime-unverified.**
8. **FE-Q8** — Whether this document is accepted as the W1 §2.11 hand-off artifact that H-1/R5 report as missing (AC-12). — **APPROVED (OD-20) and VERIFIED: H-1 EXISTS/COVERED, R5 EXISTS/COVERED, V-6 EXISTS/COVERED (R4-runtime caveat recorded), AC-12 EXISTS/COVERED — see §8.1.**

*End of Agent 3 deliverable — one file created, then updated for OD-17–OD-20 closeout; nothing else modified.*
