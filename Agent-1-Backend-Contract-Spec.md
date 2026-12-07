# Agent 1 — Backend Leave Policy Contract Specification

- **Date:** 2026-11-08
- **Phase:** Specification only (NOT implementation). No code was modified; all source inspection was read-only.
- **Backend repo:** `C:\Users\Hashem\source\repos\Micro ERP`
- **Prior-audit reuse:** Controller/service/mapping/DTO/validator/Result/permission findings from the prior audit are reused without re-audit and are cited with file:line as recorded there; this document only adds evidence for previously unanswered contract questions (LeaveType source, nullability, auto-calc existence, entitlement read-points) obtained by targeted read-only inspection.
- **Decision update (2026-11-08, product owner):** three decision items are now **RESOLVED** and the affected sections below are updated in place — **D-I1** Special = business classification (not an enum member; §2 D6, §3.2/§3.3, §4.1, §6, §7, §10 Q1); **D-I2** Create `isActive` = **Option A** (backend default true; no client field; §2 D4, §3.2, §6); **D-I7** seed drift = **Option B + seed fix** (fix seeder constants; NO backfill; §4.2, §8.2, §8.3, §9, §10 Q2). One narrow verification was performed for D-I1 (seeder `RequiresBalance` values for types 4–9, cited below). All other content unchanged; no source code, DTO, validator, service, mapping, controller, migration, or data was modified.
- **Four-agent documentation wave (2026-11-08, second update — documentation only):** new **§11** records the latest confirmed LeaveType rules (`RequiresBalance` automatic derivation, decimal precision, the Annual/Sick `MaximumDaysPerYear` ↔ `MaximumDaysPerRequest` two-way relationship, Emergency/Unpaid/Special field visibility, Special service duration source, Seeder → Leave Balance → Background dependency) and extends the unresolved register (§10 Q8–Q11). Where §11 conflicts with earlier cells (notably the D3 BE auto-calc wording and the `requiresBalance` client-field rows), **§11 is the current contract and the earlier text is preserved as historical record with explicit supersession pointers** — no historical decision record was deleted or rewritten. No code, DTO, validator, service, mapping, seeder, migration, build, test, lint, or git change was made in this wave.

---

## 1. Current behavior (verified, with references)

### 1.1 Endpoints & envelope
- Route `api/leave-policies`; GET list, GET {id}, POST, PUT {id}, DELETE {id}; `[Authorize(Policy = HRPermissions.LeavePolicy.View/Create/Update/Delete)]` — `Micro ERP/Controllers/EmployeeLeave/LeavePolicyController.cs:9,26,43,62,81,102`.
- Permission constants `HR.LeavePolicy.View/Create/Update/Delete` — `Application/Authorization/Permissions/HRPermissions.cs:89-95` (matches FE `permissions.ts:188-193`, per prior audit).
- Controller returns `Ok(result)` only when `result.Success`, else `BadRequest` (list/create/update/delete) or `NotFound` (get by id) — `LeavePolicyController.cs:35-37,54-56,73-75,94-96,113-115`.
- DELETE uses non-generic `Result` (no `data` field) — `LeavePolicyService.cs:145-166` returns `Result.Succeeded()`; shape `{success, message}` (`Application/Common/models/Result.cs:5-7`).
- All other endpoints return `Result<T>` = `{success, message, data, requiresConfirmation}` — `Application/Common/models/ResultT.cs:5-11`.
- List is a **plain array** in `data`, not paged — `LeavePolicyService.cs:25-35`.
- Enum JSON: `JsonStringEnumConverter` registered at `Micro ERP/Program.cs:371-377` (converter at :375-376); integer enum input is accepted (converter default `AllowIntegerValues = true`, per prior audit).

### 1.2 Service
- `GetAllAsync` returns all rows, no `IsActive`/type filter (global query filter covers only `IsDeleted`) — `LeavePolicyService.cs:28-30`; filter setup `MicroERP.Persistence/Context/ApplicationDbContext.cs:46-70`.
- `CreateAsync` enforces one policy per LeaveType via `AnyAsync(x => x.LeaveType == dto.LeaveType)` — `LeavePolicyService.cs:63-71`; mirrored by DB unique index `HasIndex("LeaveType").IsUnique()` — `MicroERP.Persistence/Migrations/ApplicationDbContextModelSnapshot.cs:2639-2640`.
- `UpdateAsync` (:102-141) applies only `DaysPerMonth`, `MaximumDaysPerYear`, `AllowNegativeBalance`, `MaxNegativeDays`, `RequiresBalance` when non-null (:116-133); **never touches `LeaveType` or `IsActive`**.
- `DeleteAsync` is a hard delete (`Remove`) — `LeavePolicyService.cs:159`.
- Create copies DTO 1:1 including `MaximumDaysPerYear` — `LeavePolicyService.cs:74-87`.

### 1.3 Mapping & response DTO
- `ToDto` (`Application/Common/Mappings/LeavePolicyMappings.cs:8-29`):
  - `LeaveTypeId = (int)policy.LeaveType` (:15) — numeric id IS projected.
  - `LeaveType = policy.LeaveType.ToString()` (:17) — **string** enum name.
  - `MaximumDaysPerYear = policy.MaximumDaysPerYear` (:21) — key is `maximumDaysPerYear` (camelCase on wire).
  - **Does NOT project `IsActive`** (:11-28).
- Response DTO fields: `id, leaveTypeId, leaveType(string), daysPerMonth, maximumDaysPerYear, allowNegativeBalance, maxNegativeDays, requiresBalance` — `Application/Features/Leaves/EmployeeLeaveBalances/DTOs/LeavePolicyDto.cs:5-25`. No `isActive`, no `leaveTypeName`.

### 1.4 Request DTOs & validators
- `CreateLeavePolicyDto`: `LeaveType LeaveType`, `decimal DaysPerMonth`, `int MaximumDaysPerYear`, `bool AllowNegativeBalance`, `int MaxNegativeDays`, `bool RequiresBalance` — all non-nullable — `Application/Features/Leaves/LeavePolicies/DTOs/CreateLeavePolicyDto.cs:7-22`.
- `UpdateLeavePolicyDto`: `DaysPerMonth?`, `MaximumDaysPerYear?`, `AllowNegativeBalance?`, `MaxNegativeDays?`, `RequiresBalance?` — **no `LeaveType`, no `IsActive`** — `.../DTOs/UpdateLeavePolicyDto.cs:7-19`.
- Create validator: `IsInEnum` on LeaveType (:11-13), `DaysPerMonth >= 0` (:16-18), `MaximumDaysPerYear >= 0` (:21-23), `MaxNegativeDays >= 0` (:26-28), cross-field `AllowNegativeBalance → MaxNegativeDays > 0` (:31-36) — `Validators/CreateLeavePolicyDtoValidator.cs`.
- Update validator: per-field `>= 0` guarded by `HasValue` (:11-32); cross-field `AllowNegativeBalance == true && MaxNegativeDays.HasValue → MaxNegativeDays > 0` (:35-40) — `Validators/UpdateLeavePolicyDtoValidator.cs`.
- Note: `IsInEnum` accepts `Unknown = 0` (0 is a defined member) — gap reported in §7.

### 1.5 Known FE↔BE contract gaps (prior audit, reused)
| Field | BE actual | FE expectation | Refs |
|---|---|---|---|
| `leaveType` | string enum name | number | BE `LeavePolicyMappings.cs:17`; FE `leavePolicy.types.ts:5,16` |
| `leaveTypeName` | absent | string | FE `leavePolicy.types.ts:6` |
| max days key | `maximumDaysPerYear` | `maxDaysPerYear` | BE `LeavePolicyDto.cs:16`; FE `leavePolicy.types.ts:8,18,27` |
| `isActive` | absent from response & Update DTO | boolean | FE `leavePolicy.types.ts:12,31`; BE `LeavePolicyDto.cs`, `UpdateLeavePolicyDto.cs` |
| `leaveTypeId` | present (int) | ignored by FE | BE `LeavePolicyDto.cs:8` |

Consequence (direct implication of the audited key mismatch): FE create payloads carrying `maxDaysPerYear` do not bind to BE `MaximumDaysPerYear` (name differs beyond case-insensitivity), so the stored value deserializes to `0`; FE reads of `policy.maxDaysPerYear` / `policy.isActive` off the response are `undefined`. This is stated as the motivation for freezing the wire keys below — full FE impact belongs to Agent 2.

---

## 2. Approved expected behavior (frozen decisions D1–D6, mapped)

| Decision | Representation in this contract |
|---|---|
| **D1** — Policy selects from EXISTING Leave Types; no LeaveType CRUD | Verified: `LeaveType` is a C# enum only — `Domin/Enums/LeaveType.cs:3-24`. No `DbSet<LeaveType>`, no `LeaveTypes` table, no `leave-types` route (searches returned zero hits). `LeavePolicy.LeaveType` is an enum property persisted as `int` column with unique index — entity `Domin/Entities/Policies/LeavePolicy.cs:8`; snapshot `.../ApplicationDbContextModelSnapshot.cs:2619-2620,2639-2640`. FE dropdown is built from its local enum const (no lookup API) — FE `CreateLeavePolicyPage.tsx:31-36`. |
| **D2** — Emergency and Special-classified types: manual `MaximumDaysPerYear`; `DaysPerMonth` NOT required unless backend constraints prove otherwise (Special = business classification per resolved **D-I1**; Emergency remains a separate type, not automatically Special) | Backend constraint FOUND: `DaysPerMonth` is non-nullable `decimal` in entity and `decimal(5,2)` NOT NULL in DB (§5.2). Seeder precedent uses `0` as the "not applicable" value for Emergency (`LeavePolicySeeder.cs:57`) and for all special-type policies (:75,93,111,129,147,165). **Conflict reported in §8.1** — not silently resolved. |
| **D3** — Annual + Sick: manual `DaysPerMonth`; `MaximumDaysPerYear` auto = DaysPerMonth × 12 | **No auto-calculation exists anywhere today** (§5.3). D3 is new behavior implemented in service layer only. Seed mismatch documented in §8.2. |
| **D4** — CRUD must support enable/disable (`IsActive`) persisting through BE and FE | Entity/DB already have `IsActive` (`Domin/Common/BaseEntity.cs:15`, default `true`; snapshot `:2613-2614`). Missing purely at DTO/mapping/service layer: add `isActive` to response DTO + mapping projection, add `isActive?` to Update DTO + service assignment. Create defaults `IsActive = true` via entity initializer (no FE field required) — **D-I2 RESOLVED (Option A): the Create DTO MUST NOT accept a client-supplied `isActive`; the backend always creates `IsActive = true`; the FE renders no Create-form IsActive field (only Update may change it).** No schema change (§8.3). |
| **D5** — Employee entitlement calculation already implemented from Leave Policy; do not modify | Read-only confirmation of read-points in §9. This spec changes only how policy field values are *produced/stored* (DTO contracts, auto-calc), never the fields' meaning or the calculation code. |
| **D6** — Type-dependent behavior table | Encoded in the validation matrix §7. **"Special" RESOLVED (D-I1): a business classification over existing identifiers — examples BereavementFirstDegree (7), BereavementSecondDegree (8), Marriage (9) — NOT an enum member; no new enum value will be added; Special-classified types must have `requiresBalance = false` (§4.1, §7).** Emergency (3) remains separate and is not automatically Special. Annual = 1, Sick = 2, Emergency = 3 verified (§4). |

---

## 3. Proposed DTO contracts (final)

Wire format: JSON, camelCase, `Result<T>` envelope `{success, message, data, requiresConfirmation}` for all endpoints except DELETE (`{success, message}`).

### 3.1 Response `LeavePolicyDto` (list + details + create/update echo)

```ts
interface LeavePolicyDto {
  id: number;                     // required — existing (LeavePolicyDto.cs:5)
  leaveTypeId: number;            // required — canonical NUMERIC LeaveType (0–9); existing (LeavePolicyDto.cs:8, mapping :15)
  leaveType: string;              // required — enum NAME (e.g. "Annual"); existing behavior retained (mapping :17)
  leaveTypeName: string;          // required — NEW: display name; equals enum name today (no localization source exists in BE;
                                  //           derived in mapping via LeaveType.ToString(), same value as leaveType until a name
                                  //           table is introduced — see §10 Q5)
  daysPerMonth: number;           // required — decimal(5,2) (LeavePolicyDto.cs:13)
  maximumDaysPerYear: number;     // required — CANONICAL key (entity/DB/validators all use MaximumDaysPerYear);
                                  //           FE adapts its maxDaysPerYear → maximumDaysPerYear (Agent 2 coordination)
  allowNegativeBalance: boolean;  // required — existing (LeavePolicyDto.cs:19)
  maxNegativeDays: number;        // required — existing (LeavePolicyDto.cs:22)
  requiresBalance: boolean;       // required — existing (LeavePolicyDto.cs:25)
  isActive: boolean;              // required — NEW: projected from entity BaseEntity.IsActive (D4)
}
```

Decisions & rationale:
- **`leaveType` stays string; `leaveTypeId` is the canonical number.** BE serializes enums as strings via `JsonStringEnumConverter` (`Program.cs:375-376`), and `ToString()` projection already exists (`LeavePolicyMappings.cs:17`). Sending a numeric `leaveType` would require DTO type changes with no benefit given `leaveTypeId` already carries the number. FE maps its numeric reads to `leaveTypeId`.
- **`maximumDaysPerYear` is the canonical wire key** (not `maxDaysPerYear`): it matches the entity property (`LeavePolicy.cs:12`), DB column (snapshot `:2625-2626`), both request DTOs, both validators, and the mapping (`LeavePolicyMappings.cs:21`). Renaming it on the wire would touch every BE artifact for zero domain gain; the FE has a single feature folder to adapt.
- **`leaveTypeName` added** to satisfy FE display expectations (`leavePolicy.types.ts:6`; consumed e.g. `LeavePoliciesPage.tsx:352`, `UpdateLeavePolicyPage.tsx:157`, `CreateLeaveBalancePage.tsx:66`).
- **`isActive` added** (D4) — column exists, projection does not.

### 3.2 Request `CreateLeavePolicyDto`

```ts
interface CreateLeavePolicyDto {
  leaveType: number | string;     // REQUIRED. Integer enum value (preferred; JsonStringEnumConverter accepts integers,
                                  //   Program.cs:371-377) or enum name. Must be a defined LeaveType member and NOT
                                  //   Unknown(0) — proposed hardening, see §7 matrix note.
  daysPerMonth?: number;          // See matrix §7.
                                  //   Annual/Sick: REQUIRED (manual, D6), >= 0, decimal(5,2).
                                  //   Emergency and Special-classified types (D-I1 examples: 7/8/9): OPTIONAL (D2) — when omitted, service stores 0
                                  //     (seeder precedent LeavePolicySeeder.cs:57); column stays NOT NULL (§8.1).
                                  //   Other types: optional, >= 0 when provided (current behavior retained; seeds use 0).
  maximumDaysPerYear?: number;    // See matrix §7.
                                  //   Emergency, Special-classified types (D-I1) and other non-D6 types: REQUIRED (manual, D2/D6), >= 0.
                                  //   Annual/Sick: AUTO — server ignores/overrides client value with
                                  //     round(DaysPerMonth × 12), MidpointRounding.AwayFromZero (D3; rounding convention
                                  //     matches LeaveBalanceGeneratorService.cs:97-100). Nullable so absence is detectable
                                  //     from 0 ("0 = no cap" is meaningful — EmployeeLeaveService.cs:449-451).
  allowNegativeBalance: boolean;  // REQUIRED (current non-nullable behavior, CreateLeavePolicyDto.cs:16)
  maxNegativeDays: number;        // REQUIRED, >= 0; MUST be > 0 when allowNegativeBalance = true (existing rule,
                                  //   CreateLeavePolicyDtoValidator.cs:31-36)
  requiresBalance: boolean;       // REQUIRED (current, CreateLeavePolicyDto.cs:22)
                                  //   MUST be false when leaveType is Special-classified — NEW validator rule (D-I1:
                                  //   examples BereavementFirst(7), BereavementSecond(8), Marriage(9); seeds already comply
                                  //   LeavePolicySeeder.cs:135,153,171). Reverse implication NOT enforced: requiresBalance
                                  //   = false does NOT make a type Special (Unpaid/Maternity/Paternity seeds are also false,
                                  //   :81,:99,:117, but are not Special-classified).
  // isActive NOT accepted on create — entity default true (BaseEntity.cs:15); enable/disable is an Update concern (D4).
  //   D-I2 RESOLVED (Option A): backend MUST NOT read or rely on a client-supplied isActive on create; the Create DTO
  //   does not declare the field and the FE never sends it.
}
```

Response: `200 Result<LeavePolicyDto>` on success, `400 Result` on validation/duplicate failure (`LeavePolicyController.cs:73-75`; duplicate message `LeavePolicyService.cs:70-71`).

> **Superseded in part by §11 (four-agent wave, 2026-11-08):** `requiresBalance` is **no longer a client-supplied field** — it is derived server-side from `LeaveType` (§11.1), so the `requiresBalance` line above is historical. For Annual/Sick the confirmed input model is the two-field `MaximumDaysPerYear` ↔ `MaximumDaysPerRequest` pair where **the backend does not recalculate either value and instead validates their relationship** (§11.2) — this is in tension with the D3 auto-calc wording in this §3.2; the tension is **recorded unresolved in §10 Q11**, not silently resolved.

### 3.3 Request `UpdateLeavePolicyDto`

```ts
interface UpdateLeavePolicyDto {
  daysPerMonth?: number;          // >= 0 when provided. Manual input for Annual/Sick (D6); optional for
                                  //   Emergency / Special-classified types (D2, D-I1). For Annual/Sick, providing it triggers server-side
                                  //   recomputation of maximumDaysPerYear = round(DaysPerMonth × 12) (D3).
  maximumDaysPerYear?: number;    // >= 0 when provided.
                                  //   Manual types: applied as-is.
                                  //   Annual/Sick: IGNORED (auto-derived from daysPerMonth per D3); if daysPerMonth
                                  //     is not sent, stored maximumDaysPerYear is left unchanged.
  allowNegativeBalance?: boolean; // partial update (current, UpdateLeavePolicyDto.cs:13)
  maxNegativeDays?: number;       // >= 0 when provided; > 0 required when allowNegativeBalance == true
                                  //   (existing rule UpdateLeavePolicyDtoValidator.cs:35-40)
  requiresBalance?: boolean;      // partial update (current, UpdateLeavePolicyDto.cs:19)
                                  //   REJECT true for a Special-classified stored type (D-I1 rule; type-dependent checks
                                  //   use the STORED entity's LeaveType, already loaded at LeavePolicyService.cs:105-108;
                                  //   seeds for 7/8/9 are false — LeavePolicySeeder.cs:135,153,171).
  isActive?: boolean;             // NEW (D4) — service assigns policy.IsActive when HasValue; persists to existing
                                  //   bit column; returned in subsequent responses. This is the enable/disable switch.
  // leaveType: EXCLUDED — deliberately NOT part of Update contract.
  //   Justification: (a) DB unique index on LeaveType makes retyping conflict-prone (snapshot :2639-2640);
  //   (b) current service never mutates it (LeavePolicyService.cs:102-141); (c) no frozen decision requires
  //   retyping an existing policy; (d) entitlement/leave requests resolve policy BY LeaveType
  //   (EmployeeLeaveService.cs:163-166, LeaveBalanceGeneratorService.cs:61) — changing type would orphan
  //   existing balances/requests against D5. Type-dependent validation uses the STORED entity's LeaveType
  //   (already loaded at LeavePolicyService.cs:105-108).
  //   FE currently declares optional leaveType in Update (leavePolicy.types.ts:25) — must be dropped (Agent 2).
}
```

Response: `200 Result<LeavePolicyDto>` / `400` / `404` (not found, `LeavePolicyService.cs:111-113`).

> **Superseded in part by §11 (four-agent wave, 2026-11-08):** `requiresBalance` on Update is likewise **not client-editable** (auto-derived, §11.1); `maxNegativeDays` gains the confirmed consistency rule — it **must be zero whenever `allowNegativeBalance` is false**, and the backend must enforce this rather than rely on frontend behavior (§11.7). The D-I10(b) hardening sub-question stays open (§10 Q6) and is not decided by §11.7.

### 3.4 Delete
- `DELETE /leave-policies/{id}` → `200 {success, message}` or `400 {success, message}` (not-found goes through `BadRequest`, `LeavePolicyController.cs:113-115`). No `data` — FE already types it `ApiResult<null>` (`leavePolicyApi.ts:48-55`). Hard delete (`LeavePolicyService.cs:159`) — unchanged.

---

## 4. LeaveType source verification (identifiers — verified only)

Source: `Domin/Enums/LeaveType.cs:3-24` (single source of truth; enum-only, no table/lookup — §2/D1).

| Identifier | Value | Notes |
|---|---|---|
| `Unknown` | 0 | Sentinel; excluded from FE policy dropdown (`CreateLeavePolicyPage.tsx:32`); no seeded policy; **currently passes `IsInEnum`** (§7 gap) |
| `Annual` | 1 | D6 row "Annual" ✓ |
| `Sick` | 2 | D6 row "Sick" ✓ |
| `Emergency` | 3 | D6/D2 row "Emergency" ✓ |
| `Unpaid` | 4 | Not covered by D6 — current behavior retained |
| `Maternity` | 5 | Not covered by D6 — current behavior retained (also a `SpecialLeaveType`, §4.1) |
| `Paternity` | 6 | ditto |
| `BereavementFirstDegree` | 7 | ditto |
| `BereavementSecondDegree` | 8 | ditto |
| `Marriage` | 9 | ditto |
| **`Special`** | **— DOES NOT EXIST (and must NOT be added)** | Business classification over existing members — **D-I1 RESOLVED**, see §4.1 |

FE numeric map matches exactly (0–9): FE `src/features/leave/types/leave.types.ts:11-22` — prior-audit "FE claims 0-9" **verified as identical** to BE.

### 4.1 "Special" — business classification (D-I1 RESOLVED 2026-11-08; NOT a LeaveType — do not invent)
- `LeaveCategory.Special = 2` — `Domin/Enums/LeaveCategory.cs:3-7`; used only for leave-attachment categorization (`LeaveAttachmentsController.cs:92`, `LeaveAttachmentService.cs:401,422,448`). Not a policy selector.
- `SpecialLeaveType` enum (`Maternity=5, Paternity=6, BereavementFirstDegree=7, BereavementSecondDegree=8, Marriage=9`) — `Domin/Enums/SpecialLeaveType.cs:3-14`; drives the separate `EmployeeSpecialLeave` feature (`Domin/Entities/EmployeeLeaves/EmployeeSpecialLeave.cs:14`), which DOES read LeavePolicy (`EmployeeSpecialLeaveService.cs:64,117-130`).
- Seeded policies for those types all use `DaysPerMonth = 0` + manual `MaximumDaysPerYear` (`LeavePolicySeeder.cs:93/60, 111/109, 129/127, 147/145, 165/163`) — behaviorally similar to D6's "Special" row, but **this is an observation, not an identifier mapping**. Superseded by the D-I1 resolution below (Special = classification; these seeds' behavior matches the classification's D2 treatment).

**Resolution (product decision D-I1, 2026-11-08):**
- `Special` is a **business classification**, not a `LeaveType` enum member. **No new enum value may be added.**
- Every leave type classified as Special must have `RequiresBalance = false` — NEW Create/Update validator rule; seeds already comply (`LeavePolicySeeder.cs:135` BereavementFirst, `:153` BereavementSecond, `:171` Marriage).
- Classification examples: `BereavementFirstDegree` (7), `BereavementSecondDegree` (8), `Marriage` (9). These receive the D2/D6 "Special" treatment (daysPerMonth optional → 0, maximumDaysPerYear manual).
- `Emergency` (3) remains a **separate** type and is **not** automatically Special (its seed has `RequiresBalance = true`, `LeavePolicySeeder.cs:63` — consistent).
- **No reverse inference:** `RequiresBalance = false` does NOT imply Special — Unpaid (4), Maternity (5), Paternity (6) seeds are also false (`:81, :99, :117`) but are not Special-classified.
- Residual: the decision names three examples; full classification membership beyond {7, 8, 9} is unspecified — implementation must not widen the set without product confirmation (tracked as residual of §10 Q1).
- **Membership CONFIRMED (four-agent wave, 2026-11-08 — supersedes the residual above):** the Special classification is exactly `Maternity` (5), `Paternity` (6), `BereavementFirstDegree` (7), `BereavementSecondDegree` (8), `Marriage` (9). `Unpaid` (4) remains **not** Special-classified despite `RequiresBalance = false` (reverse inference still forbidden). All confirmed Special types must have `RequiresBalance = false` (§11.1 mapping).

### 4.2 How existing policies are seeded (evidence for D2/D3)
`MicroERP.Persistence/Seed/LeavePolicySeeder.cs` — one row per type, Ids −1..−9:
- Annual: `DaysPerMonth = 2.5`, `MaximumDaysPerYear = 30` (:17-21) → 2.5×12 = 30 ✓ consistent with D3.
- Sick: `DaysPerMonth = 2`, `MaximumDaysPerYear = 22` (:35-39) → 2×12 = 24 ≠ 22 ✗ **inconsistent with D3 formula** (§8.2) — **seed fix APPROVED (D-I7): seeder constant 22 → 24 in a future implementation wave; NO backfill of existing rows** (§8.2, §10 Q2).
- Emergency: `DaysPerMonth = 0`, `MaximumDaysPerYear = 10` (:53-57) — 0-as-not-required precedent (§8.1).
- Unpaid/Maternity/Paternity/Bereavement×2/Marriage: `DaysPerMonth = 0`, manual `MaximumDaysPerYear` (:71-171).

---

## 5. Targeted verifications for unanswered contract questions

### 5.1 Entity shape
`Domin/Entities/Policies/LeavePolicy.cs:6-18` (extends `BaseEntity`):
`LeaveType LeaveType` (:8, enum), `decimal DaysPerMonth` (:10, **non-nullable**), `int MaximumDaysPerYear` (:12, non-nullable), `bool AllowNegativeBalance` (:13), `int MaxNegativeDays` (:15), `bool RequiresBalance` (:17). `IsActive` inherited from `Domin/Common/BaseEntity.cs:15` (`bool IsActive { get; set; } = true`).

### 5.2 Nullability in DB (evidence for D2)
Snapshot `ApplicationDbContextModelSnapshot.cs:2592-2642`:
- `DaysPerMonth` → `decimal(5,2)` (:2609-2611) — non-nullable CLR type ⇒ **NOT NULL column**.
- `MaximumDaysPerYear` → `int` (:2625-2626) — NOT NULL.
- `IsActive` → `bit` (:2613-2614) — NOT NULL, **already exists**.
- `LeaveType` → `int` (:2619-2620), unique index (:2639-2640), table `LeavePolicies` (:2642).
- No `LeaveTypeId` FK column — the enum IS the column.

**Conclusion:** `DaysPerMonth` cannot store NULL. "Not required" for Emergency / Special-classified types must mean *optional in the request with 0 stored*, or a schema change (see §8.1).

### 5.3 Existing auto-calculation of MaximumDaysPerYear — NONE
- Searched backend for `* 12` / `DaysPerMonth *` / `MaximumDaysPerYear =` derivations: the only `MaximumDaysPerYear =` assignments copy DTO values (`LeavePolicyService.cs:80,121`) or seeder constants (`LeavePolicySeeder.cs`); the only `* 12` hits are payroll date math (`EmployeeLoanService.cs:31,177`) — unrelated.
- `LeaveBalanceGeneratorService.cs:99` computes `remainingMonths * policy.DaysPerMonth` but that is **entitlement generation (D5)**, not policy auto-calc.
- **D3 auto-calc does not exist today — it is net-new service logic (no schema impact).**

---

## 6. Per-field expected behavior spec (current → expected)

| Field | Current BE | Expected (per decisions) |
|---|---|---|
| `LeaveType` (entity/enum) | Enum on entity; int column; unique per policy; never updated (`LeavePolicyService.cs:102-141`) | Unchanged. Selected on Create only from existing enum members (D1). Excluded from Update (§3.3). |
| `leaveTypeId` (response) | Projected as `(int)` (`LeavePolicyMappings.cs:15`) | Unchanged — canonical numeric identifier for FE. |
| `leaveType` (response) | String enum name (`LeavePolicyMappings.cs:17`) | Unchanged (string retained); FE uses `leaveTypeId` for numeric logic. |
| `leaveTypeName` (response) | Absent | **Add** — string, derived from enum name; FE display fallback. |
| `DaysPerMonth` | Create: non-nullable `decimal >= 0`; Update: `decimal? >= 0`; stored as-is; never derived | Create: nullable per matrix §7 (Annual/Sick required manual; Emergency/Special-classified optional → 0, D-I1). Update: optional, manual for Annual/Sick. Entity/DB unchanged (0 sentinel). |
| `MaximumDaysPerYear` | Create: non-nullable `int >= 0` copied verbatim (:80); Update: `int?` copied verbatim (:120-121); **no auto-calc anywhere** | **Annual/Sick: AUTO** = `round(DaysPerMonth × 12, AwayFromZero)` computed in service on Create and on Update-when-daysPerMonth-sent; client value ignored for these types. **Emergency / Special-classified / other: MANUAL** (required on Create; Special-classified = D-I1 examples 7/8/9). Wire key remains `maximumDaysPerYear`. |
| `IsActive` | Entity+DB exist (`BaseEntity.cs:15`); never set by service; not in any DTO; not filtered in queries | **Response: project it. Update: accept `isActive?` and persist (D4).** Create: defaults true — **D-I2 RESOLVED (Option A): Create DTO must NOT accept a client-supplied `isActive`; backend always creates `IsActive = true`; FE renders no Create-form field (Update only).** List continues to include inactive rows (FE shows status; no server-side filtering decision was frozen — see §10 Q3). |
| `AllowNegativeBalance` | Create non-nullable bool; Update `bool?`; consumed at `EmployeeLeaveService.cs:428-429` | Unchanged (wire + rules). |
| `MaxNegativeDays` | `int >= 0`; cross-field `> 0` when negative allowed (Create :31-36, Update :35-40); consumed `EmployeeLeaveService.cs:428-429` | Unchanged (wire + rules); gap when Update omits `maxNegativeDays` while setting `allowNegativeBalance=true` is reported in §7. |
| `RequiresBalance` | Create non-nullable; Update `bool?`; gates entitlement generation `LeaveBalanceGeneratorService.cs:51` | Wire + gating unchanged; **NEW rule (D-I1): MUST be `false` for Special-classified types (7/8/9) on Create and Update — seeds already comply; reverse implication (false ⇒ Special) NOT enforced.** |

---

## 7. Validation matrix (LeaveType × field, + cross-field)

Legend: **R** = required in request, **O** = optional, **M** = manual input, **A** = automatic (server-derived; client value ignored), **—** = not applicable.

> **Superseded in part by §11 (four-agent wave, 2026-11-08):** the `requiresBalance` column below (client R/O) is historical — `RequiresBalance` is now **automatic per LeaveType and not user-editable on Create or Update** (§11.1 mapping). For Annual/Sick, the confirmed field model is `MaximumDaysPerYear` + `MaximumDaysPerRequest` (two-way, §11.2) rather than the `daysPerMonth`-driven input described in earlier rows; `DaysPerMonth`'s fate under the new model is **unaddressed — recorded as §10 Q11**. Emergency/Unpaid/Special field visibility in §11.4–§11.6 supersedes any contrary reading of the rows below.

| LeaveType | daysPerMonth | maximumDaysPerYear | leaveType | allowNegativeBalance | maxNegativeDays | requiresBalance | isActive (Update only) |
|---|---|---|---|---|---|---|---|
| **Annual (1)** | **R / M** (D6), `>= 0` | **A** (D3: `round(daysPerMonth × 12, AwayFromZero)`); client value ignored | R (Create), excluded (Update) | R (Create) / O (Update) | R / O; `>= 0`; `> 0` if allowNegativeBalance | R / O | O (D4) |
| **Sick (2)** | **R / M** (D6), `>= 0` | **A** (D3, same formula) | ditto | ditto | ditto | ditto | O |
| **Emergency (3)** | **O** (D2; omitted → stored `0`) | **R / M** (D2), `>= 0` | ditto | ditto | ditto | ditto | O |
| **Special-classified** — BereavementFirstDegree(7), BereavementSecondDegree(8), Marriage(9) (D-I1 examples) | **O** (D2/D6 treatment; omitted → stored `0`) | **R / M** (manual), `>= 0` | R (Create), excluded (Update) | R (Create) / O (Update) | R / O; `>= 0`; `> 0` if allowNegativeBalance | **MUST be `false`** (D-I1; seeds `LeavePolicySeeder.cs:135,153,171`) | O |
| **Other types** — Unpaid(4), Maternity(5), Paternity(6) | O, `>= 0` (current behavior; seeds use 0 — `LeavePolicySeeder.cs:75,93,111`) | **R / M** (current behavior; manual values seeded :73,91,109). D6 does not cover these — retain current, flagged §10 Q4 | ditto | ditto | ditto | R / O (seeds false — `:81,99,117` — but **NOT** Special-classified; no reverse inference, D-I1) | O |

**Cross-field rules (all types):**
1. `allowNegativeBalance = true` ⇒ `maxNegativeDays > 0` — Create `CreateLeavePolicyDtoValidator.cs:31-36`; Update `UpdateLeavePolicyDtoValidator.cs:35-40`. **Existing gap (reported, not silently fixed):** the Update rule only fires when `maxNegativeDays` is also present; sending `allowNegativeBalance: true` alone with a stored `maxNegativeDays = 0` passes validation. Hardening belongs to implementation planning (§10 Q6).
2. `leaveType` must be a defined enum member (`IsInEnum`, Create validator :11-13). **Gap (reported):** `Unknown = 0` passes `IsInEnum` because it is a defined member; FE excludes it (`CreateLeavePolicyPage.tsx:32`) and no policy is seeded for it. Recommended hardening: reject `Unknown` on Create (§10 Q6).
3. Duplicate `leaveType` on Create ⇒ failure `"A leave policy for this leave type already exists."` (`LeavePolicyService.cs:63-71`) + DB unique index (snapshot `:2639-2640`).
4. All numeric fields `>= 0` (existing per-field rules, both validators).
5. Annual/Sick: `maximumDaysPerYear` validation rule is superseded by auto-derivation — validator should skip/ignore the client value for these types (server-authoritative).
6. **Classification rule (D-I1):** if `leaveType` is Special-classified (examples 7/8/9), `requiresBalance` MUST be `false` on Create and on Update — NEW validator rule; seeds already comply. The converse is NOT enforced (`requiresBalance = false` does not classify a type as Special).

---

## 8. Conflict reports (frozen decisions vs. existing backend)

### 8.1 D2 conflict — `DaysPerMonth` NOT NULL vs. "not required"
- **Requirement (D2):** Emergency and Special-classified types (D-I1: examples 7/8/9): `DaysPerMonth` not required.
- **Backend constraint (evidence):** entity `decimal DaysPerMonth` non-nullable (`LeavePolicy.cs:10`); DB `decimal(5,2)` NOT NULL (snapshot `:2609-2611`); current Create DTO property non-nullable (`CreateLeavePolicyDto.cs:10`).
- **Established workaround in repo:** seeder stores `0` for Emergency and all special-type policies (`LeavePolicySeeder.cs:57,75,93,111,129,147,165`).
- **Contract resolution proposed (no schema change):** make `daysPerMonth` optional in Create/Update DTOs for Emergency and Special-classified types (D-I1); service defaults `null → 0`. Column remains NOT NULL with `0` as the sentinel meaning "not applicable" (also consistent with `LeaveBalanceGeneratorService.cs:94-100`, which only uses `DaysPerMonth` for Annual/Sick).
- **Alternative requiring a migration (not chosen):** make the column nullable — rejected because D2 only demands the *request field* be optional, and `0` already encodes the semantics everywhere in the codebase.

### 8.2 D3 conflict — auto-calc does not exist; seed values inconsistent with formula
- **Requirement (D3):** Annual/Sick `MaximumDaysPerYear` = `DaysPerMonth × 12`, automatic.
- **Evidence of absence:** §5.3 — no derivation exists in any LeavePolicy code path; Create/Update copy client values verbatim (`LeavePolicyService.cs:80,121`).
- **Seed inconsistency (reported; RESOLVED by D-I7 2026-11-08):** seeded Sick policy is `DaysPerMonth = 2` with `MaximumDaysPerYear = 22` (`LeavePolicySeeder.cs:35-39`), but `2 × 12 = 24`. Annual seed is consistent (2.5 × 12 = 30, `:17-21`). **Resolution — Option B + seed fix:** correct the seeder constant so Sick `MaximumDaysPerYear = DaysPerMonth × 12` (22 → 24) as a seeder *code* change in a future implementation wave; **do NOT backfill or modify any existing database record** — existing policies retain their persisted values; no employee-balance, entitlement, or historical records may be changed. Applying D3 on a subsequent admin edit of the Sick policy rewrites 22 → 24 as normal CRUD (not a data migration); that cap is consumed at `LeaveBalanceGeneratorService.cs:115-118` (D5 code untouched). New policies follow the backend auto-calc rule. No data modification was performed in this specification phase.
- **No schema impact:** auto-calc writes the existing `int` column (§8.3).

### 8.3 Migration necessity conclusion — **NO MIGRATION REQUIRED for this spec**
Evidence per change:
| Spec change | Schema needed? | Evidence |
|---|---|---|
| `isActive` in response | No — column exists | `BaseEntity.cs:15`; snapshot `:2613-2614` |
| `isActive?` in Update + service persist | No — existing column | ditto |
| `leaveTypeName` in response | No — derived in mapping (same as `ToString()` today) | `LeavePolicyMappings.cs:17` |
| Optional `daysPerMonth` (D2) | No — DTO nullability only; column stays NOT NULL; service defaults 0 (seeder precedent) | `LeavePolicy.cs:10`; `LeavePolicySeeder.cs:57` |
| Auto-calc `maximumDaysPerYear` (D3) | No — computed into existing `int` column | snapshot `:2625-2626`; §5.3 |
| Wire key `maximumDaysPerYear` retained | No | already the DTO/JSON key |
| Excluding `leaveType` from Update | No | no behavior change |
| Seed correction Sick 22 → 24 (D-I7) | **No** — seeder code constant only; NOT a schema change and NOT a data migration/backfill (existing rows untouched) | `LeavePolicySeeder.cs:35-39`; decision D-I7 |
The only change that *could* justify a migration is making `DaysPerMonth` truly nullable — explicitly not required by D2 as written (§8.1). DTO-only changes need no migration: **confirmed for this spec.**

---

## 9. D5 — Entitlement non-regression pointers (read-only; DO NOT MODIFY)

Where entitlement/leave logic reads Leave Policy fields — any change to field *meaning*, key names on the entity, or lookup semantics would break these:

| Consumer | File:line | Fields read |
|---|---|---|
| Balance generation (all policies loaded) | `Application/Features/Leaves/EmployeeLeaveBalances/Services/LeaveBalanceGeneratorService.cs:43-45` | loads `LeavePolicies` (no IsActive filter) |
| — gate on `RequiresBalance` | `LeaveBalanceGeneratorService.cs:51` | `RequiresBalance` |
| — match balance row by type | `LeaveBalanceGeneratorService.cs:61` | `LeaveType` |
| — existing-employee annual entitlement | `LeaveBalanceGeneratorService.cs:78-79` | `MaximumDaysPerYear` |
| — mid-year hire proration (Annual/Sick only) | `LeaveBalanceGeneratorService.cs:94-100` | `LeaveType`, `DaysPerMonth` |
| — mid-year hire (other types) | `LeaveBalanceGeneratorService.cs:104-109` | `MaximumDaysPerYear` |
| — cap enforcement | `LeaveBalanceGeneratorService.cs:115-118` | `MaximumDaysPerYear` |
| Leave request: policy resolution | `Application/Features/Leaves/EmployeeLeaves/Services/EmployeeLeaveService.cs:163-166` | `LeaveType` (lookup key) |
| — negative-balance allowance | `EmployeeLeaveService.cs:428-429` | `AllowNegativeBalance`, `MaxNegativeDays` |
| — max-days cap (non-balance types) | `EmployeeLeaveService.cs:449-455` | `RequiresBalance`, `MaximumDaysPerYear` (note `> 0` guard ⇒ 0 = no cap) |
| Special-leave period calc | `Application/Features/Leaves/EmployeeSpecialLeaves/Services/EmployeeSpecialLeaveService.cs:64,117-130` | policy lookup by `LeaveType`; `MaximumDaysPerYear` |

**Regression rule for implementation:** entity property names, column names, and the semantics of `DaysPerMonth`, `MaximumDaysPerYear`, `RequiresBalance`, `AllowNegativeBalance`, `MaxNegativeDays`, and `LeaveType` must remain identical. This spec changes only DTO wire contracts and *how* `MaximumDaysPerYear` is computed for Annual/Sick at write time — the calculation code above is untouched. The D-I7 seed fix touches only `LeavePolicySeeder.cs` (seed constants) — not a D5 consumer, not balances, not historical rows.

---

## 10. Questions — Q1/Q2/Q3/Q5 RESOLVED (D-I1, D-I7, D-I8, D-I3); Q4, Q6, Q7 + new Q8–Q11 remain open

1. **Q1 — RESOLVED (D-I1, 2026-11-08):** "Special" is a **business classification** over existing `LeaveType` members — examples `BereavementFirstDegree` (7), `BereavementSecondDegree` (8), `Marriage` (9). No new enum member may be added (option (b) rejected; option (a) adopted as classification). Special-classified types must have `requiresBalance = false` (new validator rule, §7 rule 6); `Emergency` (3) is separate and not automatically Special; the reverse implication (`requiresBalance = false` ⇒ Special) is NOT valid (Unpaid/Maternity/Paternity are false but unclassified — §4.1). **Residual:** the decision names three examples; full membership beyond {7, 8, 9} is unspecified — implementation must not widen the set without product confirmation.
2. **Q2 — RESOLVED (D-I7, Option B + seed fix, 2026-11-08):** correct the seeder constant so seeded Sick `MaximumDaysPerYear = DaysPerMonth × 12` (22 → 24) — a seeder *code* change for a future implementation wave; **no backfill or modification of existing database records**; existing policies retain their persisted values; no employee-balance/entitlement/historical records change; new policies follow the D3 backend auto-calc rule. A later admin edit of the Sick policy applies D3 as normal CRUD (22 → 24), changing the entitlement cap consumed at `LeaveBalanceGeneratorService.cs:115-118` only for that explicitly saved policy.
3. **Q3 — RESOLVED (D-I8, Option A, four-agent wave 2026-11-08; question text preserved):** original question — `IsActive` consumption semantics (touches D5 scope): D4 requires persistence only, but neither balance generation (`LeaveBalanceGeneratorService.cs:43-45`) nor leave-request policy lookup (`EmployeeLeaveService.cs:163-166`) filters on `IsActive`. Should disabling a policy suppress new entitlements/requests? **Resolution (Option A):** when `IsActive = false` — prevent new entitlements under the inactive policy; prevent new leave requests associated with it; do NOT delete/reset existing balances; do NOT modify previously earned entitlements; do NOT automatically cancel pending/approved requests; do NOT modify historical records; reactivation resumes normal behavior without duplicating entitlements. **Implementation implication (not executed):** the D5 read-points above will gain `IsActive` gating — recorded for a future wave, no code changed now.
4. **Q4 — Types outside D6 (Unpaid, Maternity, Paternity, Bereavement×2, Marriage):** frozen decisions are silent; this spec retains current behavior (manual `MaximumDaysPerYear`, optional `DaysPerMonth`). Confirm or extend D6. **Still open** (D-I9) — note: Maternity/Paternity/Bereavement×2/Marriage are now confirmed Special-classified (§4.1/§11.6), which narrows the open question to Unpaid(4) and the D6 text itself.
5. **Q5 — RESOLVED (D-I3, Option A, four-agent wave 2026-11-08; question text preserved):** original question — BE has no leave-type name/localization table; spec derives it from the enum name (identical to `leaveType` string today). If localized/pretty names are required, that is net-new scope (possibly a lookup — which would touch D1's "no LeaveType CRUD" boundary). **Resolution (Option A):** `leaveTypeName` remains derived from the LeaveType enum name by default; **no** translated display names, **no** localization tables, **no** expanded naming scope; existing Backend/Frontend adapter behavior preserved. The localization residual is closed.
6. **Q6 — Reported hardening items (not frozen decisions):** (a) reject `Unknown(0)` on Create; (b) Update cross-field rule gap when `allowNegativeBalance:true` is sent without `maxNegativeDays`. Both are validator-only; confirm before implementation. **Still open (D-I10) — NOT decided by this wave.**
7. **Q7 — FE adaptation coordination (for Agent 2):** FE must switch numeric reads to `leaveTypeId`, rename `maxDaysPerYear` → `maximumDaysPerYear` in types/schemas/pages, add `leaveTypeName`/`isActive` consumption, and drop optional `leaveType` from its Update type (`leavePolicy.types.ts:25`). Status unchanged (coordination note).
8. **Q8 — Annual/Sick decimal rounding (NEW, four-agent wave):** both `MaximumDaysPerYear` and `MaximumDaysPerRequest` support a maximum of two decimal places, but some divisions by 12 produce more than two decimal places (explicit example given: `28 / 12`). **No rounding rule was approved.** Do not invent one — requires user clarification before implementation.
9. **Q9 — Emergency initial balance (NEW, four-agent wave):** `RequiresBalance = true` automatically for Emergency (§11.4), yet no `MaximumDaysPerYear` and no `MaximumDaysPerRequest` appear for Emergency. **How the initial balance is determined is unclarified** — record only; do not invent an alternative annual balance field.
10. **Q10 — Unpaid annual cap conflict (NEW, four-agent wave):** earlier user statement "Unpaid has no balance but has an annual cap" versus later explicit confirmation "No `MaximumDaysPerYear` for Unpaid; no `MaximumDaysPerRequest` for Unpaid." **Potentially inconsistent — do not silently decide** whether a cap exists via another field or mechanism; requires product/contract clarification.
11. **Q11 — `DaysPerMonth` and the D3 BE auto-calc under the new two-field model (NEW, four-agent wave):** the latest confirmed Annual/Sick model uses `MaximumDaysPerYear` ↔ `MaximumDaysPerRequest` with FE computation and **backend non-recalculation + relationship validation** (§11.2), while this spec's §3.2/§6 and the historical D3 wording specify `DaysPerMonth` input with backend `round(DPM × 12)` auto-calc. The latest rules do not mention `DaysPerMonth` or cancel the earlier service task explicitly. **Recorded as a conflict requiring clarification — not resolved here; no historical text deleted.**

---

## 11. Confirmed LeaveType rules — four-agent documentation wave (2026-11-08; documentation only)

Current contract for backend behavior. Supersession pointers mark earlier cells that this section overrides; historical text above is preserved intentionally. Terminology is identical across Agent-1/Agent-2/Agent-3/TODO.

### 11.1 `RequiresBalance` automatic derivation (backend authoritative)

The backend determines `RequiresBalance` from `LeaveType`; the field is **not manually editable on Create or Update** (frontend may *display* the derived value; it must never send a controlling value):

| LeaveType | RequiresBalance |
|---|---|
| Annual | true |
| Sick | true |
| Emergency | true |
| Unpaid | false |
| BereavementFirst (`BereavementFirstDegree`, 7) | false |
| BereavementSecond (`BereavementSecondDegree`, 8) | false |
| Marriage (9) | false |
| Maternity (5) | false |
| Paternity (6) | false |

- Seeder evidence already matches this map (`LeavePolicySeeder.cs:27,45,63` true; `:81,99,117,135,153,171` false — verified line-by-line this wave).
- Supersedes: §3.2/§3.3 `requiresBalance` client-field lines, §6 `RequiresBalance` row, §7 `requiresBalance` column (all preserved as history).
- Consistent with D-I1: every Special-classified type is `false`; Unpaid is `false` but **not** Special (no reverse inference).

### 11.2 Annual/Sick — the two limit fields and their two-way relationship

Fields: `MaximumDaysPerYear` and `MaximumDaysPerRequest`.

- User selects ONE field; it is editable. The other is calculated, **displayed, disabled, and synchronized before saving**.
- If user selects `MaximumDaysPerYear`: `MaximumDaysPerRequest = MaximumDaysPerYear / 12`.
- If user selects `MaximumDaysPerRequest`: `MaximumDaysPerYear = MaximumDaysPerRequest × 12`.
- Example: `30 / 12 = 2.50`.
- **Frontend sends both values.**
- **Backend does NOT recalculate either value.** Backend **validates the relationship** between both values and **rejects inconsistent values**.
- `RequiresBalance = true` automatically; users cannot control it.
- Displayed for Annual and Sick: `MaximumDaysPerYear`, `MaximumDaysPerRequest`, `AllowNegativeBalance`, `MaxNegativeDays` (conditionally).
- **Recorded tension (unresolved, §10 Q11):** this differs from the historical D3/§3.2/§6 wording (manual `DaysPerMonth`, backend `round(DPM × 12)` auto-calc). Not resolved here; no historical text removed.

### 11.3 Decimal precision and value rules (both Annual/Sick limit fields)

- Maximum **two decimal places** on both fields.
- Values are **not** restricted to multiples of 12.
- **Zero is allowed.** Negative values are **not allowed**.
- Both fields are **required when displayed, even when the value is zero**.
- **UNRESOLVED (§10 Q8):** divisions by 12 that exceed two decimal places (e.g. `28 / 12`) have **no approved rounding rule** — do not invent one.

### 11.4 Emergency

- `RequiresBalance = true` automatically (§11.1).
- Does **NOT** display: `MaximumDaysPerYear`, `MaximumDaysPerRequest`, `AllowNegativeBalance`, `MaxNegativeDays`.
- `RequiresBalance` not manually editable.
- **Do not invent an alternative annual balance field.**
- **UNRESOLVED (§10 Q9):** how Emergency's initial balance is determined given `RequiresBalance = true` and no visible limit fields — contract/implementation question for later clarification.

### 11.5 Unpaid

- `RequiresBalance = false` automatically (§11.1).
- Does **NOT** display: `MaximumDaysPerYear`, `MaximumDaysPerRequest`, `AllowNegativeBalance`, `MaxNegativeDays`.
- `RequiresBalance` not manually editable.
- **UNRESOLVED (§10 Q10):** conflicting prior statements — "Unpaid has no balance but has an annual cap" vs. confirmed "No `MaximumDaysPerYear` for Unpaid; no `MaximumDaysPerRequest` for Unpaid." Do **not** infer an alternative field or mechanism.

### 11.6 Special (membership confirmed: Maternity, Paternity, BereavementFirst, BereavementSecond, Marriage)

- `RequiresBalance = false` automatically (§11.1).
- Shows **only** `MaximumDaysPerRequest`. Does **NOT** show `MaximumDaysPerYear`, `AllowNegativeBalance`, `MaxNegativeDays`.
- Each Special LeaveType has its **own independent** `MaximumDaysPerRequest`.
- Value: editable in the policy UI; **positive integer or zero**; **no decimals**; **required when displayed, including when zero**.
- **Special service rule (confirmed):** the Special leave service must use `MaximumDaysPerRequest` (not `MaximumDaysPerYear`) to determine and validate the maximum duration of each Special leave request; **no annual cumulative cap** for Special types; `MaximumDaysPerYear` must not be used as the Special request-duration source.
- **Verified current-code fact (read-only):** `EmployeeSpecialLeaveService.cs:64,117-130` currently resolves the policy and reads `MaximumDaysPerYear` — the confirmed rule is an **intended change for a future wave**; no code modified now.
- Supersedes part of §4.1's earlier {7,8,9} example set — membership now confirmed as {5,6,7,8,9} (see §4.1 confirmation line).

### 11.7 Negative balance rules (Annual and Sick only)

- `AllowNegativeBalance`: appears **only** for Annual and Sick; **never** for Emergency, Unpaid, or Special.
- `MaxNegativeDays`: appears **only when `AllowNegativeBalance = true`**; hidden when false/not selected; **must be set to zero** when the option is false or not selected (clear the old value on true→false — do not hide while retaining a stale positive value).
- When enabled: field visible and editable; **zero allowed**; positive allowed; **negative rejected**.
- **Backend must enforce this consistency**, not rely solely on frontend behavior.
- Does **not** decide D-I10(b) (§10 Q6 remains open).

### 11.8 Required fields and zero values

For every limit field displayed by a LeaveType: **required**; `0` is a **valid value**; `null` is **not** equivalent to zero; negative values invalid. Leave Balance processing and background entitlement creation depend on policy records — a missing value must **not** be replaced with an arbitrary default.

### 11.9 Seeder → Leave Balance → Background dependency

**Verified implementation facts (read-only, this wave):**
- `LeavePolicySeeder` (`MicroERP.Persistence/Seed/LeavePolicySeeder.cs`) creates the policy records and default values (one row per LeaveType, Ids −1..−9).
- `LeaveBalanceGeneratorService : ILeaveBalanceGenerator` (`Application/Features/Leaves/EmployeeLeaveBalances/Services/LeaveBalanceGeneratorService.cs:9`), registered scoped (`Application/DependencyInjection.cs:145`), reads `LeavePolicies` (`:43-45`).
- Background: `YearlyLeaveBalanceJob : BackgroundService` (`Infrastructure/BackgroundJobs/YearlyLeaveBalanceJob.cs:7`), registered via `AddHostedService` (`Infrastructure/DependencyInjection.cs:89`); its loop resolves `ILeaveBalanceGenerator` and awaits `GenerateForYearAsync(DateTime.UtcNow.Year, …)` every 24 h (`YearlyLeaveBalanceJob.cs:20-37`). So the verified chain is: **Background Job → Leave Balance Service → (reads) policy records (Seeder-created)**.

**Intended architecture (confirmed; not yet implemented):**
1. Seeder creates policy records and defaults.
2. Leave Balance Service reads the Seeder-created policy records.
3. Background Service relies on the Leave Balance Service for balance creation/processing.
4. Background must **not** independently duplicate Leave Policy calculations or policy rules.
5. Leave Balance Service must be **reviewed and aligned** with the new Leave Policy fields and LeaveType-specific behavior (including §11.1–§11.8).
6. Special service must use `MaximumDaysPerRequest` instead of `MaximumDaysPerYear` (§11.6).

No class names, methods, or call graphs beyond the verified facts above were invented. Seeder/Leave Balance/Background/Special source code **not modified** in this wave.

### 11.10 `MaximumDaysPerRequest` status (verified gap)

Repo-wide read-only search this wave found **zero occurrences** of `MaximumDaysPerRequest` in the backend (`Micro ERP\*.cs`) and **zero** in the frontend (`src\*.ts(x)`). It is a **net-new field** — implementation implications (entity/column, DTOs, validators, seeder values, Special service switch) belong to a future authorized wave; **no schema, migration, or code change is authorized or performed here.**

### 11.11 Cross-document consistency scope

Agent-2 (FE visibility/behavior) and Agent-3 (interaction/oracle/verification) and the TODO decision register (Agent-4) document the same rules with identical terminology: `RequiresBalance`, `MaximumDaysPerYear`, `MaximumDaysPerRequest`, `AllowNegativeBalance`, `MaxNegativeDays`, `IsActive`, `leaveTypeName`.

---

*End of specification. Only this file was written; all inspected source (frontend + backend) was read-only. No builds, tests, lint, git, migrations, DB, API/DTO/validator/controller/service/mapping code, seeder, background job, Special service, or entitlement (D5) changes were performed.*
