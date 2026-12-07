# Agent-2 Frontend Repair Specification — Leave Policy

- **Date:** 2026-11-08
- **Phase:** SPECIFICATION ONLY — this document is planning output. No implementation, builds, tests, lint, git operations, or source changes were performed or are authorized by this document.
- **Prior-audit reuse statement:** All findings LP3-01…LP3-06, L-C2, L-C3, D-C1, D-C2, D-C4, the DTO/contract mismatch evidence, the list-envelope/URL/RQ-defaults observations, and all backend (BE) facts cited below are **reused from the established prior audit** and are not re-audited here. New source inspection in this phase was narrowly limited to: (a) verifying the leave-type selection mechanism exists (D1), (b) inventorying consumers of shared files for ripple risk, (c) confirming router/permission conventions for the details-route recommendation, (d) inventorying existing translation keys for validation/UI messages, and (e) reading the exact lines cited for specification precision.
- **Source access:** READ-ONLY on all source code. The only file written is this deliverable: `C:\Users\Hashem\source\repos\MicroERP.Frontend\Agent-2-Frontend-Repair-Spec.md`.
- **Frozen product decisions applied:** D1–D6 as given in the mission. D5 (entitlement calc untouched) is honored: no Leave Balance/entitlement flow changes are specified — only compile-compatibility assessment for shared files.
- **Decision update (2026-11-08, product owner):** three decision items are now **RESOLVED** and affected sections below updated in place — **D-I1** Special = business classification (not an enum member; Special-classified examples {7,8,9} must have `requiresBalance = false`; Emergency separate; §1.9, §2, §3, §4, §5, §7, §8, §12); **D-I2** Create `isActive` = **Option A** (no Create field, never sent; backend defaults true; Update keeps the field; §1.3, §1.4, §2, §3.1, §6, §7, §9, §11, §12); **D-I7** seed drift = **Option B + seed fix** (no backfill; BE seeder corrected 22→24; existing rows retain values; §4, §12). All other content unchanged; no source, schema, translation, build, test, lint, or git changes were made.
- **Four-agent documentation wave (2026-11-08, second update — documentation only):** new **§13** records the latest confirmed frontend rules (field visibility by LeaveType, Create vs Update behavior, the Annual/Sick two-way calculation, decimal precision and zero-value handling, `AllowNegativeBalance`/`MaxNegativeDays` conditional behavior, and automatic fields the user must not control). §13 **supersedes** the contradicting cells in §1.3/§1.4/§3.1/§3.2/§4/§5/§6/§7 (each carries an explicit pointer; historical text preserved). New unresolved items were appended to §12 (rounding `28 / 12`, Emergency initial balance, Unpaid annual-cap conflict, `DaysPerMonth` fate; D-I9/D-I10/D-I11 preserved open; D-I3/D-I8 recorded resolved Option A). Terminology matches Agent-1 §11, Agent-3, and the TODO decision register. No frontend source was modified.

---

## 1. Current behavior vs expected behavior (per area)

### 1.1 Data contract (FE type vs actual BE response)

- **Current:** FE `LeavePolicyDto` (`src/features/leave/types/leavePolicy.types.ts:3-13`) declares `leaveType: LeaveType` (numeric), `leaveTypeName: string`, `maxDaysPerYear: number`, `isActive: boolean`. Prior-audit-verified actual BE response is: `id`, `leaveType` (**string**, enum name — proven by the never-matching filter at `LeavePoliciesPage.tsx:77-79` where `String(policy.leaveType)` (e.g. `"Annual"`) can never equal menu values `"1"`…`"9"`), `leaveTypeId` (**present, ignored by FE**), `daysPerMonth`, `maximumDaysPerYear`, `allowNegativeBalance`, `maxNegativeDays`, `requiresBalance` — and **no `leaveTypeName`, no `isActive`**.
- **Expected:** FE consumes the verified BE wire shape through an API-boundary normalization (adapter) so that: `maximumDaysPerYear` binds (today it is read as `undefined` → blank cell `LeavePoliciesPage.tsx:361-365`); leave-type display/filter use `leaveTypeId` against the FE-verified static map; `leaveTypeName` is derived (not awaited from BE); `isActive` is typed transitionally pending the Wave-1 BE response projection (consolidated C1; D4). See §2.

### 1.2 List (`LeavePoliciesPage.tsx`)

- **Current (reused findings):** leave-type filter never matches (`:77-79`); status filter/badge always resolve to "inactive" because `isActive` is `undefined` (`:80-83`, `:400-409`); max-days cell blank (`:361-365`); name renders raw BE enum string (`:352`); skeleton declares 7 columns vs 8 actual headers (`:175` vs `:303-326`); page never clamped when row count shrinks → MUI page-out-of-range + empty body (`:110-113`, `:455-463`; delete flow `:139-157`); empty-state guard uses `allPolicies.length` while message ternary uses `hasActiveFilters` → filtered-zero renders bare table and `noPoliciesFiltered` never shows (`:277-296` vs `:257-266`, `:298`); query fires at `:67` before the `canView` early-return at `:88-107`.
- **Expected:** filter matches via numeric normalized `leaveType`/`leaveTypeId`; status badge/filter reflect real `isActive` (Wave-1 BE response field, consolidated C1); max cell shows `maximumDaysPerYear`; name cell shows localized label via `LEAVE_TYPE_KEYS`; skeleton 8 columns; effective page clamped to last page; three-branch empty state (no policies / no filter matches / table); list query enabled only when `canView`.

### 1.3 Create form (`CreateLeavePolicyPage.tsx`)

- **Current:** one static layout for all types — `leaveType` select (`:135-154`), `daysPerMonth` always visible (`:164-181`), `maxDaysPerYear` always visible/manual (`:182-199`); defaults `maxDaysPerYear: 0` (`:62`); payload sends `maxDaysPerYear` (`:95`) which BE does not bind → **create persists `maximumDaysPerYear = 0`** (LP3-02); no `isActive` field; `onError` shows only generic key (`:109-111`).
- **Expected:** per-type field matrix per D2/D3/D6 (§3.1); payload key `maximumDaysPerYear`; Annual/Sick max = read-only computed `daysPerMonth × 12` (D3/D6); Emergency/Special-classified days-per-month hidden/not required (D2/D6, D-I1); **no `isActive` field and no `isActive` payload key (D-I2 Option A — backend always creates `IsActive = true`)**; `onError` surfaces server message via `getApiErrorMessage`.

### 1.4 Update form (`UpdateLeavePolicyPage.tsx`)

- **Current:** reset loads BE string `leaveType` into numeric zod field (`:85-97` vs `leavePolicySchemas.ts:30-33`) → zod type error blocks save; `maxDaysPerYear` reset/payload keys unbound → update no-ops max-days (`:90`, `:130`); `leaveType` select (`:173-192`) and `isActive` checkbox (`:194-208`) send keys BE Update DTO drops (`:126-128`, `:134`; prior audit: BE Update DTO lacks LeaveType + IsActive) → both non-functional; error branch shows raw `error?.message` (`:116-119`); invalid/non-numeric id yields generic list-scoped message (`:44-48`, `:116-119`).
- **Expected:** reset uses normalized numeric `leaveType` + `maximumDaysPerYear` + `isActive` (adapter); leave-type select **read-only on update** (recommendation, §3.2, decision-flagged); max field per-type read-only/manual (§4); payload sends `maximumDaysPerYear` (binds BE today) and omits `leaveType` until BE binds it; `isActive` sent on **update only** (effective once the Wave-1 BE Update DTO binding ships, consolidated C3; **D-I2 Option A: never on create**, D4); error/not-found/invalid-id branches use `getApiErrorMessage` + distinct messages (D-C2/D-C4).

### 1.5 Details

- **Current:** no details surface exists. Routes are only `/leave-policies`, `/leave-policies/new`, `/leave-policies/:id/edit` (`AppRouter.tsx:461-475`). All list entry points are gated on `canUpdate` (`LeavePoliciesPage.tsx:334-345` row click/keyboard, `:412-431` edit action) → users holding only `HR.LeavePolicy.View` (`permissions.ts:189`) have no way to open a record (D-C1).
- **Expected:** dedicated read-only details route `/leave-policies/:id` wrapped in `RequirePermission` with `HR.LeavePolicy.View`, following the established `:id` + `:id/edit` pair convention (`AppRouter.tsx:401-408` leave-requests, `:385-392` positions, `:271-288` employees). See §8 and disposition D-C1.

### 1.6 Permissions & routing

- **Current:** `permission` route props are declared via module augmentation (`AppRouter.tsx:189-193`) but nothing reads them — inert for all routes; leave-policy routes rely solely on in-page gates (`LeavePoliciesPage.tsx:88-107`, `CreateLeavePolicyPage.tsx:74-88`, `UpdateLeavePolicyPage.tsx:99-113`); the list query still fires before the in-page gate (`LeavePoliciesPage.tsx:67`). Convention exists: `/employees` routes wrap elements in `RequirePermission` (`AppRouter.tsx:244-252`), `/work-schedules` does both prop + wrapper (`:497-504`); hooks gate with `enabled` (`useEmployees.ts:17`, `useEmployee.ts:13`).
- **Expected:** leave-policy routes wrapped in `RequirePermission` (scope: leave-policy routes only, shared router file) + optional `enabled` option on `useLeavePolicies` passed `canView` from the list page, defaulting to `true` so shared call sites are untouched (§10).

### 1.7 Validation & error surfacing

- **Current:** FE zod lacks the BE cross-field rule (`leavePolicySchemas.ts:16-19`, `:37-38` vs prior-audit BE validators Create `:31-36` / Update `:35-40`: `maxNegativeDays > 0` when `allowNegativeBalance`); all three policy pages discard server error text in `onError` (`CreateLeavePolicyPage.tsx:109-111`, `UpdateLeavePolicyPage.tsx:146-148`, `LeavePoliciesPage.tsx:153-155`) even though `getApiErrorMessage` (`apiError.ts:30-57`) is the established convention and is already used on the list page (`LeavePoliciesPage.tsx:272`).
- **Expected:** FE cross-field rule added (parity); `onError` uses `getApiErrorMessage(error, <existing local key>)` on create/update/delete; localized zod messages reuse existing keys (`common.required` at `translations.ts:59`, `leavePolicy.valueMustBeNonNegative` at `:3696`); missing keys flagged as dependency only (§7, §12).

### 1.8 Cache invalidation

- **Current:** `useDeleteLeavePolicy` invalidates only `policies.all()` (`useLeavePolicies.ts:69-73`) while update invalidates both list and detail (`:54-61`; detail key exists at `query-keys.ts:66-69`) → a subsequently opened details/edit route can serve a stale deleted record.
- **Expected:** delete also invalidates `policies.detail(id)` using the mutation variable (same pattern as update).

### 1.9 Leave-type selection source (D1 verification — narrowly verified)

- **Verified:** **No leave-type API, hook, or endpoint exists anywhere in the FE.** Grep for `leave-types|leaveTypes|LeaveTypeApi|getLeaveTypes` across `src` returned zero matches. The existing mechanism is the static map: `LEAVE_TYPE_KEYS` / `LEAVE_TYPE_OPTIONS` over the FE `LeaveType` numeric enum `1–9` (`leaveConstants.ts:4-18`; `leave.types.ts:11-24`; special subset `SpecialLeaveType` `7,8,9` at `specialLeave.types.ts:1-6`).
- **Expected (D1):** selection continues to use this static mechanism; **no new endpoint is invented**. FE-verified identifiers used by this spec: Annual=1, Sick=2, Emergency=3, Unpaid=4, Maternity=5, Paternity=6, Bereavement1st=7, Bereavement2nd=8, Marriage=9. **D-I1 RESOLVED:** the FE `SpecialLeaveType` subset `{7,8,9}` (`specialLeave.types.ts:1-6`) matches the product's Special-classification examples — Special is a business classification over these existing members, not a new `LeaveType` (BE `SpecialLeaveType` enum `{5..9}` remains a different concept); BE enum-name ↔ identifier correspondence confirmed in A1 §4.

---

## 2. Field mapping table — final FE shape

**Strategy decision (FE-side, recommended): API-boundary normalization ("adapter").** `leavePolicyApi.ts` keeps an internal *wire* type mirroring the verified BE response and maps it to a stable public *domain* type `LeavePolicyDto`.

- **Rejected alternative:** mirroring the wire shape publicly (`leaveType: string`) would break out-of-scope Leave Balance pages at runtime: their `uniqueLeaveTypes` values (`CreateLeaveBalancePage.tsx:64-67`, `UpdateLeaveBalancePage.tsx:77-80`) feed a numeric `leaveTypeId` select + zod-number form field (`CreateLeaveBalancePage.tsx:188-204` with default `leaveTypeId: 0` at `:82`; `UpdateLeaveBalancePage.tsx:246-262`) — string select values would fail `z.number()` and block saves. Those pages are **out of scope for changes**, so the domain shape must stay numeric-compatible (mission task 12: ripple assessed and flagged, not silently done).

**Wire shape (prior-audit-verified BE response):** `{ id: number, leaveType: string, leaveTypeId: number, daysPerMonth: number, maximumDaysPerYear: number, allowNegativeBalance: boolean, maxNegativeDays: number, requiresBalance: boolean }` — no `leaveTypeName`, no `isActive`.

**Domain shape (public `LeavePolicyDto`, `leavePolicy.types.ts:3-13`):**

| FE field (final) | FE current | BE wire source | Mapping / change | Status |
|---|---|---|---|---|
| `id: number` | `id` | `id` | pass-through | **matches BE** |
| `leaveTypeId: number` | *absent (ignored)* | `leaveTypeId` | **add**; primary key for display/filter | **matches BE** (prior audit: present) |
| `leaveType: number` | numeric `LeaveType` | `leaveTypeId` (derived) | keep numeric domain type; adapter sets `= wire.leaveTypeId` so all numeric consumers keep working (`LeavePoliciesPage.tsx:159-162` `getLeaveTypeLabel(number)`, balance pages) | **answered by A1 §3.1** (string `leaveType` retained; `leaveTypeId` canonical) |
| `leaveTypeName: string` | expected from BE | **derived** from wire `leaveType` (string) | BE does not send this key; adapter derives it so `LeavePoliciesPage.tsx:472`, `UpdateLeavePolicyPage.tsx:157`, `UpdateLeaveBalancePage.tsx:79`, `CreateLeaveBalancePage.tsx:66` keep compiling/working unchanged | **answered by A1 §3.1**: A1 adds `leaveTypeName` to the response (Wave 1); adapter prefers it when present |
| `daysPerMonth: number` | same | `daysPerMonth` | pass-through | **matches BE** |
| `maximumDaysPerYear: number` | `maxDaysPerYear` | `maximumDaysPerYear` | **rename** (type, schemas, both forms, list cell, payloads) | **matches BE** (rename fixes undefined) |
| `allowNegativeBalance: boolean` | same | `allowNegativeBalance` | pass-through | **matches BE** |
| `maxNegativeDays: number` | same | `maxNegativeDays` | pass-through | **matches BE** |
| `requiresBalance: boolean` | same | `requiresBalance` | pass-through | **matches BE** |
| `isActive: boolean` (transitional `isActive?: boolean`) | expected from BE | **absent in verified BE response** | adapter maps `wire.isActive`; typed optional until BE ships | **resolved (D-I2/D4)**: response projection = Wave-1 BE work (A1 §3.1, consolidated C1); typed optional until it ships; **create payload never carries it (D-I2 Option A)** |

**Payload types:**

| FE payload field | Create (`leavePolicy.types.ts:15-22`) | Update (`:24-32`) | BE binding status (prior audit) | Action |
|---|---|---|---|---|
| `leaveType` (numeric) | keep, send | **remove from FE update payload** | Create: binds (established by implication — audit found only edit leave-type non-functional); Update: **BE DTO lacks it** → today dropped | decision-flagged: FE recommends read-only field on update (§3.2); re-add payload key only if Agent 1 adds BE binding |
| `maximumDaysPerYear` (renamed from `maxDaysPerYear`) | rename, send | rename, send | Create + Update: **BE binds `maximumDaysPerYear`** (audit: create persisted 0 because FE key unbound; Update DTO lacks only LeaveType + IsActive) | rename alone fixes LP3-02 both sides — **no BE change needed** |
| `daysPerMonth`, `allowNegativeBalance`, `maxNegativeDays`, `requiresBalance` | keep | keep | bind | unchanged (except per-type rules §3–§5) |
| `isActive` | **NOT sent — no field, no key (D-I2 Option A, RESOLVED)** | keep (`:31`), sent | Create: **never accepted (D-I2 Option A)** — backend always creates `IsActive = true`; Update: BE DTO gains `isActive?` in Wave 1 (A1 §3.3, consolidated C3); response gains `isActive` in Wave 1 (A1 §3.1, C1) | update payload only; no create-side transitional send |

Envelope note (reused): FE `ApiResult<LeavePolicyDto[]>` for the list is **correct** — BE returns plain `Result<List<LeavePolicyDto>>`; `data?.data` reading at `LeavePoliciesPage.tsx:70-73` and `UpdateLeavePolicyPage.tsx:58` is correct. No paged-result fix needed.

---

## 3. Form behavior matrices (× LeaveType)

FE-identifiers (§1.9). "Special" = Special-classified `{7,8,9}` (FE `specialLeave.types.ts:1-6`; classification confirmed by **D-I1** — these are the product's examples; BE `SpecialLeaveType` enum `{5..9}` is a different concept). Types 4/5/6 are **not covered by frozen decisions D2/D3/D6** → current behavior retained + flagged unresolved (§12).

> **Superseded in part by §13 (four-agent wave, 2026-11-08):** the `requiresBalance` checkbox rows, the `daysPerMonth`-driven Annual/Sick model, and the Emergency/Unpaid/Special limit-field rows below are **historical** — §13 is the current frontend contract (field visibility by LeaveType, automatic fields, two-way calculation). Rows above are preserved for decision traceability; where they conflict, follow §13.

### 3.1 Create (`CreateLeavePolicyPage.tsx`)

| Field | Annual(1), Sick(2) — D3/D6 | Emergency(3), Special-classified {7,8,9} (D-I1) — D2/D6 | Unpaid(4), Maternity(5), Paternity(6) — not covered |
|---|---|---|---|
| `leaveType` select | visible, required, editable | visible, required, editable | visible, required, editable |
| `daysPerMonth` | **visible, required, manual** | **HIDDEN (not required)** — payload sends `0` (BE accepts 0/absent — confirmed A1 §3.2/§8.1) | visible, required, manual (current `:164-181` retained) |
| `maximumDaysPerYear` | **visible, READ-ONLY, computed = daysPerMonth × 12** (user cannot type) | **visible, required, manual** (current input `:182-199`, key renamed) | visible, required, manual (current retained) |
| `allowNegativeBalance` | visible checkbox (default false, `:59-66`) | same | same |
| `maxNegativeDays` | visible iff `allowNegativeBalance` (current conditional `:225-242`); **required > 0 iff allowNegativeBalance** (new rule §7) | same | same |
| `requiresBalance` | visible checkbox (default true) | **checkbox forced `false` (disabled, unchecked) — D-I1: Special-classified ⇒ `requiresBalance` must be false; zod rule §7** | visible checkbox (default true; seeds false — current behavior retained; **not** Special-classified, no reverse inference) |
| `isActive` (D4) | **NOT rendered, NOT sent — D-I2 Option A (backend defaults `IsActive = true`)** | same | same |

**Type-switch dynamics (create):** switching select to Annual/Sick ⇒ max field flips to read-only showing `daysPerMonth × 12` (seeded from current form value/0); switching to Emergency/Special-classified/other ⇒ max field flips to editable, seeded with the last computed/entered value; editing `daysPerMonth` while Annual/Sick recomputes the read-only display live (via existing `useWatch` pattern at `:69-72`). Switching the select to a Special-classified type also forces `requiresBalance` to `false` (D-I1).

### 3.2 Update (`UpdateLeavePolicyPage.tsx`)

Same per-type matrix as Create, driven by the **record's existing `leaveType`**, plus:

| Aspect | Specification | Rationale / evidence |
|---|---|---|
| `leaveType` select | **READ-ONLY** (rendered as static localized label / disabled control; not user-editable) — **decision-flagged recommendation** | BE Update DTO lacks LeaveType (prior audit) → today non-functional (`:126-128` dropped); type change also flips entitlement semantics (auto vs manual max) and per-type requiredness mid-record. If product wants editable type-on-update, Agent 1 must add LeaveType to BE Update DTO; FE then re-enables the select and re-adds the payload key (§12) |
| reset mapping | `leaveType: policy.leaveType` (numeric, adapter), `maximumDaysPerYear: policy.maximumDaysPerYear`, `isActive: policy.isActive ?? true` (`:85-97` updated) | fixes the string-into-number zod block (`leavePolicySchemas.ts:30-33`) |
| `daysPerMonth` on hidden types (Emergency/Special-classified) | hidden; **payload preserves the stored value** (do NOT overwrite with 0 on update) | avoids silently zeroing legacy DPM on disabled-type records; create-only default is 0 |
| `maximumDaysPerYear` on Annual/Sick | read-only computed; **payload always sends `daysPerMonth × 12`** (rule enforced at submit) | D3; BE authoritative recompute (Agent 1) yields the same value — no conflict |
| `requiresBalance` on Special-classified records (7/8/9) | checkbox forced `false` (disabled, unchecked); payload never sends `true` | **D-I1**: Special-classified ⇒ `requiresBalance` must be false (BE validator rejects `true`; seeds already false) |
| `isActive` checkbox | visible (`:194-208`), bound to record; payload includes it (`:134`) — **effective once the Wave-1 BE Update DTO binding ships (consolidated C3); never sent on create (D-I2 Option A)** | D4; A1 §3.3 adds `isActive?` to the Update DTO |

---

## 4. Automatic vs manual `MaximumDaysPerYear` (D3/D6)

> **Superseded in part by §13.3 (four-agent wave, 2026-11-08):** for Annual/Sick the confirmed model is the **two-field `MaximumDaysPerYear` ↔ `MaximumDaysPerRequest` calculation** (user picks one, FE computes and syncs the other, FE sends both; BE does not recalculate) — not a `daysPerMonth × 12` derivation. The D-I7 seed-fix and no-backfill rules below remain fully in force. `DaysPerMonth`'s fate under the new model is unresolved (§12 item 14, A1 §10 Q11).

- **FE role: display + submit-time derivation (read-only input), BE role: authoritative persist/validate.** Rationale: the FE computed value (`daysPerMonth × 12`) and any BE-side computation are deterministic and identical, so dual computation cannot conflict; if BE does not compute, the FE-submitted value still satisfies D3; Agent 1 owns the BE side (recompute/backfill/validator) per the mission split.
- **Where computed:** in the form (reactive `useWatch` on `daysPerMonth`) for Annual/Sick; shown in a disabled/read-only `maximumDaysPerYear` field; submitted from form state at save. Manual entry for Emergency/Special-classified (D-I1) and uncovered types (4/5/6).
- **Details page shows the STORED `maximumDaysPerYear`** (record truth), never a recomputed value.
- **Data note (RESOLVED by D-I7, Option B + seed fix):** pre-existing Annual/Sick rows whose stored `maximumDaysPerYear ≠ daysPerMonth × 12` are **NOT backfilled or bulk-modified** — existing rows retain their persisted values until an explicit admin edit (normal CRUD, per approved rules). The BE seeder constant for Sick is corrected 22 → 24 in Wave 1 (seed fix only; no data migration). No employee-balance/entitlement/historical records are touched (D-I7).
- **No entitlement-flow impact (D5):** this section touches only the policy create/update forms and payload keys; Leave Balance entitlement pages are not modified (§10).

---

## 5. DaysPerMonth input behavior (D2/D6)

> **Superseded in part by §13.1 (four-agent wave, 2026-11-08):** under the confirmed per-type visibility rules, **no limit fields at all** are displayed for Emergency, Unpaid, or Special (Special shows only `MaximumDaysPerRequest`), and Annual/Sick use the two-field model (§13.3) — the per-type `daysPerMonth` rows below are historical; `DaysPerMonth` fate unresolved (§12 item 14).

- Annual/Sick: manual numeric input, visible, required, `min 0` (current control `CreateLeavePolicyPage.tsx:164-181` retained; key/label unchanged).
- Emergency/Special-classified (D-I1): **hidden, not required** (D2/D6) — create submits `0`; update preserves stored value (§3.2). BE accepts `0`/absent for these types (confirmed A1 §3.2/§8.1 — no pending confirmation).
- Uncovered types (4/5/6): current visible/required/manual retained; flagged unresolved (§12).

---

## 6. IsActive behavior (D4) — gaps → specified behavior

| Surface | Current gap | Specified behavior | Gate |
|---|---|---|---|
| Create | no field in FE DTO/schema/form (`leavePolicy.types.ts:15-22`, `leavePolicySchemas.ts:5-22`, form `CreateLeavePolicyPage.tsx:59-66`) | **no field, no payload key — D-I2 Option A RESOLVED (backend always creates `IsActive = true`; BE Create DTO must not accept it)** | **RESOLVED (D-I2 Option A)** — nothing to build on create |
| Update | checkbox exists (`UpdateLeavePolicyPage.tsx:194-208`) but payload key dropped by BE (`:134`) | keep checkbox, bind from record on reset (`:94`), send in payload | **Wave-1 BE work (consolidated C3)**: BE Update DTO gains `isActive?` (A1 §3.3) |
| List | badge/filter always "inactive" (`LeavePoliciesPage.tsx:80-83`, `:400-409`) | badge active/inactive + status filter on real value; `isActive` typed transitionally optional until BE ships | **Wave-1 BE work (consolidated C1)**: response DTO + mapping project `isActive` (A1 §3.1) |
| Details | no surface (D-C1) | read-only Active/Inactive status row on the new details page | same Wave-1 BE response field (C1) + details route (§8) |

FE-side code is specified to be **written forward-compatible** (update key sent, fields typed), but the *effective* Update/List/Details behavior activates when the Wave-1 BE changes ship (consolidated C1/C3) — Create-side behavior is fully settled now (D-I2 Option A).

---

## 7. Zod validation parity matrix (FE `leavePolicySchemas.ts` vs BE validators)

> **Superseded in part by §13 (four-agent wave, 2026-11-08):** `requiresBalance` is **automatic per LeaveType and never a user-controlled client field** (§13.6) — the `requiresBalance` row's "form forces the checkbox off" treatment is historical; Annual/Sick zod fields become the `MaximumDaysPerYear` ↔ `MaximumDaysPerRequest` pair with the confirmed precision/zero rules (§13.3–§13.4); the `maxNegativeDays` conditional + clear-to-zero rule is restated authoritatively in §13.5. All other rows stand.

| Rule | FE current | FE specified | BE (prior-audit evidence) | Parity action |
|---|---|---|---|---|
| `leaveType` required, ≥1 | create `:7-9`; update `:30-33` (number) | create unchanged; update field read-only but schema keeps numeric value from reset (no user input to fail type) | Create binds leaveType (implied); **Update DTO lacks it** | rename-free; update payload omits key (§2) |
| `daysPerMonth` ≥0, required | create `:10-12`; update `:34` optional | same numeric ≥0; type-dependent requiredness: required for Annual/Sick + uncovered; hidden(0/preserve) for Emergency/Special-classified | **established in A1 §7**: Annual/Sick required manual; Emergency/Special-classified optional → 0 (A1 §8.1) | parity confirmed — no longer pending |
| `maximumDaysPerYear` ≥0 | create `:13-15` (as `maxDaysPerYear`); update `:35` | **rename field** `maximumDaysPerYear`; required (manual types); computed value for Annual/Sick (still validated ≥0) | BE binds `maximumDaysPerYear` on create+update (prior audit) | rename fixes LP3-02 client side |
| `allowNegativeBalance` boolean | create `:16`; update `:36` | unchanged | R (Create) / O (Update) — A1 §7 | matches A1 §7 (no longer pending) |
| `maxNegativeDays` ≥0 | create `:17-19`; update `:37` | ≥0 **plus cross-field: `maxNegativeDays > 0` whenever `allowNegativeBalance`** (superRefine on both schemas) | **BE enforced**: Create validator `:31-36`, Update `:35-40` (prior audit) | **GAP LP3-05 → close in FE** |
| `requiresBalance` boolean | create `:20`; update `:38` | unchanged **plus D-I1 rule: must be `false` for Special-classified {7,8,9} (superRefine; form forces the checkbox off)** | R (Create) / O (Update) — A1 §7 **plus D-I1 rule: Special-classified ⇒ false (A1 §7 rule 6; seeds `LeavePolicySeeder.cs:135,153,171`)** | **add D-I1 rule (new parity item)** |
| `isActive` boolean | update `:39` only; create absent | **create schema stays absent (D-I2 Option A)**; update schema keeps `isActive` | **RESOLVED (D-I2 Option A)**: Create never accepts it; Update gains `isActive?` (Wave 1, A1 §3.3); response gains `isActive` (Wave 1, A1 §3.1) | create: permanently absent; update: keep |
| Server-error surfacing | `onError` generic keys (`CreateLeavePolicyPage.tsx:109-111`, `UpdateLeavePolicyPage.tsx:146-148`, `LeavePoliciesPage.tsx:153-155`) | `getApiErrorMessage(error, <existing local key>)` per `apiError.ts:30-57` (convention already used at `LeavePoliciesPage.tsx:272`) | BE 400 body message (controller 400/404 on failure, prior audit) | **GAP LP3-05 → close** |
| localized messages | uses `common.required` (`translations.ts:59`), `leavePolicy.valueMustBeNonNegative` (`:3696`) | reuse these existing keys; **no translation file edits in this spec** | n/a | missing keys flagged only |

**Missing translation keys (flag as dependency ONLY — not to be edited here):** cross-field max-negative message (e.g. proposed `leavePolicy.maxNegativeDaysRequired`), auto-calc helper text (e.g. `leavePolicy.maxDaysAutoCalculated`), details title (`leavePolicy.detailsTitle`), invalid-id / not-found messages (`leavePolicy.invalidId`, `leavePolicy.notFound`). Existing keys must be used where available: `leavePolicy.loadError` (`translations.ts:3678`), `leavePolicy.noPoliciesFiltered` (`:3685`), `leavePolicy.active/inactive` (`:3648`/`:3675`), `common.*`. Both locale blocks (`translations.ts:3647` EN, `:7510` AR) would need additions by the translations owner. Interim fallback for missing messages: `leavePolicy.loadError` (errors) / `common.required` (cross-field) until keys exist.

---

## 8. UI states

**List — `LeavePoliciesPage.tsx`**
- Loading: `LoadingSkeleton rows={5} columns={8}` (fix `:175` 7→8; 8 headers at `:303-326`).
- Error: keep `PageError` + `getApiErrorMessage` (`:269-275`). Note (observation only): `PageError` has no retry action; RQ `retry: 1`, `refetchOnWindowFocus: false`, default staleTime 0 (`AppProviders.tsx:20-27`) — acceptable; not in minimal-fix scope.
- Empty: three branches — (1) `allPolicies.length === 0` → `noPolicies` + `noPoliciesDescription`; (2) `filteredPolicies.length === 0` (with `hasActiveFilters`) → `noPoliciesFiltered`; (3) else table (fixes L-C3; current guards `:277-296`, `:298`).
- Permission: in-page `AccessDenied` retained (`:88-107`) + route-level `RequirePermission` (§1.6).
- Pagination: effective page clamped to last page for both slice (`:110-113`) and `TablePagination page` (`:458`); covered after filter changes and the delete flow (`:139-157`) (fixes L-C2).
- Delete dialog: `itemName` shows localized label via `LEAVE_TYPE_KEYS` rather than raw `leaveTypeName` (`:472`); `onError` → `getApiErrorMessage`.

**Create — `CreateLeavePolicyPage.tsx`**
- Permission: `AccessDenied` (`:74-88`) + route wrapper `HR.LeavePolicy.Create`.
- Validation: zod messages per §7/§3.1; per-type field visibility per §3.1.
- Mutation error: `getApiErrorMessage(error, t("leavePolicy.createError"))`.
- Success: snackbar + navigate (`:101-108`).

**Update — `UpdateLeavePolicyPage.tsx`**
- Permission: `AccessDenied` (`:99-113`) + route wrapper `HR.LeavePolicy.Update`; list query/detail query no longer reachable without permission (route wrapper; optional `enabled` option mirrors `useEmployee.ts:13`).
- Loading: `PageLoading` (`:115`).
- Invalid id (`Number(id)` NaN or ≤ 0, computed `:48`): dedicated invalid-id branch (distinct message; missing key flagged §7).
- Not found (HTTP 404): `getApiErrorMessage(error, t("leavePolicy.loadError"))` (fixes D-C2 `:116-119`).
- Load error: same branch with server message.
- Success/validation as Create.

**Details (new `LeavePolicyDetailPage.tsx`)**
- Permission: route wrapper `HR.LeavePolicy.View` + in-page View check (defense in depth, mirroring list).
- Loading: `PageLoading`; error/not-found/invalid-id: same three-branch pattern as Update (D-C2/D-C4 dispositions apply).
- Content (read-only): id, leave-type label (localized from `leaveTypeId`), daysPerMonth, maximumDaysPerYear (stored), allowNegativeBalance, maxNegativeDays (shown iff allowNegativeBalance, matching list `:376-389`), requiresBalance (shown `false` for Special-classified records, D-I1), isActive (Wave-1 BE response field, consolidated C1); actions: Edit (visible iff `canUpdate` → `/leave-policies/:id/edit`), Back.
- Title: reuse `leavePolicy.title` + `#${id}` breadcrumb pattern (`UpdateLeavePolicyPage.tsx:161`) until a dedicated key exists (§7).

---

## 9. Per-finding repair dispositions

| Finding | Affected file(s) | Conceptual change | Expected result |
|---|---|---|---|
| **LP3-01** (DTO mismatch symptoms) | `src/features/leave/types/leavePolicy.types.ts` (shape §2); `src/features/leave/api/leavePolicyApi.ts` (wire type + adapter); `LeavePoliciesPage.tsx` (`:77-79` filter now matches normalized numeric type; `:352` name via `getLeaveTypeLabel(policy.leaveType)`/`leaveTypeId` → localized; `:361-365` cell reads `maximumDaysPerYear`); `UpdateLeavePolicyPage.tsx` (`:85-97` reset numeric + renamed key) ; `leavePolicySchemas.ts` (renamed field) | normalize BE wire → FE domain at API boundary; rename max field everywhere; display via static map | filter matches; max cell populated; name localized; edit reset passes zod (`leavePolicySchemas.ts:30-33` type error gone); balance pages unaffected (§10). Status badge/filter fixed once the Wave-1 BE `isActive` response field ships (§6, consolidated C1) |
| **LP3-02** (payload binding gaps) | `leavePolicy.types.ts:15-32`; `CreateLeavePolicyPage.tsx:90-114` (payload `:93-98`); `UpdateLeavePolicyPage.tsx:121-151` (payload `:125-135`) | send `maximumDaysPerYear` (rename) on create+update; omit `leaveType` on update while BE DTO lacks it; send `isActive` on **update only — never on create (D-I2 Option A)** | create persists real max-days; update max-days applies; leave-type-on-update stays non-functional by design (read-only field, decision §3.2); `isActive` takes effect when the Wave-1 BE Update binding ships (consolidated C3) |
| **LP3-03** (delete invalidation) | `src/features/leave/hooks/useLeavePolicies.ts:65-75` (vs update pattern `:54-61`) | delete `onSuccess` also invalidates `leaveKeys.policies.detail(id)` from mutation variables (`query-keys.ts:66-69` unchanged) | no stale deleted record served to details/edit route |
| **LP3-04** (query before auth; inert route props) | `useLeavePolicies.ts:16-21` (add optional `options?: { enabled?: boolean }`, default `true`, mirroring `useEmployees.ts:8-18`); `LeavePoliciesPage.tsx:67` (pass `enabled: canView` from `:54-57`); `src/app/router/AppRouter.tsx:461-475` (wrap the three leave-policy elements in `RequirePermission` with their existing permission strings, convention `:244-252` / `:497-504`) | hook gains non-breaking option; routes gated at router; **shared inert `permission` props/augmentation `:189-193` untouched** | no fetch before authorization; route gate matches `/employees`; Leave Balance call sites unchanged (§10) |
| **LP3-05** (validation parity + swallowed server message) | `leavePolicySchemas.ts:16-19`, `:37-38` (superRefine cross-field on both schemas; type-dependent requiredness §3); `CreateLeavePolicyPage.tsx:109-111`, `UpdateLeavePolicyPage.tsx:146-148`, `LeavePoliciesPage.tsx:153-155` (`onError` → `getApiErrorMessage`, convention `apiError.ts:30-57`) | add FE rule; surface server 400 text | client rule parity with BE validators (Create `:31-36`/Update `:35-40` per prior audit); server validation messages visible |
| **LP3-06** (delete response type) | `src/features/leave/api/leavePolicyApi.ts:48-55` | retype `deleteLeavePolicy` to `ApiResult<void>` (BE has no `data` → actual `undefined`; `ApiResult.data` is `T \| null` at `src/services/api/types.ts:1-5`) | truthful type; verified no consumer reads `.data` (only `result.success` at `LeavePoliciesPage.tsx:142-151`) |
| **L-C2** (page never clamped) | `LeavePoliciesPage.tsx:110-113`, `:455-463`; delete flow `:139-157` | compute effective page = `min(page, lastPage)` used by both slice and `TablePagination` (and/or reset page when count shrinks) | no MUI page-out-of-range console error, no empty body after delete/filter |
| **L-C3** (empty state) | `LeavePoliciesPage.tsx:277-296`, `:298` (count line `:257-266`) | branch on `filteredPolicies.length` for the filtered case; keep `allPolicies.length` for the truly-empty case | filtered-zero shows `noPoliciesFiltered` EmptyState instead of bare table |
| **D-C1** (no details for view-only) | new `src/features/leave/pages/LeavePolicyDetailPage.tsx`; `AppRouter.tsx:461-475` (add `/leave-policies/:id` wrapped in `RequirePermission` `HR.LeavePolicy.View`); `LeavePoliciesPage.tsx:334-345` (row click → details for viewers), `:412-431` (edit action → `:id/edit`, still `canUpdate`) | **recommendation: dedicated read-only details route** — matches `:id` + `:id/edit` convention (`AppRouter.tsx:401-408`, `:385-392`, `:271-288`) and keeps the edit page's `canUpdate` gate (`UpdateLeavePolicyPage.tsx:99-113`) intact; rejected alternative (read-only mode inside edit page) fights that gate and mixes routes | `HR.LeavePolicy.View` users get a surface; no permission invented (View already exists, `permissions.ts:189`) |
| **D-C2** (raw `error?.message`) | `UpdateLeavePolicyPage.tsx:116-119`; new details page error branch | use `getApiErrorMessage(error, t("leavePolicy.loadError"))` (convention `apiError.ts:30-57`, used at `LeavePoliciesPage.tsx:272`) | localized/server message instead of raw axios text. Note: same raw-message pattern exists in 5 sibling leave pages — **out of scope**, noted for consistency backlog only |
| **D-C4** (invalid id / not-found) | `UpdateLeavePolicyPage.tsx:44-48`, `:116-119`; new details page | three branches: invalid id (`Number.isFinite` && > 0 fails → invalid-id message), 404/not-found (server message + fallback), generic load error | distinct, correct messages instead of generic list-scoped `loadError`; query already correctly disabled (`useLeavePolicies.ts:27`) |
| **Route-permission note** (LP3-04 part) | `AppRouter.tsx:189-193` (inert augmentation — leave as-is), `:461-475` (scope of fix) | wrap only the leave-policy route elements; do not touch other routes' inert `permission` props | fixes LP3-04 without cross-feature router churn |
| *Observed (non-required)* skeleton | `LeavePoliciesPage.tsx:175` | `columns={7}` → `columns={8}` | loading skeleton matches 8 real columns |

---

## 10. Shared dependency risks

1. **`leavePolicy.types.ts` — consumed by Leave Balance pages (out of scope, must keep compiling/working):**
   - `UpdateLeaveBalancePage.tsx:62` (`useLeavePolicies`), `:69-81` reads `p.leaveType` (select value) and `p.leaveTypeName` (`:79`); select at `:246-262` binds zod-number `leaveTypeId`.
   - `CreateLeaveBalancePage.tsx:48`, `:56-68` (`p.leaveTypeName` at `:66`), select `:188-204`, default `leaveTypeId: 0` (`:82`).
   - **Risk:** a public string-`leaveType` shape breaks their select validation at runtime → **mitigation: adapter keeps domain `leaveType: number` + derives `leaveTypeName`** (§2). Field rename `maxDaysPerYear → maximumDaysPerYear`: **verified NOT consumed by balance pages** (grep: only policy types/schemas/pages) → ripple confined to leave-policy files; balance pages see zero changes. **Flagged, not silently done.**
2. **`useLeavePolicies.ts` — shared list hook** (`LeavePoliciesPage.tsx:67`, `UpdateLeaveBalancePage.tsx:62`, `CreateLeaveBalancePage.tsx:48`): LP3-04 fix must be a **backwards-compatible optional param defaulting to enabled** (`options?.enabled ?? true`, pattern `useEmployees.ts:8-18`); an internal permission gate (as `useEmployees.ts:12,17` has) would suppress fetches on balance pages for users lacking `HR.LeavePolicy.View` while holding balance permissions → **must NOT add an internal gate; gate only from the policy list page.**
3. **`query-keys.ts` (`leaveKeys`, shared across the leave feature):** `policies` subtree (`:66-69`) is used only by policy hooks; LP3-03 needs **no key change** (`detail(id)` exists). Do not restructure `leaveKeys`.
4. **`leaveConstants.ts`:** `LEAVE_TYPE_KEYS`/`LEAVE_TYPE_OPTIONS` (`:4-18`) is the D1-verified selection source; consumed by list filter (`LeavePoliciesPage.tsx:222-226`), both forms (`CreateLeavePolicyPage.tsx:31-36`, `UpdateLeavePolicyPage.tsx:34-39`), label helper (`LeavePoliciesPage.tsx:159-162`). No change required; reused as-is. No leave-type endpoint exists (§1.9).
5. **`permissions.ts`:** `leavePolicy.*` complete (`permissions.ts:188-193`); `HR.LeavePolicy.View` exists → details route needs **no new permission**. No file change.
6. **`AppRouter.tsx` (shared):** fix scoped to leave-policy routes only (`:461-475` + new `:id` route). The inert `permission` props and augmentation (`:189-193`) are used by other routes too → left untouched.
7. **`translations.ts` (shared):** **no edits in this spec**; missing keys listed as dependency (§7) for the translations owner, both locales (`:3647` EN / `:7510` AR).
8. **Entitlement flows (D5):** no changes to `MyLeaveBalancePage`, `LeaveBalanceListPage`, balance reports, or balance schemas; balance pages remain byte-identical, verified by the consumer inventory above.

---

## 11. Recommended repair sequence (frontend side)

1. **Contract-independent fixes (no Agent-1 wait):** LP3-03 (delete invalidation), LP3-04 (hook option + `RequirePermission` wrappers), L-C2 (page clamp), L-C3 (empty state), skeleton 7→8, D-C2, D-C4, `onError` → `getApiErrorMessage` on all three pages, LP3-06 retype.
2. **Contract alignment (uses verified BE keys only):** wire/domain types + adapter in `leavePolicyApi.ts`; rename `maxDaysPerYear → maximumDaysPerYear` across `leavePolicy.types.ts`, `leavePolicySchemas.ts`, both forms, list cell, payloads (fixes create-persist-0 and update-no-op, i.e. the binding half of LP3-02); name-cell/filter via `leaveTypeId` (LP3-01 half); compile-check Leave Balance pages untouched.
3. **Zod parity:** cross-field rule + type-dependent requiredness (LP3-05 client half) — ships with (or immediately after) translation-key addition; until then BE 400 messages surface via step 1's `onError` fix as backstop.
4. **Per-type form matrices (D2/D3/D6, D-I1):** create/update field visibility + auto-max computation — **confirmed against Agent-1's specification** (A1 §7 per-type rules; §12 items 5–6 answered there); no longer gated.
5. **IsActive end-to-end (D4, D-I2 Option A):** **create side is settled now — no field, no key** (backend defaults true). List/update/details wiring activates when the Wave-1 BE changes ship (consolidated C1/C3; §12 items 1–3).
6. **leaveType-on-update decision:** implement read-only per §3.2; flip to editable only if BE gains binding (§12 item 4).
7. **Details route/page (D-C1):** new page + route + list entry-point changes; needs the flagged title/invalid-id/not-found keys (interim fallbacks §7).

---

## 12. Unresolved items / Agent-1 dependencies (explicit)

> **Update 2026-11-08:** items **2** and **8** are **RESOLVED** by product decisions **D-I2 (Option A)** and **D-I7 (Option B + seed fix)** respectively (text below). Items 1, 3, 4, 5, 6, 7, 9 were answered in Agent-1's specification (A1 §3/§7) and consolidated in Agent-3 §2/§3 — their *implementation* still rides Wave 1 (BE response/Update-DTO fields), but they are no longer unknowns. Item 10 (translations) is untouched.

1. **`isActive` in GET list + GET by-id response (D4 List/Details)** — absent in verified BE response; **answered by A1 §3.1** (response gains `isActive` in Wave 1, consolidated C1) — implementation pending (list badge/filter, details status row).
2. **`isActive` in BE Create DTO (D4 Create)** — **RESOLVED — D-I2 (Option A, 2026-11-08):** the Create DTO **never accepts** `isActive`; the FE has no Create field and never sends it; the backend always creates `IsActive = true` (entity default `BaseEntity.cs:15`). No transitional send and no create-side work remain.
3. **`isActive` in BE Update DTO** — prior audit: BE Update DTO lacks LeaveType **+ IsActive**; **answered by A1 §3.3** (Update gains `isActive?` in Wave 1, consolidated C3) — implementation pending (update checkbox becomes effective).
4. **`LeaveType` in BE Update DTO + leaveType-on-update product decision** — absent per prior audit; **answered by A1 §3.3** (`leaveType` deliberately excluded from the Update contract: unique index, entitlement-lookup orphaning, D5); FE implements read-only field (§3.2); editable-on-update would require reversing that contract call.
5. **BE per-type rules (D2/D3/D6, D-I1)** — **answered by A1 §7**: Annual/Sick auto-max (`daysPerMonth × 12`), absent/`0` `daysPerMonth` for Emergency/Special-classified, plus the D-I1 rule (Special-classified ⇒ `requiresBalance` false). FE matrix confirmed against it (§3, §7).
6. **BE enum identifiers ↔ FE identifiers (D6)** — **answered by A1 §4**: BE enum names ↔ numeric `1–9` correspondence verified identical to the FE map; `leaveTypeId` is canonical on the wire; create payload sends numeric `leaveType` (accepted by `JsonStringEnumConverter`).
7. **`leaveTypeName`** — absent per prior audit; adapter derives it from BE `leaveType` string. **Answered by A1 §3.1**: BE adds `leaveTypeName` (Wave 1); adapter prefers it when present.
8. **Legacy data check** — existing Annual/Sick rows with stored `maximumDaysPerYear ≠ daysPerMonth × 12`: **RESOLVED — D-I7 (Option B + seed fix, 2026-11-08):** **NO backfill** — existing rows retain their persisted values (no record modification, no balance/entitlement/historical changes); the BE seeder constant for Sick is corrected 22 → 24 (Wave 1, code-only); new policies follow the backend auto-calc rule; an explicit admin save applies normal CRUD (§4).
9. **BE field-level validator bounds** (min/max for `daysPerMonth`, `maxNegativeDays`, etc.) beyond the established cross-field rule — **answered by A1 §7** (`>= 0` per field; cross-field `maxNegativeDays > 0` when negative allowed) — FE does not tighten beyond these.
10. **Non-Agent-1 dependency (FE translations owner):** missing keys listed in §7 (cross-field message, auto-calc helper, details title, invalid-id/not-found) — both locale blocks; this spec does not modify translations.

**Four-agent wave append (2026-11-08):**

11. **D-I3 RESOLVED (Option A):** `leaveTypeName` stays **derived from the enum name** — no localization/translation tables, no expanded naming scope; adapter behavior preserved (closes the localization residual; A1 §10 Q5).
12. **D-I8 RESOLVED (Option A):** `IsActive = false` blocks new entitlements and new leave requests under that policy; no delete/reset of existing balances, no modification of earned entitlements, no auto-cancel of pending/approved requests, no historical changes; reactivation resumes normal behavior without duplicate entitlements. FE implication: deactivation is a normal Update `isActive = false` save (checkbox per §6); no destructive FE flow is added (A1 §10 Q3; Agent-3 §2).
13. **Rounding of `MaximumDaysPerYear = MaximumDaysPerRequest × 12` (or `/12`) beyond two decimals — UNRESOLVED:** the approved precision is a maximum of two decimal places, but no rounding rule exists for divisions exceeding it (example `28 / 12`). Do not invent; blocks finalization of the two-way sync display (A1 §10 Q8).
14. **Emergency initial balance — UNRESOLVED:** `RequiresBalance = true` automatically yet Emergency displays no limit fields; how its initial balance is determined is unclarified — record only, do not invent an alternative annual balance field (A1 §10 Q9). FE: Emergency form shows **no** limit inputs per §13.1 pending clarification.
15. **Unpaid annual-cap conflict — UNRESOLVED:** "Unpaid has no balance but has an annual cap" vs. "No `MaximumDaysPerYear` for Unpaid; no `MaximumDaysPerRequest` for Unpaid" — potentially inconsistent; do not silently decide (A1 §10 Q10). FE: Unpaid form shows **no** limit inputs per §13.1 pending clarification.
16. **`DaysPerMonth` fate under the two-field model — UNRESOLVED:** latest rules do not mention `daysPerMonth`; its visibility/requiredness per §3.1/§5 is superseded for display purposes by §13.1, but whether the field is removed, retained, or read-only is not decided (A1 §10 Q11; D-I9/D-I10/D-I11 remain open elsewhere).

---

## 13. Confirmed LeaveType rules — four-agent documentation wave (2026-11-08; documentation only)

Current frontend contract. Terminology identical to Agent-1 §11, Agent-3, and the TODO decision register. Where this section conflicts with §1.3/§1.4/§3/§4/§5/§7 rows, **§13 governs** (those rows are preserved as historical record with pointers; nothing was deleted).

### 13.1 Field visibility by LeaveType (identical on Create and Update, except `isActive` per §13.2)

| Field | Annual(1), Sick(2) | Emergency(3) | Unpaid(4) | Special: Maternity(5), Paternity(6), Bereavement1st(7), Bereavement2nd(8), Marriage(9) |
|---|---|---|---|---|
| `leaveType` | visible, required | visible, required | visible, required | visible, required |
| `MaximumDaysPerYear` | **visible** (part of two-way pair, §13.3) | **not displayed** | **not displayed** | **not displayed** |
| `MaximumDaysPerRequest` | **visible** (part of two-way pair, §13.3) | **not displayed** | **not displayed** | **visible, required, independent per type** |
| `AllowNegativeBalance` | visible | **not displayed** | **not displayed** | **not displayed** |
| `MaxNegativeDays` | visible **iff** `AllowNegativeBalance = true` (§13.5) | **not displayed** | **not displayed** | **not displayed** |
| `RequiresBalance` | `true` automatic — may be **displayed read-only** as reflection only, never user-controlled (§13.6) | `true` automatic (read-only reflection only) | `false` automatic (read-only reflection only) | `false` automatic (read-only reflection only) |
| `IsActive` | see §13.2 (Create: absent; Update: visible, editable) | same | same | same |

- "Not displayed" = the input does not appear in the form at all (not merely disabled), and the field is **not** sent as a user-entered value. Do **not** invent substitute/alternative limit fields for Emergency or Unpaid (their open questions are §12 items 14–15).
- Special `MaximumDaysPerRequest`: **positive integer or zero; no decimals; required when displayed, including zero**; each Special type carries its own independent value; there is **no annual cumulative cap** and `MaximumDaysPerYear` is never a Special duration source (Agent-1 §11.6).
- `MaximumDaysPerRequest` does not yet exist anywhere in the FE or BE source (verified this wave) — it is a **net-new field**; FE work is specified here for a future authorized implementation wave only.

### 13.2 Create vs Update behavior

| Aspect | Create | Update |
|---|---|---|
| `isActive` | **no field, never sent** — backend always creates `IsActive = true` (D-I2 Option A) | **visible, editable**, bound from record, sent in payload (effective when Wave-1 BE Update DTO binding ships; D-I2) |
| `leaveType` | visible, required, editable | **read-only** display (decision-flagged recommendation, §3.2; A1: excluded from BE Update DTO) |
| Limit fields | per §13.1 matrix | **same matrix**, driven by the record's existing `leaveType` |
| `RequiresBalance` | not user-controlled (§13.6) | not user-controlled (§13.6) |
| D-I8 deactivation | n/a | setting `IsActive = false` is the ordinary update save — no destructive flow; existing balances/entitlements/history untouched (§12 item 12) |

Field visibility is otherwise **identical between Create and Update** (only `isActive` and the read-only `leaveType` differ).

### 13.3 Annual/Sick two-way calculation (UI behavior)

- Fields: `MaximumDaysPerYear` and `MaximumDaysPerRequest`.
- User selects **one** field to edit; it is editable. The other is **calculated, displayed, disabled, and synchronized before saving**.
- Selecting `MaximumDaysPerYear` → `MaximumDaysPerRequest = MaximumDaysPerYear / 12` (example: `30 / 12 = 2.50`).
- Selecting `MaximumDaysPerRequest` → `MaximumDaysPerYear = MaximumDaysPerRequest × 12`.
- **The payload always contains both values.** (Backend does not recalculate; it validates the relationship and rejects inconsistent pairs — Agent-1 §11.2.)
- The previously specified `daysPerMonth × 12` read-only derivation (§3.1/§4) is **superseded** for this pair; the fate of `daysPerMonth` itself is unresolved (§12 item 16).

### 13.4 Decimal precision and zero-value handling

- Both limit fields accept a **maximum of two decimal places**; values are **not** restricted to multiples of 12.
- **Zero is a valid value** and is accepted end-to-end; **`null` is not equivalent to zero**; negative values are **rejected** (client-side zod + BE).
- Both fields are **required when displayed — including when the value is zero**.
- **UNRESOLVED (§12 item 13):** no approved rounding rule when a division by 12 exceeds two decimals (e.g. `28 / 12`) — do not invent; leave the calculated display pending clarification rather than guessing.

### 13.5 `AllowNegativeBalance` / `MaxNegativeDays` conditional behavior (Annual/Sick only)

- `AllowNegativeBalance` visible for Annual and Sick only — **never** for Emergency, Unpaid, or Special.
- `MaxNegativeDays` visible **only when `AllowNegativeBalance = true`**; when the user toggles it **false**, the field is hidden **and its value is cleared to zero** (no stale positive value retained in the form state or payload).
- When enabled: editable; **zero allowed**; positive allowed; negative rejected.
- BE enforces this consistency as well (Agent-1 §11.7); D-I10(b) remains separately open (§12; A1 §10 Q6).

### 13.6 Automatic fields — user must never control them

- `RequiresBalance`: **automatic per LeaveType** (Agent-1 §11.1 map: Annual/Sick/Emergency = true; Unpaid/Maternity/Paternity/Bereavement1st/Bereavement2nd/Marriage = false). The FE must not send a controlling value on Create or Update; a read-only display of the derived value is permitted where useful.
- The **calculated side** of the two-way pair (§13.3): displayed disabled, synchronized pre-save, and never independently editable.

### 13.7 Supersession map (this wave)

| Earlier location | Superseded by |
|---|---|
| §1.3/§1.4 Expected cells (`daysPerMonth` + read-only max) | §13.1, §13.3 |
| §2 payload rows for `daysPerMonth`/`requiresBalance` semantics | §13.6 (control semantics), §13.3 (pair sent) |
| §3.1/§3.2 matrix rows (`requiresBalance` checkboxes, DPM rows) | §13.1, §13.6 |
| §4 DPM-derivation for Annual/Sick | §13.3 (D-I7 seed/no-backfill rules remain) |
| §5 per-type DPM visibility | §13.1 |
| §7 `requiresBalance` zod row + DPM-dependent rows | §13.4, §13.6 |

### 13.8 Open dependencies carried forward

Rounding (§12.13), Emergency initial balance (§12.14), Unpaid cap conflict (§12.15), `DaysPerMonth` fate (§12.16), plus preserved D-I9/D-I10/D-I11 — see §12 and Agent-1 §10 Q4/Q6/Q8–Q11. Implementation of this section (and of `MaximumDaysPerRequest` anywhere) requires a future authorized wave; **nothing in this wave was built.**

---

*Specification ends. No source code, contracts, translations, builds, tests, or git state were modified; only this file was created.*
