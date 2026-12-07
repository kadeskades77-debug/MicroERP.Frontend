# Leave Policies P3 — Implementation Plan (READ-ONLY Planning Report)

- **Mode:** PLANNING ONLY — READ-ONLY. No source, translation, test, configuration, DTO, API, database, or `TODO.md` was modified by this task. This document is the only artifact created.
- **Date:** 2026-11-17
- **Phase:** Leave Policies P3 — Implementation Planning (READ-ONLY)
- **Git state at start:** branch `feature/recruitment-frontend` @ `393ef22`; 523 porcelain entries; 0 staged; 0 stashes (verified; matches recorded baseline).
- **Inputs:** original audit section `scripts/i18n-pending/TODO.md:1496-1626` (findings table `:1516-1539`; LP3 predecessor section `:630-675`); recovered prior P3 READ-ONLY review report (session `ses_e1a6433c6ffezKSioxkStf7x9H`, final message 11-17 21:16); six binding user decisions (see §A); three read-only agent reports (Agent 1 `ses_e1528214bffehrDyKSg4lv5qZ7`, Agent 2 `ses_e1527a7acffecnW2Kbm00Rg4hQ`, Agent 3 `ses_e15272b68ffeMA8skgJ0K51h6q`).
- **Evidence classification:** statements marked **[VERIFIED]** were confirmed against current source during this planning pass; **[PROPOSED]** = planned implementation steps (not executed); **[OPEN]** = unresolved technical question.

---

## A. Scope Confirmation

### A.1 Approved Frontend Track — exactly 10 findings (each planned once, below)

| # | Finding | Severity |
|---|---|---|
| 1 | LP4-09 | Medium |
| 2 | LP4-11 | Low |
| 3 | LP4-13 | Low |
| 4 | LP4-14 | Low |
| 5 | LP4-15 | Low |
| 6 | LP4-16 | Low |
| 7 | LP4-17 | Low |
| 8 | LP4-18 | Low |
| 9 | LP4-19 | Low |
| 10 | LP4-21 | Low |

### A.2 Separate LP4-06 Track

LP4-06 (Medium) is included in the broader P3 scope as a **separate track** with its own ownership, dependencies, tests, and acceptance criteria (§B.11, §C, §D step 9). **[VERIFIED]** original audit evidence recovered (`TODO.md:1521`, LP3-01 predecessor `:630-675`, `:1557` "Residual = LP4-06"). Per its evidence, the track's conclusion is that **no backend code change is required** — see §B.11 and §F.6. This scope decision is **not** interpreted as blanket backend implementation authorization; the plan proposes zero backend edits.

### A.3 Explicit exclusions (not investigated, not planned)

- **LP4-02** — deferred (excluded from P2 by prior decision; remains OPEN/DEFERRED elsewhere).
- **LP4-20** — excluded by Decision 5.
- **LP4-23** — excluded by Decision 5.
- **LP4-24** — P4.
- S-LP4-01…07, and all P4 shared-file items (`apiError.ts`, `rowKeyboardProps`, `ConfirmDialog` busy-close, `VITE_API_BASE_URL`, recalc virtualization) — out of scope.
- No additional findings or opportunistic cleanup were introduced. Unrelated observations encountered during inspection are recorded only where they block an approved task (§F).

### A.4 Six decisions applied without reopening

| Decision | Applied as |
|---|---|
| **D1 — LP4-16 FormError** | `FormError` above Submit on Create + Update; the same mutation error no longer emits the 4-second toast; `getLeavePolicyErrorMessage` (P2) remains the message source; success toasts untouched; list-delete toast and dialog errors out of scope. (§B.6) |
| **D2 — LP4-15 preview message** | Raw `{preview.message}` removed entirely; message composed in FE from structured DTO fields; EN+AR keys identified with parity plan; no raw BE English rendered. (§B.5) |
| **D3 — LP4-21 shared filter options** | Create + Update standardized on the shared `leaveConstants.ts` shape (`Unknown` excluded + `labelKey`); every consumer inspected (full inventory §B.10); **[VERIFIED]** `leaveConstants.ts` itself needs zero edits and no coordinated consumer updates are required. |
| **D4 — LP4-19 permission handling** | Both parts: (1) detail query `enabled` includes `canView`; (2) inert `permission` props removed from only the four Leave Policies routes in `AppRouter.tsx`; `RequirePermission` enforcement preserved; no unrelated route refactoring. Update-page query pattern explicitly left alone (not named by the decision). (§B.9) |
| **D5 — LP4-20 / LP4-23 excluded** | Not investigated, not planned. |
| **D6 — LP4-06 in P3, planned separately** | Separate track (§B.11, §D.9); no blanket backend authorization assumed; backend remains untouched by this plan. |

**Contradiction check:** source inspection revealed **no genuine technical contradiction** with any of the six decisions. Two evidence-based *clarifications* are surfaced for acknowledgment (not reopening): LP4-19's update-page sibling pattern is out of scope per D4's wording; LP4-06 requires no backend change per recovered evidence (§F.6).

---

## B. Finding-by-Finding Task Matrix

> Line numbers are **post-P1/P2 snapshots** verified during this planning pass; they drift if concurrent windows edit files — implementers must re-verify anchors before editing. Files marked **untracked** (`??`) or carrying pre-existing modifications must be preserved; nothing may be staged.

### B.1 LP4-09 — Medium — Status: CONFIRMED OPEN (both parts) — Owner: Agent 1

- **Root cause [VERIFIED]:**
  1. `src/features/leave/api/leavePolicyApi.ts:63-72` — `isLeavePolicyNotFound`: `error.response?.status === 404 → true` **regardless of body** (line 65), plus loose `/not\s+found/i` on **any status** (lines 67-71). Route-constraint 404s (out-of-`Int32` id vs `[HttpGet("{id:int}")]`, `LeavePolicyController.cs:47`) and infra/proxy 404s (empty/HTML bodies) are misreported as "Leave policy not found."
  2. `LeavePolicyDetailPage.tsx:34` and `UpdateLeavePolicyPage.tsx:98` — `invalidId = !Number.isInteger(policyId) || policyId <= 0` has **no Int32 upper bound**; `Number.isInteger(99999999999)` passes → doomed request → framework 404 → misclassified.
- **Proposed steps [PROPOSED]:**
  1. Add exported `isValidPolicyId(value: number)` to `leavePolicyApi.ts` (co-located): `Number.isSafeInteger(value) && value > 0 && value <= 2_147_483_647`.
  2. Tighten `isLeavePolicyNotFound`: **delete the any-status regex branch** (mandatory); **recommended variant B** — additionally require `status === 404 && data is a non-null object && message is a non-empty string`, so empty-body/HTML 404s fall through to the P2 helper → `leavePolicy.loadDetailError` generic + Retry. Real BE 404 (`{message:"Leave policy not found."}`, `LeavePolicyService.cs:75-77` → `LeavePolicyController.cs:59-61`) still returns `true` → `t("leavePolicy.notFound")` path unchanged. *(Variant A = status-404-only literal reading; see OPEN-Q1.)*
  3. Both pages: `invalidId = !isValidPolicyId(policyId)` (Detail `:34`, Update `:98` + import).
  4. Do not touch branch order, `invalidId`/`notFound` strings (LP4-02 exclusion), or chrome.
- **Dependencies:** none — must land first (its helper feeds LP4-11 and LP4-19a). Step 2 same file as LP4-18 → single `leavePolicyApi.ts` pass.
- **Required tests:** §E.1, §E.2 (+ static gates §E.13).
- **Acceptance criteria:** helper exported and correct; no status-agnostic regex remains; real-404 wording path still renders `notFound`; `/leave-policies/99999999999` and `/leave-policies/1.5` render the invalid-id branch with zero network requests (with LP4-11); `invalidId` strings byte-identical; `tsc`/`eslint` exit 0; porcelain 523.
- **Risk:** **Medium** — changes which UI branch renders for the whole 404 family on two pages; over-tightening demotes correct not-found wording (visible regression). Mitigated by explicitly keeping the real-404 payload path true.
- **Shared-file risks:** `UpdateLeavePolicyPage.tsx` also owned by Agent 2 (LP4-16/17/21) and the LP4-06 track — serialize; keep hunks to `:98` + import.

### B.2 LP4-11 — Low — Status: CONFIRMED OPEN — Owner: Agent 1

- **Root cause [VERIFIED]:** `src/features/leave/hooks/useLeavePolicies.ts:27-33` `useLeavePolicy` gate `enabled: id > 0` ≠ page `invalidId` (`!Number.isInteger || <= 0`). Divergence: `1.5` → page shows invalid-id **and** hook fires doomed GET + `retry: 1`; `99999999999` → page passes (integer >0) and hook fires → LP4-09 misreport. In-repo precedent: `useAttendance.ts:11` uses `Number.isInteger(x) && x > 0` (without Int32 bound).
- **Proposed steps [PROPOSED]:** change signature to `useLeavePolicy(id: number, options?: { enabled?: boolean })` (mirrors list hook `:19-24`) with `enabled: isValidPolicyId(id) && (options?.enabled ?? true)` — one expression serves LP4-11 (id validity) and LP4-19a (permission). Default keeps existing callers type-compatible (`UpdateLeavePolicyPage.tsx:88` needs no edit). No changes to `queryKey`, `retry`, `staleTime`, `AppProviders` (LP4-23 excluded).
- **Dependencies:** **blocked by** B.1 step 1; **blocks** B.9 part (a).
- **Required tests:** §E.1; static grep `enabled: id > 0` → 0 hits.
- **Acceptance criteria:** gate = `isValidPolicyId(id) && (options?.enabled ?? true)`; `1.5`/`2147483648` never fetch; default behavior unchanged for valid ids; query keys untouched; gates exit 0.
- **Risk:** **Low.** Shared files: `useLeavePolicies.ts` also hosts LP4-18 — keep hunks separate; not touched by Agent 2.

### B.3 LP4-13 — Low — Status: CONFIRMED OPEN — Owner: Agent 2

- **Root cause [VERIFIED]:** `LeavePoliciesPage.tsx:316-318` filtered empty state renders `<EmptyState title={t("leavePolicy.noPoliciesFiltered")} />` with **no `action`**, while the unfiltered branch (`:299-314`) has a create CTA. All prerequisites exist: `hasActiveFilters` `:119`, `handleResetFilters` `:121-125` (resets both filters + `setPage(0)`), key `leavePolicy.clearFilters` (EN `translations.ts:3691` / AR `:7860`), `EmptyState` `action` prop (`src/components/EmptyState.tsx:15,85`), precedent `AttendancePoliciesPage.tsx:219-248`.
- **Proposed steps [PROPOSED]:** add to the filtered `EmptyState` at `:316-318`:
  `action={<Button variant="outlined" onClick={handleResetFilters}>{t("leavePolicy.clearFilters")}</Button>}` (`Button` already imported). **No new translation keys.**
- **Dependencies:** none; same file as B.7 (LP4-17) — serialize.
- **Required tests:** §E.5; static gates.
- **Acceptance criteria:** filtered-empty renders Clear-Filters button; click resets both filters + page and shows unfiltered state/table; no new keys; gates exit 0.
- **Risk:** **Low.**

### B.4 LP4-14 — Low — Status: CONFIRMED OPEN — Owner: Agent 2

- **Root cause [VERIFIED]:** `RecalculateBalancesDialog.tsx` preview step renders only the 5-count StatBlock grid (`:261-290`) + rows table (`:294-353`); `preview.year` and `preview.generatedOn` appear nowhere. Fields exist: FE `leavePolicy.types.ts:78,82`; BE `RecalculationPreviewDto.cs:17,29`, populated at `LeavePolicyRecalculationService.cs:235,249`.
- **Proposed steps [PROPOSED]:** import `formatDateTime` from `../../../app/i18n` (exported `src/app/i18n/index.ts:4-8`); insert two StatBlocks at the front of the grid (`:270`): `targetYear` → `preview.year`; `generatedOn` → `preview.generatedOn ? formatDateTime(...) : "—"` (guards `Invalid Date`). Grid is `repeat(auto-fit, minmax(120px,1fr))` — 7 cells auto-flow. Add 2 keys (B.5 table) EN+AR.
- **Dependencies:** keys must exist before render code (same pass as B.5 — same file/region).
- **Required tests:** §E.6; parity checks §E.14.
- **Acceptance criteria:** preview shows target year and locale-formatted generated-on; no `Invalid Date`; parity diff 0; gates exit 0.
- **Risk:** **Low.**

### B.5 LP4-15 — Low — Status: CONFIRMED OPEN — Owner: Agent 2 — Decision 2 binding

- **Root cause [VERIFIED]:** `RecalculateBalancesDialog.tsx:225-229` renders raw `{preview.message}` (`:227`) — the only consumer in `src`. BE composes four literal English strings: `LeavePolicyRecalculationService.cs:72` (non-balance), `:83` (inactive), `:241` (no rows), `:242` (review-and-confirm), re-emitted as envelope `Message` `:274-280`. Cases 1 & 2 are the reachable English exposures (cases 3/4 currently masked by localized alerts), but Decision 2 requires eliminating the raw binding entirely.
- **Structured DTO fields relied on [VERIFIED]** (`RecalculationPreviewDto` ⇄ `leavePolicy.types.ts:73-91`): `isRecalculationApplicable`, `affectedRowCount`, `hasChanges`, `year`, `generatedOn`; `message` **eliminated**; `leaveType`/`leaveTypeName` **never rendered** (BE sets them to English enum, `Service.cs:231,233`).
- **Proposed four-way mutually exclusive composition [PROPOSED]:**
  1. `!isRecalculationApplicable` → `leavePolicy.recalculation.notApplicable`
  2. applicable && `affectedRowCount === 0` → `leavePolicy.recalculation.noRowsForYear` (`{year}` interpolated)
  3. applicable && rows && `!hasChanges` → existing localized `noChanges` (`:231-236`)
  4. `hasChanges` → existing localized `previewMessage` header only
- **Exact translation keys (add to BOTH locales, EN+AR, alphabetical by key name):**

  | Key path | English | Arabic |
  |---|---|---|
  | `leavePolicy.recalculation.notApplicable` | Recalculation does not apply to this leave policy. | لا تنطبق إعادة الحساب على سياسة الإجازة هذه. |
  | `leavePolicy.recalculation.noRowsForYear` | No existing balance rows were found for {year}. | لم يتم العثور على صفوف أرصدة موجودة للسنة {year}. |
  | `leavePolicy.recalculation.targetYear` | Target Year | السنة المستهدفة |
  | `leavePolicy.recalculation.generatedOn` | Generated On | تاريخ الإنشاء |

  (Last two shared with B.4.) Arabic strings are proposed drafts — same limitation as P1/P2 (not human-reviewed).
- **Plural/missing-data handling [VERIFIED]:** repo translator is `{param}` interpolation only (`useTranslation.ts:34-42`), **no plural engine** — fixed-form sentences; counts remain label+number StatBlocks; `noRowsForYear` only ever shown for the zero case (English plural-at-zero correct; Arabic zero-negation needs no inflection); `{year}` always passed (`year` non-nullable int); `generatedOn` guarded.
- **Parity plan:** add each key to `en` **and** `ar` in one atomic edit; then leaf-key diff = 0 (baseline 96/96 → expected **100/100**); each key exactly once per locale; `{year}` present in both `noRowsForYear` strings and no other new string; zero duplicate leaves.
- **Dependencies:** keys before render (single pass with B.4); dialog also touched by B.7 — one dialog pass for 14+15+17.
- **Required tests:** §E.7; parity §E.14.
- **Acceptance criteria:** `grep -rn "preview.message" src` → 0; none of the four BE English sentences rendered; all notices from `leavePolicy.recalculation.*` present in both locales; `leaveTypeName`/`leaveType` never rendered; parity 0-diff; gates exit 0.
- **Risk:** **Low** (branch exclusivity required to avoid stacked alerts).

### B.6 LP4-16 — Low — Status: CONFIRMED OPEN — Owner: Agent 2 — Decision 1 binding

- **Root cause [VERIFIED]:** `grep FormError` over `src/features/leave` = 0 hits while `<FormError` has 58 sibling call sites. `CreateLeavePolicyPage.tsx:164-168` and `UpdateLeavePolicyPage.tsx:280-288` show mutation failures only via `showError(...)` (4 s toast, `SnackbarProvider` `autoHideDuration={4000}`); submit rows (`Create:362-382`, `Update:490-510`) have no persistent error surface. Sibling convention: `CreatePayrollPolicyPage.tsx:55,101,133-139,158` (`serverError` state, clear on submit, `onError → setServerError`, `{serverError && <FormError message={serverError}/>}` above the button).
- **Proposed steps [PROPOSED] per file:**
  1. `CreateLeavePolicyPage.tsx`: add `const [serverError, setServerError] = useState("")` (extend `:1` import); clear at `onSubmit` start (`:154`); `onError` → `const message = getLeavePolicyErrorMessage(error, "leavePolicy.createError", t); setServerError(message);` and **delete the `showError(...)` call**; render `{serverError && <FormError message={serverError} />}` immediately above the button `Box` at `:362` (inside `<form>`); add `FormError` to components import `:21`; remove now-unused `showError` from `:74`.
  2. `UpdateLeavePolicyPage.tsx`: same — clear at `:253`, `onError` `:280-288` → `setServerError` (drop `showError`), FormError above button `Box` at `:490`, import `:21`, drop `showError` from `:81`.
  3. Message source stays P2 `getLeavePolicyErrorMessage` (`leavePolicyError.ts:36-76`); **success toasts preserved**; list-delete toast and dialog `setError` out of scope (D1 covers Create+Update only).
- **Dependencies:** same regions as B.7 (onSuccess/onError) and B.10 (import block) in both files — execute as one serialized per-file pass (see §D).
- **Required tests:** §E.8; static: `showError` unreferenced in the two files.
- **Acceptance criteria:** FormError (`role="alert"`) renders above Submit on mutation failure with helper-produced message; **no toast for that same failure**; resubmit clears it; success flow unchanged; gates exit 0.
- **Risk:** **Low** — if clear-on-resubmit is missed, errors become invisible (toast removed); covered by criteria.

### B.7 LP4-17 — Low — Status: CONFIRMED OPEN (BE contract re-verified) — Owner: Agent 2

- **Root cause [VERIFIED — contract re-checked against current backend working tree]:** `LeavePolicyController.cs` returns `result.Success ? Ok(result) : BadRequest(result)` at `:40-43, :78-80, :99-101, :118-120, :143-145, :164-166` and `? Ok : NotFound` at `:59-61`; `ResultT.cs:13-36` sets `Success = true` for both `Succeeded` and `ConfirmationRequired` (preview confirmation still 200); `apiClient.ts:5-7` has no `validateStatus` override → non-2xx rejects → `onError`. **No endpoint can return 2xx + `Success == false`** → every `if (result.success) … else showError(result.message…)` else-branch is dead.
- **Dead branches (current lines):** `CreateLeavePolicyPage.tsx:160-162`; `UpdateLeavePolicyPage.tsx:276-278` (audit's `:228-247` stale); `LeavePoliciesPage.tsx:151-155`; `RecalculateBalancesDialog.tsx:106-110` (preview) and `:143-148` (apply).
- **Proposed steps [PROPOSED]:**
  1. List (`:145-166`): drop `if/else` + unused `result` param → `onSuccess: () => { showSuccess(...); setDeleteDialogOpen(false); setPolicyToDelete(null); }`; keep `onError` (`:157-165`) and its `showError`.
  2. Create (`:156-163`) / Update (`:260-279`): **adopt `result.data` null-guard** (OPEN-Q2 recommendation) — `if (!result.data) { setServerError(t("leavePolicy.errorUnexpected")); return; }` then success path (key exists EN `:3713` / AR `:7882`); this removes the `result.success` branch while retaining malformed/proxy-200 safety (prevents false success toast + navigation). Update's recalc decision then uses narrowed `updated` (`:268-271`), no other change.
  3. Dialog: preview `:103-110` → `if (result.data) { setPreview(result.data); setStep("preview"); } else { setError(t("leavePolicy.recalculation.previewError")); }`; apply `:139-148` similarly with `applyError`. This also removes the last raw `result.message` renders — enabler for B.5. Keep both `onError` handlers and `isStale` handling.
- **Dependencies:** same files/regions as B.6 (Create/Update) and B.3 (List) and B.4/B.5 (dialog) — one serialized pass per file.
- **Required tests:** §E.9; static `grep "result.success\|result.message"` in the four files → only `onError`-adjacent/zero.
- **Acceptance criteria:** no dead success-false else-branch remains anywhere in the four files; BE contract re-verified before deletion; malformed-200 guarded via `result.data`; `onError` paths intact; gates exit 0.
- **Risk:** **Low–Medium** — literal deletion (no data guard) would allow false success toast+navigation on malformed 200; guard adopted (OPEN-Q2).

### B.8 LP4-18 — Low — Status: CONFIRMED OPEN (= LP3-06) — Owner: Agent 1

- **Root cause [VERIFIED]:** `leavePolicyApi.ts:113-120` declares `deleteLeavePolicy(): Promise<ApiResult<null>>` and `apiClient.delete<ApiResult<null>>`, but BE delete returns non-generic `Result` (`LeavePolicyService.cs:299-320`, `Result.cs:3-7` — only `Success`/`Message`, no `data`) → runtime `data` is `undefined`, not `null`. Single consumer chain (`useDeleteLeavePolicy` `:69-82` ignores result; `LeavePoliciesPage.tsx:145-166` reads only `success`/`message`) → **no functional impact; type unsoundness only**.
- **Proposed steps [PROPOSED]:** retype both the signature and the `apiClient.delete<…>` generic to `ApiResult<void>`; **`src/services/api/types.ts` untouched**; confirm no `.data` reader exists (none does). Do not touch the dead else at List `:151-155` (that is B.7).
- **Dependencies:** none logic-wise; **same file as B.1 → single `leavePolicyApi.ts` pass** (09 + 18 together).
- **Required tests:** §E.3; static `grep ApiResult<null>` in `src/features/leave` → 0.
- **Acceptance criteria:** `Promise<ApiResult<void>>` declared; delete UX unchanged (`deleteSuccess` on 200, P2 helper on error); `types.ts` untouched; gates exit 0.
- **Risk:** **Low** (type-only).

### B.9 LP4-19 — Low — Status: CONFIRMED OPEN (two parts) — Owner: Agent 1 — Decision 4 binding

**(a) Feature-level query gating [VERIFIED]:**
- `LeavePolicyDetailPage.tsx:17-37`: `useLeavePolicy(policyId)` at `:21` runs **before** `canView` computation (`:23-26`) and the `if (!canView)` branch (`:37-51`); hook `enabled` (`useLeavePolicies.ts:31`) has no permission component. Contrast list: `LeavePoliciesPage.tsx:53-69` passes `enabled: canView`. `hasPermission` is a pure function (not a hook) → safe to move above the call; `ProtectedRoute` guarantees `currentUser` on first render → no late-permission fetch hazard; disabled query `isLoading` is false → no branch reordering needed.
- **[PROPOSED]:** move `canView`/`canUpdate` computations above `:21`; call `useLeavePolicy(policyId, { enabled: canView })`; keep the in-page `!canView` branch **byte-identical** (defense-in-depth; not part of the decision to remove).

**(b) Route-level inert prop removal [VERIFIED]:**
- Four declarations each carry an unread bare prop beside the real `RequirePermission` wrapper: `/leave-policies` prop `:495` (wrapper `:491`), `/new` `:504` (`:500`), `/:id` `:513` (`:509`), `/:id/edit` `:522` (`:518`). Inertness proven: `useMatches|matchRoutes|PathRouteProps|route.permission` grep → only the augmentation (`:200-204`). Navigation-item permissions (`Sidebar.tsx:298-302`, `CommandPalette.tsx:124-125` reading `navigation.ts:278`) are a **separate structure — untouched**.
- **[PROPOSED]:** delete **only** those four prop lines. Keep: all four wrappers with identical strings (`HR.LeavePolicy.View` ×2, `.Create`, `.Update`), the augmentation (dozens of other routes depend on it), every other route, `navigation.ts`, `RequirePermission.tsx`.
- **Post-check greps:** `permission="HR.LeavePolicy` → **0**; `RequirePermission permission="HR.LeavePolicy` → **4**; `declare module "react-router"` still present.
- **Explicit out-of-scope:** `UpdateLeavePolicyPage.tsx:88` (same ungated pattern before `canUpdate:91`) — Decision 4 names the **detail query only**; do not silently expand (flagged so implementers don't "helpfully" add it).
- **Dependencies:** part (a) requires B.2's hook options parameter; part (b) fully independent.
- **Required tests:** §E.10, §E.11.
- **Acceptance criteria:** view-less user on detail → zero HTTP requests + in-page `AccessDenied`; four routes prop-free and still wrapper-enforced; route denial still renders `RequirePermission`'s `AccessDenied`; augmentation + `navigation.ts` intact; gates exit 0.
- **Risk:** **Low** — residual risk is over-deletion in `AppRouter.tsx` (pre-existing `+847/-52` dirty diff makes eyeball review unreliable → verify by line-level grep, not diff).

### B.10 LP4-21 — Low — Status: CONFIRMED OPEN — Owner: Agent 2 — Decision 3 binding

- **Root cause [VERIFIED]:** local clones `CreateLeavePolicyPage.tsx:33-38` and `UpdateLeavePolicyPage.tsx:38-43` (`{ value, key }`, with a **no-op** `Unknown` filter — `LeaveType.Unknown=0` is not a key of `LEAVE_TYPE_KEYS`) vs shared `leaveConstants.ts:16-18` (`{ value, labelKey }`, same 9 entries, same order — `Unknown` already absent). Only real difference = property name `key` vs `labelKey`.
- **Full consumer inventory [VERIFIED] (grep `LEAVE_TYPE_OPTIONS|leaveConstants` across `src`):**

  | Consumer | Usage | Compatible with shared shape? |
  |---|---|---|
  | `leaveConstants.ts:16-18` | defines shared `{value; labelKey}` | source of truth |
  | `CreateLeavePage.tsx:31,138-142` | `t(opt.labelKey)` | yes — no change |
  | `UpdateLeavePage.tsx:37,156-160` | `t(opt.labelKey)` | yes — no change |
  | `CreateLeavePolicyPage.tsx:23,33-38,206-210` | local clone, `t(option.key)` | **update: delete local, import shared, `.key`→`.labelKey` (`:208`)** |
  | `UpdateLeavePolicyPage.tsx:23,38-43,320-324` | local clone, `t(option.key)` | **update: same (`:322`)** |
  | `LeavePoliciesPage.tsx:32,170-172,232-236` | `LEAVE_TYPE_KEYS` only (filter menu) | unaffected |
  | `LeaveReportsPage`, `LeaveListPage`, `LeaveBalanceReportsPage`, `LeaveBalanceListPage` | `LEAVE_TYPE_KEYS`/`LEAVE_STATUS_KEYS` inline maps | unaffected |
  | `CreateSpecialLeavePage.tsx:33` | local `SPECIAL_LEAVE_TYPE_OPTIONS` | different concept — **out of scope** |
  | outside `src/features/leave` | — | **no cross-feature consumers** |

- **Coordinated updates required: none** — `leaveConstants.ts` needs **zero edits** (shared already excludes `Unknown`, already `labelKey`).
- **Proposed steps [PROPOSED]:** per the two pages above; keep `LeaveType` imports (used by payloads/schemas); verify rendered menu unchanged (9 items, values 1–9, same `leave.type*` labels).
- **Dependencies:** same import block as B.6 (`:21`/`:23`) in both files — after 16/17 within the per-file pass (or as its own earlier step with serialization; see §D note).
- **Required tests:** §E.4; static `grep -c "LEAVE_TYPE_OPTIONS = "` → 1 definition in `src`.
- **Acceptance criteria:** exactly one definition; Create/Update use shared + `labelKey`; other consumers untouched and compiling; rendered menu identical; gates exit 0.
- **Risk:** **Low.**

### B.11 LP4-06 — Medium — Status: CONFIRMED OPEN — Evidence: **RECOVERED** — Separate track (originally Backend-scoped)

- **Original finding [VERIFIED, verbatim `TODO.md:1521`]:** "Leave-type labels always English, even in Arabic UI. BE `LeaveTypeName = LeaveType.ToString()` (`LeavePolicyMappings.cs:19`) is always non-empty, so the localized fallback never runs… Localized keys exist in both locales (`leave.type*`)." LP3-01 residual (`:1557`).
- **Root cause [VERIFIED, both repos]:**
  - `Micro ERP\Application\Common\Mappings\LeavePolicyMappings.cs:19` — `LeaveTypeName = policy.LeaveType.ToString()`; non-nullable `LeavePolicyDto.cs:13`; enum `Domin\Enums\LeaveType.cs:5-23` (`0–9`). `.ToString()` on a defined enum is always a non-empty English name → FE `||` localized fallbacks are dead code.
  - Backend has **zero localization infrastructure**: 0 `.resx` files, 0 `IStringLocalizer`/`AddLocalization` hits → no BE change can produce Arabic labels without building an i18n subsystem.
  - FE display sites (audit's three, line numbers **corrected post-P2**): `LeavePoliciesPage.tsx:369` (audit `:351`) and delete-dialog `:489` (`:471`); `UpdateLeavePolicyPage.tsx:297` (`:261`). **Three additional sites missed by the audit:** `LeavePolicyDetailPage.tsx:146,176`; `CreateLeaveBalancePage.tsx:66`; `UpdateLeaveBalancePage.tsx:79` (English dropdowns in AR UI).
  - Correct in-repo pattern already exists: `LeaveBalanceListPage.tsx:190-193,504,694,785` localizes via `getLeaveTypeLabel(balance.leaveTypeId)` and never reads `leaveTypeName`.
  - Contract already carries the stable machine key: `LeaveTypeId` (int) `LeavePolicyDto.cs:8`; FE↔BE enum values verified identical 0–9; `leave.type*` keys exist EN (`translations.ts:1606-1614`) + AR (`:5785-5793`).
- **Backend evidence status [VERIFIED]:** `LeaveTypeName` exists **only as uncommitted working-tree changes** in the backend repo (`git diff` adds it to `LeavePolicyMappings.cs`/`LeavePolicyDto.cs`; `git log -S` finds no commit); `Tests\MicroERP.LeavePolicyTests\` is **untracked** and pins the English strings (`LeavePolicyServiceTests.cs:541,558` `Assert.Equal("Sick"/"Annual", …)`; `LeavePolicyRecalculationSqlTests.cs:287`). Backend repo has 318 pre-existing dirty entries — **must never be modified/reverted by this workstream**.
- **Proposed technical correction [PROPOSED] — FE-only display fix (primary):**
  1. `LeavePoliciesPage.tsx:369` → `{getLeaveTypeLabel(policy.leaveTypeId)}` (remove misleading dead fallback); `:489` → `itemName={policyToDelete ? getLeaveTypeLabel(policyToDelete.leaveTypeId) : undefined}`.
  2. `UpdateLeavePolicyPage.tsx:297` → `subtitle={getLeaveTypeLabel(policy.leaveTypeId)}` (import `LEAVE_TYPE_KEYS` + local 4-line helper per existing convention).
  3. `LeavePolicyDetailPage.tsx:146,176` → `getLeaveTypeLabel(policy.leaveTypeId)`.
  4. `CreateLeaveBalancePage.tsx:66`, `UpdateLeaveBalancePage.tsx:79` → `label: getLeaveTypeLabel(p.leaveTypeId)`.
  5. Wire layer `leavePolicyApi.ts:34` unchanged (keeps EN fallback if BE ever omits the field); removing `leaveTypeName` from the FE domain type = larger refactor — **deferred**.
  6. **Backend: no change proposed.** Optional BE hygiene (document/deprecate English-canonical `LeaveTypeName`) only under separate future authorization, sequenced *after* the uncommitted LP3-01 backend state is committed/stabilized.
- **Options analysis [VERIFIED]:** (a) FE-only = zero wire change, full Arabic, safest, matches repo convention → **recommended**; (b) BE-only = not viable (no i18n subsystem; breaks untracked tests; still requires FE changes); (c) hybrid/phased = viable later. **Why this matters for Decision 6:** the separate track exists and is fully planned, but its evidence-based conclusion is that the required work sits in the frontend display layer; zero backend files are touched, so no backend authorization is consumed.
- **Dependencies:** display sites overlap other findings' files (`LeavePoliciesPage` ← B.3/B.7; `UpdateLeavePolicyPage` ← B.1/B.6/B.7/B.10; `LeavePolicyDetailPage` ← B.1/B.9) → **must be sequenced after those findings' edits** (§D step 9). No API-contract dependency.
- **Required tests:** §E.12.
- **Acceptance criteria:** zero `leaveTypeName` used as a *display* value in `src` (grep); all 7 sites localized from `leaveTypeId`; EN locale still English; AR locale shows Arabic in list cell, delete dialog, edit subtitle, detail subtitle+row, both balance dropdowns; list leave-type filter (numeric compare, `LeavePoliciesPage.tsx:79-81`) unaffected; P2 error messaging on same pages unaffected; gates exit 0; backend repo byte-untouched by this track.
- **Risk:** **Medium** — widest file spread of any P3 finding (5+ pages, 3 owned by other agents); misleading English field remains on the wire (mitigated by review rule + optional future deprecation).
- **OPEN questions:** (a) product intent for the English `LeaveTypeName` wire field (keep/deprecate — backend/product decision, outside this plan); (b) whether extracting a shared `getLeaveTypeLabel` util belongs to this track or to a future cleanup (plan follows existing per-page convention to avoid opportunistic refactoring).

---

## C. Agent Ownership Matrix

| Agent | Findings owned | Files inspected (read-only) | Expected implementation ownership | Shared-file restrictions | Dependencies on other agents |
|---|---|---|---|---|---|
| **Agent 1** — Frontend Validation, API Types & Permission | LP4-09, LP4-11, LP4-18, LP4-19 | `LeavePolicyDetailPage.tsx`, `UpdateLeavePolicyPage.tsx`, `leavePolicyApi.ts`, `useLeavePolicies.ts`, `AppRouter.tsx` (+augmentation), `LeavePoliciesPage.tsx` (read), `query-keys.ts`, `permissions.ts`, `RequirePermission.tsx`, `ProtectedRoute.tsx`, `authorization.ts`, `navigation.ts`, `AppProviders.tsx`, `types.ts`, `apiError.ts`, `translations.ts` (anchors), `FormError.tsx`/`EmptyState.tsx` (read), BE `LeavePolicyController.cs`, `LeavePolicyService.cs`, `Result.cs` | `leavePolicyApi.ts` (B.1+B.8 one pass), `useLeavePolicies.ts` (B.2+B.9a prerequisite), `LeavePolicyDetailPage.tsx` (B.1+B.9a), `AppRouter.tsx` (B.9b — exactly 4 lines), `UpdateLeavePolicyPage.tsx` (**only** `:98` invalidId + import) | `UpdateLeavePolicyPage.tsx` is the single cross-agent collision (Agent 2 owns most of it; LP4-06 track also edits it) — serialize, keep hunks minimal. Never stage/commit `AppRouter.tsx` (pre-existing `+847/-52` dirty diff). Leave files are untracked dirs — do not `git add`. | Intra-track: B.1 → B.2 → B.9a. No functional dependency on Agent 2/3. |
| **Agent 2** — UI, Dialog, Forms & Shared Constants | LP4-13, LP4-14, LP4-15, LP4-16, LP4-17, LP4-21 | `LeavePoliciesPage.tsx`, `CreateLeavePolicyPage.tsx`, `UpdateLeavePolicyPage.tsx`, `RecalculateBalancesDialog.tsx`, `leaveConstants.ts` + **all consumers**, `leavePolicy.types.ts`, `leavePolicyApi.ts`/`useLeavePolicies.ts` (read), `leavePolicyError.ts`, `FormError.tsx`, `EmptyState.tsx`, `components/index.ts`, `translations.ts` (EN+AR parity extraction), `useTranslation.ts`, `format.ts`, `i18n/index.ts`, `types.ts`, `apiClient.ts`, `package.json`, `eslint.config.js`, sibling precedents (`AttendancePoliciesPage`, `CreatePayrollPolicyPage`, `UpdateOvertimePolicyPage`, `CreateLeavePage`, `UpdateLeavePage`), BE recalc controller/DTOs/service (contract only) | `translations.ts` (+4 keys EN+AR, atomic), `RecalculateBalancesDialog.tsx` (14+15+17 one pass), `CreateLeavePolicyPage.tsx` (16+17+21 one pass), `UpdateLeavePolicyPage.tsx` (16+17+21 one pass), `LeavePoliciesPage.tsx` (17+13). **`leaveConstants.ts`: no edit.** | Serialize every page file with Agent 1's one-liner and the LP4-06 pass. `translations.ts` is concurrently edited by other windows — insert by key name, never line number; re-verify anchors pre-edit. Shared prohibited files (`apiError.ts`, `apiClient.ts`, `SnackbarProvider.tsx`, `PageError.tsx`, `FormError.tsx`, `EmptyState.tsx`) are read-only. | Intra-track: keys → dialog; 16 ⊂ same region as 17; 21 after 16/17 within each file pass. No functional dependency on Agent 1/3. |
| **Agent 3** — LP4-06 Track (originally Backend) | LP4-06 only | FE: `LeavePoliciesPage`, `UpdateLeavePolicyPage`, `LeavePolicyDetailPage`, `CreateLeaveBalancePage`, `UpdateLeaveBalancePage`, `LeaveBalanceListPage`, `leavePolicyApi.ts`, `leavePolicy.types.ts`, `leave.types.ts`, `leaveConstants.ts`, `translations.ts` (EN/AR `leave.type*`), `RecalculateBalancesDialog`. BE (read-only): `LeavePolicyMappings.cs` (+ sibling mappings), `LeavePolicyDto.cs`, `LeaveType.cs`, `LeavePolicyService.cs` (ToDto sites), `LeavePolicyRecalculationService.cs`, `RecalculationPreviewDto.cs`, `LeavePolicyServiceTests.cs`, `LeavePolicyRecalculationSqlTests.cs`, repo-wide localization greps, `git status/log -S/diff` | **Frontend display-layer fix across 5 pages** (7 sites); **zero backend files**; optional BE deprecation record = future/separate | Edits in `LeavePoliciesPage`/`UpdateLeavePolicyPage`/`LeavePolicyDetailPage` collide with Agents 1 & 2 → strictly last (§D step 9). Backend repo: **read-only forever** in this plan (318 dirty entries incl. uncommitted LP3-01 `LeaveTypeName` work + untracked tests — any write risks destroying it). | Sequenced after B.1/B.3/B.6/B.7/B.9/B.10 edits in the shared files. No API-contract dependency. |

**Shared-file conflict summary (orchestrator check — no agent edits the same file concurrently):**

| File | Writers (in sequence) | Coordination |
|---|---|---|
| `leavePolicyApi.ts` | Agent 1 only (B.1+B.8) | single pass |
| `useLeavePolicies.ts` | Agent 1 only (B.2+B.9a) | single pass |
| `LeavePolicyDetailPage.tsx` | Agent 1 (B.1, B.9a) → LP4-06 track | serialized |
| `AppRouter.tsx` | Agent 1 only (B.9b, −4 lines) | grep-verified scope |
| `UpdateLeavePolicyPage.tsx` | Agent 1 (1 line) → Agent 2 (B.6+7+10) → LP4-06 | serialized; three disjoint regions |
| `CreateLeavePolicyPage.tsx` | Agent 2 only (B.6+7+10) | single pass |
| `LeavePoliciesPage.tsx` | Agent 2 (B.3, B.7) → LP4-06 | serialized |
| `RecalculateBalancesDialog.tsx` | Agent 2 only (B.4+5+7) | single pass |
| `translations.ts` | Agent 2 (+4 keys) [+ concurrent windows] | atomic EN+AR, key-name anchors, parity re-check |
| `leaveConstants.ts` | **nobody** | — |
| Backend repo | **nobody** | — |

---

## D. Recommended Implementation Sequence

Baseline from the prior review, adjusted only where source evidence justifies it (adjustments marked ↻):

1. **LP4-09 → LP4-11** (one step as approved; ↻ *internal order*: B.1's `isValidPolicyId` helper must exist before B.2's hook gate). Leaves `leavePolicyApi.ts` + `useLeavePolicies.ts` + Detail `invalidId` done.
2. **LP4-18** — same file as step 1; may be merged into the step-1 `leavePolicyApi.ts` pass for efficiency, but kept as a discrete step for review/verification clarity (no dependency either way).
3. **LP4-21** — Create/Update standardization on shared constants. ↻ *Note:* these two files are also edited at steps 6–7; serialize whole-file edits (optionally batch 16+17+21 into one per-file pass at implementation time while preserving finding-level verification order — either is safe; the finding order below is authoritative for review).
4. **LP4-13** — list filtered-empty Clear-Filters CTA (file overlaps step 7 → serialize).
5. **LP4-14 + LP4-15** — one dialog pass; `translations.ts` +4 keys land first (EN+AR atomic).
6. **LP4-16** — FormError on Create/Update (same files as step 3 → serialized pass).
7. **LP4-17** — dead-branch removal across the four files; ↻ *within* Create/Update, execute jointly with step 6's regions (onSuccess + onError adjacent); dialog/list parts may ride the step-5 dialog pass and step-4 list file respectively — logical finding order for review remains 16 → 17.
8. **LP4-19** — detail `enabled: canView` (requires step 1/2 hook options) + the isolated 4-line `AppRouter.tsx` prop removal (independent; done here to keep its diff reviewable in isolation).
9. **LP4-06 track** (separate) — FE display-layer localization across 5 pages, sequenced **last** because it edits files owned by steps 1/4/6/7/8. **No backend change** (evidence §B.11); backend repo remains untouched.

Rationale for the overall shape: API/contract layer first (helper, predicate, delete typing), then the hook that consumes it, then independent UI findings, then permission wiring (needs the hook), then the cross-cutting display fix last. Each step is independently revertible; every cross-agent file collision is serialized by construction.

**Pre-implementation checkpoint (per step):** re-verify file:line anchors (concurrent-window drift), confirm baseline `523 / 0 / 0 @ 393ef22`, confirm no staged/ignored accidental writes.

---

## E. Test Plan

> **Nothing in this section has been run or passed — this is a plan.** The repository has **no test infrastructure** (`package.json` has no `test` script and no test deps — verified; precedent `TODO.md:1491`). Current verification gates are `npx tsc -b`, `npx eslint <files>`, `npm run lint`, grep assertions, and EN/AR parity checks — to be executed by the implementing window **only after explicit implementation authorization**. Items below are (i) mandatory static gates for this plan and (ii) tests that **should** exist if/when test infra is separately authorized.

1. **Safe-integer and Int32 ID validation (LP4-09/11):** unit tests for `isValidPolicyId` — reject `NaN, 0, -1, 1.5, 2147483648, 1e15, Infinity`; accept `1, 42, 2147483647`. Page/hook tests: `/leave-policies/99999999999` and `/leave-policies/1.5` render the invalid-id branch with **zero** HTTP calls.
2. **HTTP 404 vs other error statuses (LP4-09):** `isLeavePolicyNotFound` — 404 + `{message:"Leave policy not found."}` → **true** (real path); 404 empty body → **false**; 404 HTML body → **false**; 400/500 containing "not found" → **false** (regex removed); network/no-response → false; non-axios → false.
3. **Delete API response typing (LP4-18):** type-level assertion that `deleteLeavePolicy` declares `Promise<ApiResult<void>>`; mocked response `{success:true,message:""}` (no `data` key) satisfies it; list delete flow still fires `deleteSuccess`.
4. **Shared filter options compatibility (LP4-21):** `LEAVE_TYPE_OPTIONS.length === 9`, no `value === LeaveType.Unknown`, every `labelKey` resolves in both locales; Create/Update menus render 9 items values 1–9 identical labels; pre-existing consumers (`CreateLeavePage`, `UpdateLeavePage`) compile unchanged; exactly one definition of `LEAVE_TYPE_OPTIONS` in `src`.
5. **Filtered empty-state reset action (LP4-13):** filtered-empty renders Clear-Filters; click → both Selects reset, `page === 0`, unfiltered empty state/table appears.
6. **Preview year and generated date display (LP4-14):** preview shows `preview.year` and locale-formatted `preview.generatedOn`; empty `generatedOn` renders `—`, never `Invalid Date`.
7. **Localized preview message AR/EN (LP4-15):** composition unit test over the 4 exclusive states → correct key each time; **no output equals any BE English literal** (`Service.cs:72,83,241,242`); `{year}` interpolation parity in both locales; `grep "preview.message" src` = 0; EN/AR leaf parity 0-diff (expected 100/100).
8. **FormError without duplicate toast (LP4-16):** component test — mutation rejects → `FormError` with `role="alert"` rendered above Submit **and `showError` NOT called** for that error; resubmit clears it; success still calls `showSuccess`.
9. **Removal of unreachable success-false branches (LP4-17):** `grep "result.success\|result.message"` in the four files → only `onError`-adjacent/zero hits; contract snapshot/guard test that `LeavePolicyController` keeps `Success ? Ok : BadRequest/NotFound` (protects the deletion's assumption); malformed-200 → `errorUnexpected`/`previewError`/`applyError`, no false success toast.
10. **Detail query permission gating (LP4-19a):** user without `HR.LeavePolicy.View` → in-page `AccessDenied` **and** `queryFn` never called; user with view → exactly one fetch; `useLeavePolicy(5,{enabled:false})` → zero calls.
11. **Route permission enforcement preservation (LP4-19b):** static assertion — exactly 0 `permission="HR.LeavePolicy` props, 4 `RequirePermission permission="HR.LeavePolicy` wrappers, augmentation `:200-204` present, `navigation.ts` unchanged; render `/leave-policies` without permission → `RequirePermission`'s `AccessDenied` (proves enforcement survived).
12. **LP4-06 mapping behavior and regression tests:** under the recommended **FE-only** correction — **no backend tests required or affected** (BE untouched; existing untracked tests `LeavePolicyServiceTests.cs:541,558` / `LeavePolicyRecalculationSqlTests.cs:287` remain green by construction). FE: grep = zero `leaveTypeName` used as display value; AR manual pass over all 7 sites; EN pass unchanged; list filter regression (numeric compare). *If a future authorized track ever changes the BE field:* update those three assertions + `dotnet test` on `Tests\MicroERP.LeavePolicyTests` + JSON contract review of all five `ToDto()` call sites (`LeavePolicyService.cs:42,60,81,191,291`) — **not part of this plan**.
13. **Mandatory static gates for every step:** `npx tsc -b` → exit 0; `npx eslint <touched files>` → exit 0; `npm run lint`; EN/AR `leavePolicy` key-set diff = 0 (post-plan expected 100 leaves); 0 duplicate leaf keys; placeholder parity; git hygiene: porcelain **523** (+1 if this report file is present as untracked), staged 0, stashes 0, HEAD `feature/recruitment-frontend @ 393ef22`; backend repo byte-untouched.
14. **Explicitly not claimed:** no test suite exists to run; no browser/runtime/fault-injection verification was or will be performed without separate authorization; Arabic drafts not human-reviewed.

---

## F. Risks and Blockers

1. **Shared-file conflicts [VERIFIED]:** `UpdateLeavePolicyPage.tsx` is a three-writer file (Agent 1 one-liner → Agent 2 → LP4-06); `LeavePoliciesPage.tsx` two writers; `LeavePolicyDetailPage.tsx` two writers; `translations.ts` edited by Agent 2 **and** concurrent windows (line anchors already drifted 8103 → 8356 → 8374 across passes). Mitigation: strict serialization (§C), key-name anchors, single atomic EN+AR edits, pre-edit anchor re-verification. `AppRouter.tsx` carries a pre-existing `+847/-52` dirty diff → review the P3 change by grep, never by eyeballing the diff; never stage it.
2. **Translation risks:** 4 new keys must land EN+AR together or parity breaks; `{year}` placeholder must match in both locales; repo has **no plural engine** (fixed-form strings only); Arabic drafts not human-reviewed (same limitation as P1/P2); `useTranslation` returns raw key paths on a miss → a missing key renders key text in UI (caught by parity gate).
3. **API/DTO assumptions:** LP4-17's deletion assumes `Success ? Ok : BadRequest/NotFound` — re-verified in the *current* backend working tree this pass, but the backend is dirty/uncommitted (recalculation folder `??`, controller `M`); a concurrent backend change could invalidate it → re-verify immediately before implementing B.7. `ApiResult<void>` assumes no consumer reads `.data` on delete (verified: none). LP4-15 assumes preview DTO field names (`year`, `generatedOn`, `affectedRowCount`, `hasChanges`, `isRecalculationApplicable`) — verified both sides.
4. **Permission regressions:** B.9b removes only four provably-unread props; the augmentation must stay (dozens of other routes); `navigation.ts` sidebar gating is a separate structure and must not be touched; B.9a must keep the in-page `!canView` branch. Over-deletion in `AppRouter.tsx` is the main residual risk → grep-based acceptance criteria.
5. **Backend mapping risks:** `LeaveTypeName` exists **only as uncommitted backend changes** with untracked tests pinning English strings; 318 pre-existing dirty entries. Any backend write (even an accidental revert) risks destroying LP3-01 work → **this plan performs zero backend writes**; the FE-only approach also avoids breaking the pinned tests.
6. **LP4-06 evidence status: RECOVERED — not blocked.** Full audit text, LP3-01 predecessor context, root cause, and both-repo evidence were recovered and verified. Two product-level questions remain open but do not block the FE fix: intent for the English wire field; shared-helper extraction ownership.
7. **Unresolved technical questions (recommendations provided; confirm at authorization):**
   - **OPEN-Q1 (LP4-09 predicate strictness):** variant **B (recommended)** = 404 + non-empty `{message}` payload required; variant A = literal "status-404-only" (leaves infra/proxy 404s misreported). Acceptance criteria differ — needs a yes to B (or explicit A).
   - **OPEN-Q2 (LP4-17 guard style):** **`result.data` null-guard → `errorUnexpected` (recommended)** vs literal else-deletion (allows false success toast + navigation on malformed 200).
   - **OPEN-Q3 (LP4-15 reason granularity):** single generic `notApplicable` key **(recommended, fits Decision 2's structured-DTO constraint)** vs optional reason-specific keys (requires new BE DTO field = backend contract change, **not** planned) or page-prop passing (scope creep).
   - **OPEN-Q4 (helper placement):** `isValidPolicyId` in `leavePolicyApi.ts` **(recommended** — existing import graph**)** vs new `leavePolicyValidation.ts` (cosmetic).
   - **OPEN-Q5 (test authorization):** any real test execution needs new devDeps + a `test` script — absent by design; this plan's verification is static-only unless separately authorized.
   - **OPEN-Q6 (LP4-06 track framing):** evidence shows the track needs **no backend change** — plan proceeds FE-only; a future BE deprecation of `LeaveTypeName` would require first committing the uncommitted backend LP3-01 state (separate authorization, out of scope).
8. **Blockers:** **none.** No finding is BLOCKED/NEEDS DISCOVERY; no dependency on unavailable evidence; no cross-track contract change is required to start.

---

## G. Implementation Readiness Verdict

# **READY WITH LIMITATIONS**

**Why READY:**
- All **11** approved items (10 frontend + LP4-06) have verified current-state evidence, exact file:line anchors, concrete ordered steps, dependencies, tests, and acceptance criteria (§B).
- The six decisions were applied verbatim and re-checked against source — **no genuine technical contradiction** found (§A.4).
- Every shared-file collision is identified and serializable (§C); the sequence has no circular dependencies (§D).
- LP4-06 evidence is **RECOVERED** (§B.11, §F.6) — not blocked.
- No blockers prevent a safe start once authorization is given (§F.8).

**Limitations:**
1. Six micro-decisions (OPEN-Q1…Q6) carry orchestrator recommendations but should be confirmed in the implementation authorization message — Q1 and Q2 in particular change acceptance criteria.
2. LP4-06's evidence-based conclusion (FE-only, **zero backend change**) departs from the scope note's assumption of a `LeavePolicyMappings.cs` change; the track is planned accordingly and needs explicit acknowledgment — no backend file is touched by this plan.
3. No test infrastructure exists; verification is limited to `tsc`/`eslint`/grep/parity gates. No runtime, browser, or fault-injection verification was performed or is claimed.
4. Arabic strings for the 4 proposed keys are drafts, not human-reviewed; `translations.ts`/page anchors drift under concurrent windows and must be re-verified at implementation time.

**This verdict is NOT permission to implement.** Implementation may begin only upon a separate, explicit user authorization referencing this plan.

---

*End of plan. Artifacts created by this planning task: this file only. No source, translation, test, config, DTO, API, database, TODO, or git state was modified (git verification: §Final Report in session response).*
