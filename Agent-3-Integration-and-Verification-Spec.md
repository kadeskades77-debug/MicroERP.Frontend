# Agent 3 — Leave Policy Integration & Verification Specification

- **Date:** 2026-11-08
- **Phase:** SPECIFICATION ONLY (planning). No implementation. No source/API/DTO/validator/service/mapping/DB changes. No builds, tests, lint, git, or migrations run.
- **Role:** Agent 3 of a 3-agent specification phase — integration, disagreement adjudication, dependency mapping, wave planning, verification strategy.
- **Inputs (read fully):**
  1. Prior audit findings (reused, NOT re-audited): LP3-01…LP3-06, L-C2, L-C3, D-C1, D-C2, D-C4 (all CONFIRMED) + verified-fine items (URL flow no double `/api`; list envelope `ApiResult<LeavePolicyDto[]>` correct — BE returns plain array; RQ defaults retry:1 / staleTime 0; permission strings match BE; FE↔BE LeaveType numeric 0–9 identical). Prior audit status: PASS WITH LIMITATIONS; implementation NOT AUTHORIZED; zero source modifications. Recorded in `scripts/i18n-pending/TODO.md` § "Leave Policy frontend audit (2026-11-08) — READ-ONLY three-agent audit".
  2. `Agent-1-Backend-Contract-Spec.md` (repo root) — backend contract specification.
  3. `Agent-2-Frontend-Repair-Spec.md` (repo root) — frontend repair specification.
- **Frozen product decisions applied:** D1–D6 as given in the mission (D1 existing-enum LeaveType source, no LeaveType CRUD; D2 Emergency/Special → manual max, DPM not required; D3 Annual/Sick → manual DPM, auto max = DPM×12; D4 IsActive must persist; D5 entitlement calc untouched; D6 type-dependent max/DPM table).
- **Safety statement:** READ-ONLY on all source code (frontend + backend). Exactly two deliverables written: this file and an append-only update of `scripts/i18n-pending/TODO.md`.
- **Decision update (2026-11-08, product owner):** **D-I1, D-I2, and D-I7 are RESOLVED** (D-I1 = Special is a business classification; D-I2 = Create `isActive` **Option A**; D-I7 = seed drift **Option B + seed fix**). This file plus `Agent-1-Backend-Contract-Spec.md` and `Agent-2-Frontend-Repair-Spec.md` were edited in place to synchronize all affected contract matrices, and a second append-only addendum section was added to `scripts/i18n-pending/TODO.md`. Still no source/API/DTO/validator/service/mapping/DB/build/test/lint/git changes; D-I8, D-I9, D-I10 and the D-I3 localization residual remain open.
- **Four-agent documentation wave (2026-11-08, second update — documentation only):** **D-I3 and D-I8 are now RESOLVED (Option A)** (§2, positions/evidence preserved as record); new **§11** records the latest confirmed rules as FE↔BE interaction + validation oracle + Seeder→Leave Balance→Background chain + Special service behavior + confirmed-vs-unresolved verification scenarios; D-I4 gains a four-agent note (the FE-computes/BE-validates two-field rule is in tension with the earlier BE-auto-calc alignment — **tension recorded, not side-picked**, A1 §10 Q11 / A2 §12.16). §9 gains bullet (g) for the third append-only TODO section (title: `## Leave Policy confirmed LeaveType rules (2026-11-08) — four-agent documentation wave (NO implementation)`); §10 updated. D-I9/D-I10/D-I11 remain open. Waves 1/2/3/T still PENDING / NOT STARTED; no source, DTO, validator, service, mapping, controller, seeder, background, frontend, translation, DB, migration, build, test, lint, or git change.

---

## 1. Contract agreement table

Status legend: **ALIGNED** = both specs agree (merged below as the consolidated contract); **COMPATIBLE** = no conflict once merged (phasing/adapter mechanics); **DISAGREEMENT** = explicit conflict, see §2; **A1-ONLY / A2-ONLY** = one spec addresses it, other silent (merged unless flagged).

| Field / topic | Agent 1 position (Backend Contract Spec) | Agent 2 position (Frontend Repair Spec) | Status |
|---|---|---|---|
| Response `leaveType` | Stays **string** enum name; `leaveTypeId` (number) is canonical numeric identifier (A1 §3.1, mapping `LeavePolicyMappings.cs:17`) | Wire string mapped by API-boundary adapter → domain **number** derived from `wire.leaveTypeId` (A2 §2) | ALIGNED (adapter bridges; domain stays numeric for balance-page consumers) |
| Response `leaveTypeId` | Present, canonical (existing, `LeavePolicyDto.cs:8`) | Added to FE type; primary key for display/filter (A2 §2) | ALIGNED |
| Response `leaveTypeName` | **BE adds** required field, derived in mapping via `LeaveType.ToString()` (A1 §3.1; localization = Q5) | **FE derives** from wire `leaveType` today; "if Agent 1 adds the field, adapter prefers it" — "decision note, not a blocker" (A2 §2, §12.7) | COMPATIBLE → converged (see D-I3, §2) |
| Response `maximumDaysPerYear` | Canonical wire key, BE unchanged (entity/DB/validators/mapping all use it; A1 §3.1) | FE renames `maxDaysPerYear → maximumDaysPerYear` across types/schemas/pages/payloads (A2 §2) | ALIGNED (rename fixes LP3-01/02 binding half; no BE key change) |
| Response `isActive` | **BE adds** required field projected from `BaseEntity.IsActive` (A1 §3.1, D4) | Typed **transitional optional** until BE ships; list badge/filter/details activate after BE (A2 §2, §6) | ALIGNED (phased; both require it ultimately) |
| Response envelope | `Result<T>` = `{success,message,data,requiresConfirmation}`; DELETE = non-generic `Result` `{success,message}` (A1 §1.1, §3.4) | `ApiResult<T>`; retype delete to `ApiResult<void>` (LP3-06; A2 §9) | ALIGNED |
| Create `leaveType` | `number \| string`, must be defined member; integer accepted (`JsonStringEnumConverter`, `Program.cs:371-377`); proposed hardening: reject `Unknown(0)` (A1 §3.2, Q6a) | Numeric sent; A2 §12.6 defers request-side confirmation to A1 | ALIGNED (numeric confirmed by A1); Unknown-rejection = open (D-I10, §2) |
| Create `daysPerMonth` | **Optional** in DTO; Annual/Sick **required** manual; Emergency omitted → service stores 0 (seeder precedent `LeavePolicySeeder.cs:57`); other types optional ≥0 (A1 §3.2, §7, §8.1) | Annual/Sick visible+required; Emergency/Special-classified {7,8,9} hidden → sends 0; types 4/5/6 visible+required (A2 §3.1, §5) | COMPATIBLE (FE choices all sit inside A1's BE envelope: 0 and absent both accepted; **D-I1 RESOLVED** — 7/8/9 = Special-classified, §2) |
| Create `maximumDaysPerYear` | Nullable type; **required for manual types**; Annual/Sick **AUTO** — server ignores/overrides client value with `round(DPM × 12, AwayFromZero)` (A1 §3.2, §7) | Visible **read-only computed** `DPM × 12`, always submitted (A2 §3.1, §4) | ALIGNED (BE authoritative; FE value advisory — see D-I4) |
| Create `isActive` | **NOT accepted** — entity default `true`; enable/disable is an Update concern (A1 §3.2, `BaseEntity.cs:15`) | ~~Checkbox default true, sent in payload~~ **updated 2026-11-08: no Create field, no payload key (D-I2 Option A)** (A2 §2, §3.1, §6, §12.2) | **RESOLVED — D-I2 Option A (§2)** |
| Update `leaveType` | **EXCLUDED** from Update DTO (unique index; entitlement resolves policy by LeaveType; service never mutates; A1 §3.3) | Read-only field on form; payload omits key; re-add only if BE gains binding (A2 §2, §3.2) | ALIGNED (both exclude; A1 Q7 + A2 §3.2) |
| Update `isActive` | **Gained:** `isActive?`, service assigns when `HasValue`, persists to existing bit column (A1 §3.3, D4) | Checkbox bound from record, sent in payload (A2 §3.2, §6) | ALIGNED |
| Update `daysPerMonth` | Optional partial; Annual/Sick: sending it triggers server recompute of max (A1 §3.3) | Annual/Sick: sent; hidden types (Emergency/Special): **preserve stored value — omit key** (A2 §3.2) | ALIGNED (omit = A1's null-unchanged semantics; see D-I5) |
| Update `maximumDaysPerYear` | Manual types applied as-is; Annual/Sick **IGNORED** (auto-derived; unchanged if DPM not sent) (A1 §3.3) | Sent anyway for Annual/Sick (`DPM × 12`, same value BE would compute) (A2 §3.2, §4) | ALIGNED (BE ignores client value for Annual/Sick; values identical) |
| Auto-calc responsibility | **BE service authoritative** (net-new logic; `LeavePolicyService.cs`; A1 §5.3, §6) | **FE computes for display+submit; BE authoritative persist/validate** — "deterministic and identical, dual computation cannot conflict" (A2 §4) | ALIGNED (see D-I4 for rounding note) |
| `daysPerMonth` sentinel | Optional request field; service `null → 0` on Create; column stays NOT NULL; evidence: seeder stores 0 for Emergency + all special-type policies (A1 §8.1, `LeavePolicySeeder.cs:57,75,93,111,129,147,165`) | Create sends 0 for hidden types; Update omits key (A2 §3.1/§3.2/§5); confirmation resolved (A2 §12.5, A1 §8.1) | ALIGNED — A1 confirms acceptance (0 binds; absent = default/unchanged) |
| "Special" leave type | ~~BLOCKED (Q1)~~ **updated 2026-11-08:** no `Special` member in `LeaveType` enum (and none may be added); `LeaveCategory.Special`/`SpecialLeaveType` are different concepts; **D-I1 resolves "Special" as a business classification** over {7,8,9} with `requiresBalance = false` (A1 §4, §4.1, §7, §10 Q1) | Form matrices map **Special = {7,8,9}** (FE `specialLeave.types.ts:1-6`) with D2 treatment: DPM hidden→0, max manual, `requiresBalance` forced false (A2 §1.9, §3.1, §5, updated 2026-11-08) | **RESOLVED — D-I1 (§2)** |
| Types outside D6 (4/5/6) | Retain current behavior; confirm-or-extend D6 = Q4 (A1 §7, §10.4) | Retain current FE behavior (DPM visible/required); flagged unresolved (A2 §1.9, §3.1, §12) | ALIGNED (both retain); D6 extension = open (D-I9, §2) |
| Seed drift (Sick 22 vs 24) | ~~Q2 open~~ **updated 2026-11-08:** **D-I7 = Option B + seed fix** — seeder constant 22→24 (code change, Wave 1); NO backfill of existing rows (A1 §8.2, §10.2) | ~~backfill = A1's call~~ **updated 2026-11-08:** no backfill; existing rows retain persisted values; seed fix is BE-side only (A2 §4, §12.8) | **RESOLVED — D-I7 (§2)** |
| `IsActive` × entitlement (Q3) | Out of scope; neither balance generation nor leave-request lookup filters IsActive; needs separate decision (A1 §10.3) | Not addressed (D5 untouched) | **OPEN — D-I8 (§2)** |
| FE cross-field rule (LP3-05) | BE validators already enforce (Create :31-36, Update :35-40); FE must reach parity (A1 §7 rule 1) | FE zod `superRefine` adds `maxNegativeDays > 0 when allowNegativeBalance` on both schemas (A2 §7) | ALIGNED |
| BE validator bounds beyond cross-field | Only `>= 0` per field + cross-field; no tighter bounds exist (A1 §7 rules 1–5) | "not established → pending Agent 1 before FE tightens numeric bounds" (A2 §12.9) — **answered by A1 §7 (2026-11-08 update)** | RESOLVED-BY-EVIDENCE (A1 §7: bounds = ≥0; FE must not tighten beyond) |
| Details surface (D-C1) | Not addressed (backend spec) | Dedicated read-only route `/leave-policies/:id` wrapped in `RequirePermission(HR.LeavePolicy.View)`; new `LeavePolicyDetailPage.tsx` (A2 §8, §9 D-C1) | A2-ONLY — merged (no A1 conflict) |
| List query gate / route wrapping (LP3-04) | Permission strings verified matching (A1 §1.1) | `enabled: canView` option on `useLeavePolicies` (default true) + `RequirePermission` wrappers on leave-policy routes; inert `permission` props untouched (A2 §1.6, §9) | ALIGNED |
| Delete cache invalidation (LP3-03) | Delete = hard delete, non-generic Result (A1 §1.2, §3.4) | Delete also invalidates `policies.detail(id)` from mutation variables (A2 §9) | ALIGNED (BE unchanged; FE-only fix) |
| FE numeric read source (A1 Q7) | "FE must use `leaveTypeId`, rename max key, consume `leaveTypeName`/`isActive`, drop `leaveType` from Update type" (A1 §10 Q7) | Adapter sets domain `leaveType = wire.leaveTypeId`; Update payload omits `leaveType` (A2 §2) | ALIGNED |
| Wire `leaveType` on Create | Integer enum value preferred; converter accepts integers (A1 §3.2) | Numeric sent (A2 §12.6 defers) | ALIGNED (confirmed) |

---

## 2. Disagreements & decision items (explicit; no silent side-picking)

### D-I1 — "Special" mapping — **RESOLVED (product decision, 2026-11-08)**
- **Agent 1 position (recorded):** The frozen D6/D2 term "Special" has **no `LeaveType` identifier**. Evidence: `Domin/Enums/LeaveType.cs:3-24` contains no `Special` member (members: Unknown 0, Annual 1, Sick 2, Emergency 3, Unpaid 4, Maternity 5, Paternity 6, BereavementFirstDegree 7, BereavementSecondDegree 8, Marriage 9); candidates `LeaveCategory.Special = 2` (`LeaveCategory.cs:3-7`, attachment categorization only) and `SpecialLeaveType` enum (`SpecialLeaveType.cs:3-14` = Maternity 5, Paternity 6, Bereavement1st 7, Bereavement2nd 8, Marriage 9 — drives the separate `EmployeeSpecialLeave` feature) are different concepts (A1 §4, §4.1). A1's validation matrix left the Special row BLOCKED and classified 7/8/9 as "other types" (A1 §7, §10 Q1).
- **Agent 2 position (recorded):** Form matrices treat **Special = {7, 8, 9}** (FE `specialLeave.types.ts:1-6`) and apply the D2 row: DPM hidden on create (payload 0), max manual (A2 §1.9, §3.1, §5).
- **Evidence wrinkles (recorded):** (a) no enum member named "Special" exists on either side; (b) FE `SpecialLeaveType` = {7,8,9} differs from BE `SpecialLeaveType` = {5,6,7,8,9}; (c) A1's "other types" row for 7/8/9 is behaviorally identical to A2's Special treatment on stored data (seeds store DPM = 0 — `LeavePolicySeeder.cs:93,111,129,147,165`), so the practical delta was FE UI treatment and D6 documentation.
- **RESOLUTION (product decision, 2026-11-08):** **`Special` is a business classification, NOT a `LeaveType` enum member — no new enum value may be added** (A1's option (b) rejected; option (a)-style restatement adopted as a classification). Rules: (1) every Special-classified type MUST have `requiresBalance = false` (new Create/Update validator rule + FE zod parity; seeds already comply — `LeavePolicySeeder.cs:135,153,171`); (2) classification examples = `BereavementFirstDegree` (7), `BereavementSecondDegree` (8), `Marriage` (9) — these get the D2/D6 Special treatment (DPM optional → 0, max manual), which supersedes A1's "other types" row for them; (3) `Emergency` (3) stays a separate type and is **not** automatically Special (its seed `RequiresBalance = true`, `:63`, consistent); (4) **no reverse inference** — `requiresBalance = false` does NOT classify a type as Special (Unpaid/Maternity/Paternity seeds are also false, `:81,:99,:117`, but are unclassified); (5) residual: full membership beyond the three examples is unspecified — implementation must not widen {7,8,9} without product confirmation. A1 §4.1/§7/§10 Q1 and A2 §3/§7 updated accordingly.

### D-I2 — Create-side `isActive` — **RESOLVED — OPTION A (product decision, 2026-11-08)**
- **Agent 1 position (recorded):** Create DTO does **not** accept `isActive`; entity initializer defaults `true` (`BaseEntity.cs:15`); "enable/disable is an Update concern (D4)" (A1 §3.2).
- **Agent 2 position (recorded):** Create form gains an `isActive` checkbox (default true) whose payload key is sent proactively; explicitly "BLOCKED on Agent 1: BE Create DTO must accept `isActive`"; acknowledged transitional no-op until BE binds (A2 §2 payload table, §3.1, §6 Create row, §12.2).
- **Evidence (recorded):** D4 as frozen says "CRUD must support enable/disable (`IsActive`) persisting through BE and FE" — ambiguous as to whether the **initial** state at creation must be settable. Entity default `true` (A1 evidence) supports A1; A2's UI was forward-compatible (extra JSON keys ignored by default deserialization).
- **RESOLUTION (product decision, 2026-11-08):** **Option A adopted** — (a) the BE Create DTO must **not** accept a client-supplied `isActive`; the backend always creates `IsActive = true` (entity default `BaseEntity.cs:15`) and must not rely on any client value; (b) the FE renders **no IsActive field on the Create form** and never sends the key (A2 §2/§3.1/§6/§12.2 updated); (c) enable/disable remains an **Update** concern: Update form keeps the checkbox, Update DTO gains `isActive?` (A1 §3.3), response gains `isActive` (A1 §3.1) — both already agreed and unchanged by this decision. Create-side work is fully settled; no transitional create-side send remains.

### D-I3 — `leaveTypeName` provider — **RESOLVED — OPTION A (product decision, 2026-11-08, four-agent wave)**
- **A1:** BE adds `leaveTypeName` to the response DTO, derived in mapping (`LeavePolicyMappings.cs` via `LeaveType.ToString()`; value equals the `leaveType` string today) — A1 §3.1.
- **A2:** FE adapter derives `leaveTypeName` from wire `leaveType`; "if Agent 1 adds the field, adapter prefers it" — explicitly "decision note, not a blocker" (A2 §2, §12.7).
- **Settling evidence:** A2 already defers to A1; both produce the identical value today (enum name). **Merged resolution:** Wave 1 (BE) ships `leaveTypeName`; Wave 2 (FE) adapter reads `wire.leaveTypeName ?? derive(wire.leaveType)` so the FE works against both old and new BE. Residual open point = A1 Q5 (localized/pretty names would be net-new scope, possibly touching D1's "no LeaveType CRUD" boundary) → remains a product decision **only if** localization is required; default = derived enum name.
- **RESOLUTION (product decision, Option A, 2026-11-08 — supersedes the residual above):** `leaveTypeName` remains **derived from the LeaveType enum name by default; NO translated display names; NO localization tables; NO expanded naming scope**; existing Backend/Frontend adapter behavior preserved (A1 §10 Q5 RESOLVED; A2 §12 item 11; TODO four-agent section). The localization residual is closed — the "only if localization is required" branch is withdrawn.

### D-I4 — Auto-calc responsibility & rounding — **RESOLVED-BY-EVIDENCE (aligned)**
- **A1:** BE service authoritative; `round(DaysPerMonth × 12, MidpointRounding.AwayFromZero)`; client value ignored/overridden for Annual/Sick on Create; on Update, `maximumDaysPerYear` ignored for Annual/Sick (A1 §3.2, §3.3, §7).
- **A2:** FE computes for display (read-only field) and submits; BE authoritative; "deterministic and identical → dual computation cannot conflict" (A2 §4).
- **Settling evidence:** both designate BE as authoritative; FE's value is advisory. Rounding note: for `decimal(5,2)` inputs, DPM × 12 yields fractional parts that are multiples of 0.04 (multiplying a 2-decimal value by 12) — a `.5` midpoint is unreachable — so A1's `AwayFromZero` and A2's plain `× 12` display computation **cannot diverge** for column-valid data. Minor implementation note (not a decision): FE zod should constrain `daysPerMonth` to ≤2 decimal places to match the column (current bound not established; A1 §7 has no scale rule — if BE adds no scale rule, FE may accept >2 decimals and the DB rounds on save; flag for Wave 2).
- **Four-agent wave note (2026-11-08 — tension recorded, NOT side-picked):** the latest confirmed Annual/Sick rule is the two-field `MaximumDaysPerYear` ↔ `MaximumDaysPerRequest` pair where **the FE computes/sends both and the BE does NOT recalculate — it validates the relationship and rejects inconsistent values** (A1 §11.2, A2 §13.3). This is in tension with the BE-auto-calc alignment recorded above (D3/`round(DPM×12)`). The latest rules do not mention `daysPerMonth` and do not explicitly cancel the earlier service task. **Recorded unresolved for clarification (A1 §10 Q11, A2 §12 item 16); historical alignment above preserved; no silent resolution.** The rounding sub-topic also gains the separate open question of divisions exceeding two decimals (`28 / 12` — no approved rounding rule; A1 §10 Q8, A2 §12 item 13).

### D-I5 — `daysPerMonth` sentinel — **RESOLVED-BY-EVIDENCE (aligned)**
- **A1:** Optional request field; service `null → 0` on Create; Update applies only when non-null; column stays NOT NULL; seeder precedent (`LeavePolicySeeder.cs:57` etc.) — A1 §3.2/§3.3/§8.1.
- **A2:** Create: hidden types send `0`; Update: hidden types **omit** the key to preserve stored value; "pending Agent 1 confirmation BE accepts 0/absent" (A2 §3.1/§3.2/§5/§12.5).
- **Settling evidence:** A1's contract accepts `0` (binds, `>= 0`) and absent (Create: default 0; Update: unchanged). A2's omit-on-update maps exactly onto A1's null-unchanged partial-update semantics. **Confirmed; no conflict.**

### D-I6 — `leaveType` on Update — **RESOLVED-BY-EVIDENCE (aligned)**
- **A1:** excluded from Update DTO — unique index (`ApplicationDbContextModelSnapshot.cs:2639-2640`), service never mutates it (`LeavePolicyService.cs:102-141`), entitlement resolves policy by LeaveType (`EmployeeLeaveService.cs:163-166`, `LeaveBalanceGeneratorService.cs:61`), D5 protection (A1 §3.3).
- **A2:** read-only field; payload omits; re-add only if BE binds (A2 §2, §3.2).
- **Settling evidence:** identical direction; A1's justification covers A2's open question. **Confirmed: Update never changes LeaveType; FE field read-only; FE Update payload/type drops the key (A1 Q7 + A2 §2).**

### D-I7 — Seed drift / legacy backfill (A1 Q2 + A2 §12.8) — **RESOLVED — OPTION B + SEED FIX (product decision, 2026-11-08)**
- **A1 (recorded):** seeded Sick = DPM 2 / max 22, but 2×12 = 24; correct the seed (data/seeding migration — out of A1's scope) or accept drift; next Update under D3 rewrites 22 → 24, changing the entitlement cap (`LeaveBalanceGeneratorService.cs:115-118`) — A1 §8.2, §10 Q2.
- **A2 (recorded):** existing Annual/Sick rows with `stored max ≠ DPM × 12` are corrected on next save by FE submit; whether BE backfills existing rows is A1's call — A2 §4, §12.8.
- **RESOLUTION (product decision, 2026-11-08):** **Option B + seed fix** — (1) fix the **seeder code constant** so Sick `MaximumDaysPerYear = DaysPerMonth × 12` (22 → 24) as Wave-1 BE scope (`LeavePolicySeeder.cs:35-39`; a code change, NOT a DB migration); (2) **NO backfill** — no existing database record may be modified; existing policies retain their persisted values (an explicit admin edit applies the approved rules as normal CRUD — not a data-migration action); (3) new policies follow the backend auto-calc rule (D3); (4) **no changes** to employee balances, entitlements, or historical records (D5 code untouched). Sub-options (a) accept-drift-only and (c) one-time backfill are **rejected**; the original three sub-options are closed.

### D-I8 — `IsActive` × entitlement consumption (A1 Q3) — **RESOLVED — OPTION A (product decision, 2026-11-08, four-agent wave)**
- **A1:** D4 requires persistence only; neither balance generation (`LeaveBalanceGeneratorService.cs:43-45`) nor leave-request policy lookup (`EmployeeLeaveService.cs:163-166`) filters on `IsActive`; making disable suppress new entitlements/requests would modify D5 code paths — explicitly out of scope; needs a separate decision (A1 §10 Q3).
- **A2:** not addressed (D5 untouched by design).
- **Merged (historical):** this spec ships `isActive` as **persisted + displayed only**; no consumer-side filtering. Product decides later whether inactive policies gate entitlement/requests (separate scope, D5-touching).
- **RESOLUTION (product decision, Option A, 2026-11-08 — supersedes the NEEDS-PRODUCT-DECISION status):** when `IsActive = false` — prevent **new entitlements** under the inactive policy; prevent **new leave requests** associated with it; do **NOT** delete/reset existing balances; do **NOT** modify previously earned entitlements; do **NOT** automatically cancel pending/approved requests; do **NOT** modify historical records; **reactivation** resumes normal behavior **without duplicating entitlements**. **Implementation implication (NOT executed):** the D5 read-points above (`LeaveBalanceGeneratorService.cs:43-45`, `EmployeeLeaveService.cs:163-166`) gain `IsActive` gating in a future authorized wave (A1 §10 Q3 RESOLVED with this note; A2 §12 item 12). FE implication: deactivation = ordinary Update `isActive = false` save — no destructive FE flow (A2 §13.2).

### D-I9 — Types outside D6 / D6 extension (A1 Q4) — **NEEDS-PRODUCT-DECISION (low priority)**
- **A1:** Unpaid(4), Maternity(5), Paternity(6), Bereavement×2(7), Marriage(9) — frozen decisions silent; retain current behavior (DPM optional BE-side, max manual); confirm or extend D6 (A1 §7, §10 Q4).
- **A2:** types 4/5/6 — current FE behavior retained (DPM visible/required), flagged unresolved (A2 §1.9, §3.1, §12).
- **Merged:** both retain current behavior; product to confirm/extend D6. Note the D-I1 overlap for 7/8/9.

### D-I10 — `Unknown(0)` rejection + Update cross-field gap (A1 Q6) — **NEEDS-PRODUCT-DECISION (BE hardening)**
- **A1:** reported hardening items, not frozen decisions: (a) reject `Unknown(0)` on Create (`IsInEnum` currently passes it — `CreateLeavePolicyDtoValidator.cs:11-13`); (b) Update cross-field rule fires only when `maxNegativeDays` is also present — sending `allowNegativeBalance: true` alone with stored `maxNegativeDays = 0` passes (`UpdateLeavePolicyDtoValidator.cs:35-40`). Both validator-only; confirm before implementation (A1 §7 rules 1–2, §10 Q6).
- **A2:** FE-side closes LP3-05 (zod superRefine both schemas) and surfaces BE 400 messages; does not propose BE hardening (A2 §7, §9).
- **Merged:** FE parity ships regardless (Wave 2). BE hardening (a)/(b) = confirm-then-implement in Wave 1; if declined, FE rule (b) still prevents the common case client-side and BE 400s surface via `getApiErrorMessage`.

### D-I11 — Minor wording deltas (recorded, not conflicts)
- A2 §2 "rename alone fixes LP3-02 both sides — no BE change needed" is true **only for the max-days key half**; the leaveType/isActive halves of LP3-02 follow A1's Exclude/Include decisions (D-I2, D-I6). Not a conflict.
- A1 Q7 says "drop `leaveType` from Update type"; A2 keeps a read-only form field but omits the payload key. Compatible: form state may hold `leaveType` for display while the **payload type** omits it.
- A2's transitional `isActive?: boolean` vs A1's required response `isActive` = phasing only; after Wave 1 ships, Wave 2/3 may tighten the FE type to required (recommended at Wave 3 verification).

---

## 3. Consolidated specification (single source of truth for the future implementation phase)

> Merges A1 + A2 where they agree. **D-I1, D-I2, D-I7 are RESOLVED (product decisions, 2026-11-08) and merged below**; **D-I3 and D-I8 are now also RESOLVED — Option A (four-agent wave, 2026-11-08; see §2 resolutions and the header wave bullet)**; the remaining open items (**D-I9, D-I10**, plus the D-I4/`DaysPerMonth` two-field tension and the four-agent unresolved register) are marked **[DECISION PENDING]** or carried in **§11** — the future implementation phase must not resolve them silently. §11 records the latest confirmed LeaveType rules as integration/verification content and supersedes contradicting cells here via explicit pointers (historical text preserved).

### C1 — Response contract (list, get-by-id, create/update echo)

Wire: JSON camelCase, `Result<T>` envelope `{success, message, data, requiresConfirmation}`; DELETE returns `{success, message}` (no `data`).

```ts
interface LeavePolicyDto {
  id: number;                     // existing
  leaveTypeId: number;            // existing — canonical numeric LeaveType (0–9)
  leaveType: string;              // existing — enum NAME (e.g. "Annual"); retained per A1 §3.1
  leaveTypeName: string;          // NEW (D4/Q5) — derived = enum name today; BE ships it (A1 §3.1);
                                  //   FE adapter: wire.leaveTypeName ?? derive(wire.leaveType) (D-I3)
  daysPerMonth: number;           // existing — decimal(5,2)
  maximumDaysPerYear: number;     // existing — CANONICAL key (FE renames from maxDaysPerYear)
  allowNegativeBalance: boolean;  // existing
  maxNegativeDays: number;        // existing
  requiresBalance: boolean;       // existing
  isActive: boolean;              // NEW (D4) — projected from BaseEntity.IsActive (A1 §3.1)
}
```

### C2 — Create request contract + validation matrix

```ts
interface CreateLeavePolicyDto {
  leaveType: number | string;     // required; defined member; integer preferred (Program.cs:371-377);
                                  // Unknown(0) rejection = [DECISION PENDING — D-I10(a)]
  daysPerMonth?: number;          // Annual/Sick: REQUIRED manual ≥0; Emergency: optional (absent → 0);
                                  // Special-classified {7,8,9} (D-I1 RESOLVED): optional (absent → 0);
                                  // other types (4/5/6): optional ≥0
  maximumDaysPerYear?: number;    // manual types: REQUIRED ≥0; Annual/Sick: AUTO — server computes
                                  //   round(DPM × 12, AwayFromZero), client value ignored (D3, A1 §3.2)
  allowNegativeBalance: boolean;  // required
  maxNegativeDays: number;        // required ≥0; >0 when allowNegativeBalance (existing rule)
  requiresBalance: boolean;       // required; MUST be false when leaveType is Special-classified {7,8,9} (D-I1)
  // isActive: NOT accepted (D-I2 Option A RESOLVED) — entity default true; FE never sends the key
}
```

Validation matrix (LeaveType × field) — **source of truth = A1 §7**, FE zod implements parity (A2 §7):

| LeaveType | daysPerMonth | maximumDaysPerYear | leaveType | isActive (Update) |
|---|---|---|---|---|
| Annual (1) | R / M ≥0 | **A** = round(DPM×12); client ignored | R (Create), excluded (Update) | O |
| Sick (2) | R / M ≥0 | **A** (same formula) | ditto | O |
| Emergency (3) | **O** (absent → 0) | **R / M** ≥0 | ditto | O |
| Special-classified {7,8,9} (D-I1 RESOLVED) | **O** (absent → 0) | **R / M** ≥0 | ditto | O |
| Unpaid (4), Maternity (5), Paternity (6) | O ≥0 (A1; FE may keep visible+required for 4/5/6 per A2 — stricter client OK) | **R / M** ≥0 (current behavior retained; Q4 confirm) | ditto | O |

Cross-field (all types): `allowNegativeBalance = true ⇒ maxNegativeDays > 0` (existing BE rules; FE zod superRefine parity — LP3-05). **D-I1 rule:** Special-classified (7/8/9) ⇒ `requiresBalance` MUST be `false` on Create and Update (new validator rule + FE zod parity; converse NOT enforced). Duplicate `leaveType` on Create ⇒ 400 with existing message (`LeavePolicyService.cs:63-71`) + DB unique index. All numerics `>= 0` (no tighter bounds — A1 §7; A2 §12.9 resolved).

### C3 — Update request contract

```ts
interface UpdateLeavePolicyDto {
  daysPerMonth?: number;          // partial; Annual/Sick: sending triggers server recompute of max (D3)
  maximumDaysPerYear?: number;    // manual types applied; Annual/Sick IGNORED (auto-derived)
  allowNegativeBalance?: boolean; // partial
  maxNegativeDays?: number;       // ≥0; >0 when allowNegativeBalance==true (existing rule)
  requiresBalance?: boolean;      // partial
  isActive?: boolean;             // NEW (D4) — assigned when HasValue; persists to existing bit column
  // leaveType: EXCLUDED (D-I6: unique index, D5 entitlement resolution, service never mutates)
}
```

Hidden-DPM types on Update: FE **omits** `daysPerMonth` to preserve stored value (A2 §3.2) = A1's null-unchanged semantics (D-I5).

### C4 — Delete contract
`DELETE /leave-policies/{id}` → `200|400 {success, message}`; hard delete unchanged (A1 §3.4). FE retypes to `ApiResult<void>` (LP3-06, A2 §9).

### C5 — FE domain shape & adapter rules (Wave 2)
- **Strategy:** API-boundary adapter in `leavePolicyApi.ts`: internal *wire* type = verified BE response; public *domain* `LeavePolicyDto` keeps **numeric `leaveType`** (=`wire.leaveTypeId`), derives `leaveTypeName` (prefers wire), renames to `maximumDaysPerYear`, carries `isActive` (transitional optional until Wave 1 ships, then may tighten to required).
- **Rationale (A2 §2):** balance pages (`CreateLeaveBalancePage.tsx`, `UpdateLeaveBalancePage.tsx`) consume `p.leaveType` (numeric select) + `p.leaveTypeName` + `useLeavePolicies` — a public string shape would break their `z.number()` forms at runtime. `maxDaysPerYear` rename verified NOT consumed by balance pages → ripple confined to policy files.
- Create payload: numeric `leaveType`, `maximumDaysPerYear`, DPM per matrix; **NO `isActive` (D-I2 Option A)**.
- Update payload: no `leaveType`; `maximumDaysPerYear` (renamed); `isActive` sent; DPM per matrix/omit rules.

### C6 — Form behavior (merged A2 matrices, decisions applied)
- **Create:** per-type field visibility per C2 matrix; Annual/Sick max field = read-only computed `DPM × 12` via `useWatch`; Emergency + Special-classified {7,8,9} (D-I1) DPM hidden (payload 0); `requiresBalance` forced `false` for Special-classified (checkbox disabled/unchecked); **no `isActive` field (D-I2 Option A)**; type-switch dynamics per A2 §3.1; `onError` → `getApiErrorMessage(error, t("leavePolicy.createError"))`.
- **Update:** same matrix driven by the record's stored type; **leaveType select READ-ONLY** (D-I6); reset maps normalized numeric `leaveType`, `maximumDaysPerYear`, `isActive ?? true` (fixes string-into-number zod block); hidden-DPM types omit key (preserve stored); Annual/Sick max read-only computed, submitted as `DPM × 12`; `requiresBalance` never sent `true` for Special-classified records (D-I1); error branches: invalid-id / 404-not-found / generic load error — all via `getApiErrorMessage` + distinct messages (D-C2, D-C4).
- **Zod parity (LP3-05):** cross-field superRefine on both schemas + **D-I1 requiresBalance-false rule for {7,8,9}**; type-dependent requiredness per C2; numeric bounds not tightened beyond ≥0 (D-I11/§2 A2 §12.9).

### C7 — IsActive end-to-end (D4)
| Surface | Specified behavior | Gate |
|---|---|---|
| Response (list/get/echo) | `isActive` projected (A1) | Wave 1 |
| Update | checkbox bound from record, payload sent, service persists (A1 + A2 agree) | Wave 1 (BE) + Wave 2 (FE) |
| Create | **no field, no payload key (D-I2 Option A RESOLVED)** — backend always creates `IsActive = true`; nothing to build | settled (pre-Wave 2) |
| List badge/filter | reflect real `isActive` (fixes always-"inactive" symptom of LP3-01) | Wave 3 (after Wave 1) |
| Details | read-only Active/Inactive row on new details page | Wave 3 |
| Entitlement/requests filtering | **NOT in this spec** — persistence + display only (D-I8) | separate decision |

### C8 — Details surface (D-C1, A2-ONLY — adopted)
- New `src/features/leave/pages/LeavePolicyDetailPage.tsx`, read-only: id, localized leave-type label (from `leaveTypeId`/`LEAVE_TYPE_KEYS`), daysPerMonth, stored maximumDaysPerYear, allowNegativeBalance, maxNegativeDays (iff allowNegativeBalance), requiresBalance, isActive; actions: Edit (iff `canUpdate`) + Back.
- Route `/leave-policies/:id` added in `AppRouter.tsx`, wrapped in `RequirePermission` with `HR.LeavePolicy.View` (permission exists — `permissions.ts:189`; no new permission), following the `:id` + `:id/edit` convention (`AppRouter.tsx:401-408`, `:385-392`, `:271-288`).
- List entry points: row click/keyboard → details for viewers; edit action stays `canUpdate` → `:id/edit` (A2 §9 D-C1).

### C9 — Per-finding repair dispositions (merged; all findings covered)

| Finding | Repair (merged A1+A2) | Wave |
|---|---|---|
| **LP3-01** | BE: add `leaveTypeName`+`isActive` to response DTO/mapping (A1 §3.1). FE: wire→domain adapter; rename max key; filter/name/badge via `leaveTypeId` + real `isActive`; update reset numeric (A2 §9) | BE=1, FE types/api=2, list/update pages=2–3 |
| **LP3-02** | FE: send `maximumDaysPerYear` (rename) on create+update; omit `leaveType` on update; send `isActive` on **update only — never on create (D-I2 Option A)**. BE: Update gains `isActive?` (A1 §3.3); DPM optional per D-I5; auto-calc per D3 | 1 + 2 |
| **LP3-03** | `useDeleteLeavePolicy` also invalidates `policies.detail(id)` from mutation variables; query-keys unchanged (A2 §9) | 2 |
| **LP3-04** | Hook gains `options?: {enabled?: boolean}` default true (NO internal permission gate — balance pages consume the hook); list page passes `enabled: canView`; leave-policy routes wrapped in `RequirePermission`; inert `permission` props/augmentation untouched (A2 §1.6, §9, §10.2) | hook=2, page+router=3 |
| **LP3-05** | FE zod cross-field superRefine both schemas + `onError` → `getApiErrorMessage` on all 3 pages; BE hardening = D-I10 [DECISION PENDING] | 2 (+1 if D-I10 approved) |
| **LP3-06** | Retype `deleteLeavePolicy` → `ApiResult<void>` (A2 §9) | 2 |
| **L-C2** | Effective page = `min(page, lastPage)` for slice + `TablePagination`; covers delete/filter shrink (A2 §9) | 3 |
| **L-C3** | Three-branch empty state: no policies / no filter matches (`noPoliciesFiltered`) / table (A2 §9) | 3 |
| **D-C1** | Dedicated details route + page + list entry points (C8) | 3 |
| **D-C2** | `getApiErrorMessage(error, t("leavePolicy.loadError"))` on update + new details page (A2 §9) | 2 (update), 3 (details) |
| **D-C4** | Three branches: invalid id / 404 / generic load error with distinct messages (A2 §9) | 2 (update), 3 (details) |
| Observed (non-required) | Skeleton `columns={7} → 8` (A2 §9) | 3 |

### C10 — Shared-dependency constraints (hard rules for implementation)
1. `leavePolicy.types.ts` domain shape must keep numeric `leaveType` + `leaveTypeName` (balance pages compile/run unchanged) — adapter pattern mandatory (A2 §10.1).
2. `useLeavePolicies` must **NOT** gain an internal permission gate (would suppress fetches on balance pages for users lacking `HR.LeavePolicy.View`); only the optional `enabled` param defaulting `true` (A2 §10.2).
3. `query-keys.ts` `leaveKeys` — no key changes/restructure (`policies.detail(id)` already exists) (A2 §10.3).
4. `leaveConstants.ts` (`LEAVE_TYPE_KEYS`/`OPTIONS`) reused as-is — D1-verified selection source; no leave-type endpoint invented (A2 §10.4, §1.9).
5. `permissions.ts` — no changes (all `leavePolicy.*` exist) (A2 §10.5).
6. `AppRouter.tsx` — changes scoped to leave-policy routes only; inert `permission` augmentation untouched (A2 §10.6).
7. `translations.ts` — new keys are a **dependency of the translations owner** (both EN `:3647+` and AR `:7510+` blocks); interim fallbacks: `leavePolicy.loadError` / `common.required` (A2 §7, §10.7). Key list: cross-field max-negative message, auto-calc helper text, details title, invalid-id, not-found.
8. **D5:** zero changes to `MyLeaveBalancePage`, `LeaveBalanceListPage`, `LeaveBalanceReportsPage`, `CreateLeaveBalancePage`, `UpdateLeaveBalancePage`, balance schemas, and all BE entitlement code (A2 §10.8; A1 §9 read-points table).

---

## 4. File-level dependency map (future implementation phase)

Ownership column = suggested wave owner (see §5). "Ripple-check-only" = verify compile/behavior unchanged; **no edits**.

### 4.1 Backend files (repo `C:\Users\Hashem\source\repos\Micro ERP`) — Wave 1 (Agent B-backend)

| File | Change | Notes |
|---|---|---|
| `Application/Features/Leaves/EmployeeLeaveBalances/DTOs/LeavePolicyDto.cs` | +`leaveTypeName`, +`isActive` | A1 §3.1 |
| `Application/Common/Mappings/LeavePolicyMappings.cs` | project `leaveTypeName` (derived), `isActive` | A1 §3.1 |
| `Application/Features/Leaves/LeavePolicies/DTOs/CreateLeavePolicyDto.cs` | `DaysPerMonth?`, `MaximumDaysPerYear?`; **NO `isActive` field (D-I2 Option A)** | A1 §3.2; D-I2 RESOLVED |
| `Application/Features/Leaves/LeavePolicies/DTOs/UpdateLeavePolicyDto.cs` | +`IsActive?`; `leaveType` stays excluded | A1 §3.3 |
| `Application/Features/Leaves/LeavePolicies/Validators/CreateLeavePolicyDtoValidator.cs` | per-type requiredness (Annual/Sick DPM required; manual max required; auto-skip for Annual/Sick); **Special-classified {7,8,9} ⇒ `requiresBalance` false (D-I1)**; Unknown(0) reject **iff D-I10(a)** | A1 §7; D-I1; D-I10 |
| `Application/Features/Leaves/LeavePolicies/Validators/UpdateLeavePolicyDtoValidator.cs` | per-type rules; **Special-classified stored type ⇒ `requiresBalance` true rejected (D-I1)**; cross-field gap fix **iff D-I10(b)** | A1 §7; D-I1; D-I10 |
| `Application/Features/Leaves/LeavePolicies/Services/LeavePolicyService.cs` | auto-calc `round(DPM×12, AwayFromZero)` for Annual/Sick (Create + Update-when-DPM-sent); `null → 0` DPM default on Create; `IsActive` assignment on Update | A1 §3.2/§3.3/§6; D3/D4 |
| `Micro ERP/Controllers/EmployeeLeave/LeavePolicyController.cs` | **No change expected** (envelopes unchanged) — verify only | A1 §1.1 |
| `MicroERP.Persistence/Seed/LeavePolicySeeder.cs` | **Sick 22 → 24 seed-constant fix (APPROVED — D-I7 Option B + seed fix); Wave 1 scope; code-only — NO data backfill, no record modification** | D-I7 RESOLVED |
| **Read-only / DO NOT MODIFY (D5 regression targets):** `LeaveBalanceGeneratorService.cs`, `EmployeeLeaveService.cs`, `EmployeeSpecialLeaveService.cs`, `Domin/Entities/Policies/LeavePolicy.cs`, `Domin/Common/BaseEntity.cs`, `Domin/Enums/LeaveType.cs`, `Domin/Enums/SpecialLeaveType.cs`, `ApplicationDbContextModelSnapshot.cs` | none | A1 §9 regression rule |

### 4.2 Frontend files (this repo) — Waves 2–3

| File | Change | Owner wave |
|---|---|---|
| `src/features/leave/types/leavePolicy.types.ts` | domain shape (C1/C5): numeric `leaveType`, `leaveTypeName`, `maximumDaysPerYear`, `isActive` transitional; payload types (drop Update `leaveType`; **Create payload has NO `isActive` — D-I2 Option A**) | Wave 2 (Agent A-frontend) |
| `src/features/leave/api/leavePolicyApi.ts` | wire type + adapter (C5); delete retype `ApiResult<void>` (LP3-06) | Wave 2 |
| `src/features/leave/schemas/leavePolicySchemas.ts` | rename max key; cross-field superRefine (LP3-05); type-dependent requiredness (C6); **Special-classified {7,8,9} ⇒ requiresBalance false (D-I1)**; optional DPM scale ≤2 (D-I4 note) | Wave 2 |
| `src/features/leave/hooks/useLeavePolicies.ts` | LP3-03 delete→`detail(id)` invalidation; LP3-04 optional `enabled` param (default true, **no internal gate**) | Wave 2 |
| `src/features/leave/pages/CreateLeavePolicyPage.tsx` | per-type matrix (C6), payload keys, computed max, `onError`→`getApiErrorMessage`, **no isActive field (D-I2 Option A)**, `requiresBalance` forced false for Special-classified (D-I1) | Wave 2 |
| `src/features/leave/pages/UpdateLeavePolicyPage.tsx` | reset normalization, read-only type, payload keys, DPM omit-on-hidden, `onError`, D-C2/D-C4 branches | Wave 2 |
| `src/features/leave/pages/LeavePoliciesPage.tsx` | LP3-01 display half (filter/name/badge/max cell), skeleton 8, L-C2 clamp, L-C3 empty state, `enabled: canView` call-site, `onError`, row-click → details, delete-dialog label | Wave 3 (Agent C-frontend) |
| `src/features/leave/pages/LeavePolicyDetailPage.tsx` | **NEW** read-only details page (C8) | Wave 3 |
| `src/app/router/AppRouter.tsx` | `RequirePermission` wrappers on leave-policy routes (LP3-04) + new `/leave-policies/:id` route (D-C1); inert props untouched | Wave 3 |
| `src/app/i18n/translations.ts` | new keys EN+AR (list in A2 §7; C10.7) | **Wave T** (Translations owner — shared file, single owner) |
| `src/features/leave/query-keys.ts` | **NO CHANGE** (reference only) | — |
| `src/features/leave/constants/leaveConstants.ts` | **NO CHANGE** (reuse) | — |
| `src/app/authorization/permissions.ts` | **NO CHANGE** (reuse) | — |
| `src/services/api/apiError.ts` | **NO CHANGE** (reuse) | — |

### 4.3 Ripple-check-only consumers (verify compile/behavior; NO edits)

| File | Why checked |
|---|---|
| `src/features/leave/pages/CreateLeaveBalancePage.tsx` | consumes `useLeavePolicies` (:48), `p.leaveTypeName` (:66), `leavePolicy.types` select/zod-number (:82, :188-204) |
| `src/features/leave/pages/UpdateLeaveBalancePage.tsx` | consumes `useLeavePolicies` (:62), `p.leaveType`/`p.leaveTypeName` (:69-81), select (:246-262) |
| `src/features/leave/pages/LeaveBalanceListPage.tsx`, `LeaveBalanceReportsPage.tsx`, `MyLeaveBalancePage.tsx` | entitlement surfaces (D5) — confirm untouched |
| `src/features/leave/types/leave.types.ts`, `specialLeave.types.ts` | enum 0–9 / SpecialLeaveType reference values (D6, D-I1) |
| BE D5 consumers (A1 §9 table) | `LeaveBalanceGeneratorService.cs`, `EmployeeLeaveService.cs`, `EmployeeSpecialLeaveService.cs` — diff must be empty |

---

## 5. File ownership conflicts & sequencing

| Conflict file | Overlapping changes | Resolution |
|---|---|---|
| `AppRouter.tsx` | LP3-04 route wrappers + D-C1 new `:id` route (both A2, both Wave 3) + **external**: SuperAdmin Portal deferred integration window also plans route edits (`AppRouter.tsx:218-226`, per TODO § SuperAdmin Wave 3) | Single owner: Wave 3 agent edits leave-policy block (`:461-475`) only; SuperAdmin window is a separate non-overlapping block — coordinate timing, disjoint line ranges |
| `LeavePoliciesPage.tsx` | LP3-01 display, L-C2, L-C3, skeleton, `enabled` call-site, `onError`, row-click→details (D-C1) — spans A2 sequence steps 1–2 and step 7 | **Whole file owned by Wave 3** (contract-dependent reads require Wave 2 types first; row-click requires Wave 3 details route). Wave 2 must not touch it |
| `useLeavePolicies.ts` | LP3-03 (invalidation) + LP3-04 (enabled option); consumed by balance pages | **Whole file owned by Wave 2**; changes backwards-compatible (optional param default true); Wave 3 only edits the call-site |
| `leavePolicy.types.ts` | LP3-01 shape, payload types, consumed by balance pages | **Whole file owned by Wave 2**; adapter keeps domain numeric so ripple-check consumers compile without edits |
| `CreateLeavePolicyPage.tsx` / `UpdateLeavePolicyPage.tsx` | contract changes + D-C2/D-C4 + onError (A2 sequence splits steps 1/2) | Each file wholly in **Wave 2** (file-level non-overlap beats step-level ordering; D-C2/D-C4 are same-file edits) |
| `translations.ts` | Wave T keys; shared with all i18n workstreams | **Dedicated single owner (Wave T)**; run after Wave 2 (schema/messages settled) and before Wave 3 final verification; interim fallbacks allow Wave 3 to proceed without it |
| `LeavePolicyDetailPage.tsx` | new file | Wave 3 (only writer) |
| Balance pages | none permitted | Ripple-check-only by Wave 2 + Wave 3 agents at each verification gate |
| BE: `LeavePolicyService.cs` vs D5 services | auto-calc lives in policy service; D5 services untouched | Wave 1 owns policy files only; D5 files = diff-empty check |

---

## 6. Implementation waves — **ALL PENDING / NOT STARTED** (future 3-agent implementation phase; no work authorized by this spec)

Ownership is **non-overlapping by file**; each wave verifies before the next begins.

| Wave | Owner | Scope (files) | Exit criteria |
|---|---|---|---|
| **Wave 1 — Backend contract** | Agent B-backend | §4.1 BE files (DTOs, mappings, validators, service; controller verify-only; **seeder Sick 22→24 — approved per D-I7**) | BE build green; contract + validation tests pass (§7.1/7.2); D5 files diff-empty; **D-I1/D-I2/D-I7 resolutions consumed** (validators + no-Create-isActive + seed fix); D-I10 cells left at current behavior with explicit note if declined |
| **Wave 2 — FE contract + forms** | Agent A-frontend | `leavePolicy.types.ts`, `leavePolicyApi.ts`, `leavePolicySchemas.ts`, `useLeavePolicies.ts`, `CreateLeavePolicyPage.tsx`, `UpdateLeavePolicyPage.tsx` | `tsc -b` 0; scoped eslint 0; balance pages compile untouched; adapter verified against Wave 1 wire shape; **Create page has NO isActive field (D-I2 Option A); Special-classified forms force requiresBalance=false (D-I1)** |
| **Wave 3 — FE list + details + router** | Agent C-frontend | `LeavePoliciesPage.tsx`, `LeavePolicyDetailPage.tsx` (new), `AppRouter.tsx` | `tsc -b` 0; scoped eslint 0; list/details/authorization manual checks pass (§7.5–7.7); balance pages untouched |
| **Wave T — Translations** | Translations owner (single file) | `translations.ts` EN+AR new keys (C10.7 list) | i18n audit parity (EN/AR key counts); can overlap Wave 2/3 development but must land before final verification or fallbacks documented |

**Sequencing rationale:** Wave 1 first (FE adapter/forms need the real wire shape incl. `leaveTypeName`/`isActive`); Wave 2 before Wave 3 (list page reads renamed/normalized domain fields); Wave T parallelizable but single-owner; ripple-checks run at every wave exit. A2's 7-step repair sequence is preserved *within* Waves 2–3 (contract-independent list fixes that share a file with contract fixes are co-located in Wave 3 to satisfy file non-overlap).

---

## 7. Verification strategy

**Reality constraint (reused from prior audit):** the frontend repo has **NO test infrastructure** — no vitest/jest dependency, no `test` script in `package.json`, zero `*.test.*`/`*.spec.*` files. Therefore: (a) automated FE tests are unavailable today; (b) adding test infra is a **decision item** (not implemented by this spec); (c) verification leans on static type/lint/build gates + targeted manual/browser checks. Backend test-infra status was **not verified this phase** (backend `Tests/` directory mentioned historically in TODO — unconfirmed) → BE test execution = confirm-capability decision item. **Nothing in §7 has been run by this spec.**

> **Four-agent wave note (2026-11-08):** the rows below encode the pre-wave model in places (DPM-driven Annual/Sick, Special "max manual", `requiresBalance` client rows). The latest confirmed rules and their verification scenarios — including edge cases — are specified in **§11**; where a §7 case text conflicts with §11, verify against §11. Nothing in §7 or §11 has been executed.

| # | Category | Method | Cases | Status |
|---|---|---|---|---|
| 7.1 | Backend contract tests | BE test project (if capable): DTO serialization/mapping tests | response contains `leaveTypeName`+`isActive`; `maximumDaysPerYear` key; `leaveType` string + `leaveTypeId` int; delete = `{success,message}` no `data`; Create/Update binding (DPM optional, max auto-ignored for Annual/Sick, Update `isActive` persists, Update has no `leaveType`) | **PENDING** (test-infra confirm first) |
| 7.2 | Backend validation tests | BE validator/service tests | matrix rows (Annual/Sick: DPM required + auto max; Emergency: DPM absent→0, max required; **Special-classified {7,8,9}: DPM absent→0, max manual, `requiresBalance` MUST be false — D-I1**; others: per C2); cross-field both DTOs; duplicate leaveType 400; Unknown(0) **iff D-I10(a)**; Update cross-field gap **iff D-I10(b)**; DPM sentinel 0 vs absent | **PENDING** |
| 7.3 | Frontend TypeScript checks | `npx tsc -b` (exit 0) after each wave; `npx eslint <changed files>`; full `npm run lint`; `npm run build` | whole project compiles incl. adapter; no balance-page regressions | **PENDING** (per wave; commands not run by this spec) |
| 7.4 | Frontend form validation | Static zod-vs-matrix review (no runner) **+** manual browser submission checks; **decision item:** introduce vitest (or similar) for schema unit tests — not implemented here | cross-field message shown; type-dependent requiredness; computed max read-only; DPM hidden types submit 0 / omit on update; invalid-id/404 branches | **PENDING** |
| 7.5 | CRUD integration (manual/browser) | Dedicated-browser checklist (repo convention: CDP profile sessions per prior TODO) | create each type (1,2,3, Special-classified {7,8,9} per D-I1, 4/5/6) → list shows max/name/type correctly; **create sends no `isActive` and yields `isActive = true` (D-I2 Option A)**; update DPM/max/isActive → persisted; delete → list refresh + detail 404; snackbar/error surfacing | **PENDING** (requires running FE+BE+auth session) |
| 7.6 | Authorization checks | Restricted-account pass (View-only; **note:** prior sessions lacked a restricted account — ESC C4-9 precedent) + network-tab observation | View-only: list gated (no pre-guard request), details route reachable, edit/create/delete denied; Create-hold: create gated; inert route props still inert | **PENDING** (account provisioning = decision item) |
| 7.7 | List/details/cache behavior | Manual + network tab | delete invalidates detail (no stale form flash); page clamped after delete/filter; three empty-state branches; `enabled:false` fires no request; RQ retry/staleTime defaults unchanged | **PENDING** |
| 7.8 | D5 entitlement regression | (a) git-diff guard: all §4.1 read-only files + §4.3 balance pages diff-empty; (b) BE test/spot-check: generator still reads `RequiresBalance`/`LeaveType`/`MaximumDaysPerYear`/`DaysPerMonth` at A1 §9 line refs; (c) **seeder Sick = 24 after the D-I7 seed fix AND legacy DB rows untouched (no backfill)**; (d) new Annual/Sick policy: stored max = round(DPM×12) and cap enforcement still functions | **PENDING** — highest-priority regression gate before Wave 1 exit |
| 7.9 | Browser/visual | Dedicated CDP session (repo convention): EN+AR RTL, light/dark, details page rendering | **PENDING** |
| 7.10 | Translation parity | i18n audit script (existing `i18n-audit.cjs`) after Wave T | EN/AR key parity for new keys | **PENDING** |

---

## 8. Database migration conclusion

**Conclusion: NO DATABASE MIGRATION REQUIRED for the consolidated Leave Policy specification.**

Evidence (reused from A1 §8.3, not re-derived here):

| Spec change | Schema needed? | Evidence |
|---|---|---|
| `isActive` in response | No — column exists | `Domin/Common/BaseEntity.cs:15`; `ApplicationDbContextModelSnapshot.cs:2613-2614` (`bit`, NOT NULL) |
| `isActive?` in Update + service persist | No — existing column | ditto |
| `leaveTypeName` in response | No — derived in mapping (`LeaveType.ToString()`) | `LeavePolicyMappings.cs:17` |
| Optional `daysPerMonth` (D2) | No — DTO nullability only; column stays `decimal(5,2)` NOT NULL; service defaults 0 (seeder precedent) | `LeavePolicy.cs:10`; snapshot `:2609-2611`; `LeavePolicySeeder.cs:57` |
| Auto-calc `maximumDaysPerYear` (D3) | No — computed into existing `int` column | snapshot `:2625-2626`; A1 §5.3 (no auto-calc exists today; net-new service logic) |
| Wire key `maximumDaysPerYear` retained | No | already the DTO/JSON key |
| `leaveType` excluded from Update | No | no behavior change |

The only change that *could* justify a migration — making `DaysPerMonth` truly nullable — is explicitly **not required** by D2 as written (D2 demands the *request field* be optional; `0` already encodes "not applicable" repo-wide; A1 §8.1).

**Separate item (RESOLVED by D-I7, 2026-11-08 — still NOT part of the migration conclusion):** the seed-drift fix is a **seeder code-constant change only** (seeded Sick `MaximumDaysPerYear` 22 → 24 in `LeavePolicySeeder.cs`) approved for Wave 1. **No one-time backfill** of legacy Annual/Sick rows; no existing record, balance, entitlement, or historical row may be modified; legacy rows retain their persisted values. Because it is code-only (no schema, no data migration), it does not alter the **NO MIGRATION** conclusion above.

---

## 9. TODO update record

- **File:** `C:\Users\Hashem\source\repos\MicroERP.Frontend\scripts\i18n-pending\TODO.md`
- **Method:** append-only at EOF; all pre-existing content (753 lines, including the prior "Leave Policy frontend audit (2026-11-08)" section and the SuperAdmin Wave 3 section) preserved byte-for-byte; no reordering, no rewriting, no duplicate audit section, no second TODO file created.
- **Section title appended:** `## Leave Policy contract & repair specification (2026-11-08) — 3-agent planning phase (NO implementation)`
- **Content gist of the appended section:**
  - (a) **Completed audit findings** — referenced (not duplicated): prior `## Leave Policy frontend audit (2026-11-08)` section, IDs LP3-01…LP3-06, L-C2, L-C3, D-C1, D-C2, D-C4 (all CONFIRMED, still OPEN pending implementation); verified-fine items recalled by name only.
  - (b) **Approved product decisions D1–D6** — listed as frozen (existing-enum LeaveType source; Emergency manual max/DPM-not-required; Annual/Sick manual DPM + auto max ×12; IsActive must persist; D5 untouched; type-dependent table).
  - (c) **Pending specification items** *(state as originally appended — superseded for D-I1/D-I2/D-I7 by (f) below)* — A1/A2 disagreements and open questions with dispositions: D-I1 "Special" mapping (NEEDS-PRODUCT-DECISION, A1 BLOCKED vs A2 {7,8,9}), D-I2 Create `isActive` (NEEDS-PRODUCT-DECISION, A1 excluded vs A2 checkbox), D-I7 seed drift/backfill (NEEDS-PRODUCT-DECISION = A1 Q2 + A2 §12.8), D-I8 IsActive×entitlement (out of scope, A1 Q3), D-I9 D6 extension for types 4/5/6/7/8/9 (A1 Q4), D-I10 BE hardening Unknown(0) + Update cross-field gap (A1 Q6), D-I3 leaveTypeName localization residual (A1 Q5); resolved items noted (D-I4 auto-calc aligned, D-I5 DPM sentinel confirmed, D-I6 Update leaveType excluded, numeric Create leaveType confirmed).
  - (d) **Future implementation tasks** — Waves 1 (BE contract), 2 (FE adapter+forms), 3 (FE list+details+router), T (translations) with non-overlapping file ownership; **explicitly PENDING / NOT STARTED**; implementation NOT AUTHORIZED by this entry.
  - (e) **Verification tasks** — the §7 categories (BE contract tests, BE validation tests, FE tsc/eslint/build, FE form validation incl. test-infra decision item, CRUD integration, authorization, list/details/cache, D5 regression, browser, i18n parity) — **all PENDING**; no-test-infra reality restated.
  - Plus: migration conclusion (NO MIGRATION; Q2 data-fix = separate optional), dependency/conflict summary, and the explicit statements: **"Implementation NOT AUTHORIZED; no source files modified; builds/tests NOT RUN."**
  - **(f) Decision-update addendum (second append-only section, same file, 2026-11-08):** records that product resolved **D-I1** (Special = business classification; no enum value; Special-classified ⇒ `requiresBalance = false`; examples {7,8,9}; Emergency separate; no reverse inference), **D-I2** (Option A: no Create-side `isActive` anywhere; backend defaults true; Update unchanged), and **D-I7** (Option B + seed fix: seeder 22→24 code change in Wave 1; NO backfill; existing rows/balances/historical records untouched); all three specs updated in place; remaining open items D-I8, D-I9, D-I10, D-I3 localization residual; implementation still NOT AUTHORIZED.
  - **(g) Four-agent documentation wave addendum (third append-only section, same file, 2026-11-08):** section title `## Leave Policy confirmed LeaveType rules (2026-11-08) — four-agent documentation wave (NO implementation)`. Records the latest confirmed rules across the three specs (D-I3/D-I8 RESOLVED Option A; Special membership confirmed {5,6,7,8,9}; `RequiresBalance` automatic derivation map; Annual/Sick two-way `MaximumDaysPerYear` ↔ `MaximumDaysPerRequest` with FE-computes/BE-validates-no-recalc; two-decimal precision + required/zero rules; Emergency/Unpaid no-limit-fields; Special `MaximumDaysPerRequest` integer-only + service duration source; negative-balance conditional + clear-to-zero + BE enforcement; Seeder→Leave Balance→Background dependency with verified facts; `MaximumDaysPerRequest` verified net-new), the unresolved register (Unpaid cap conflict, Emergency initial balance, rounding `28/12`, D-I9/D-I10/D-I11 preserved, `DaysPerMonth`/D3 auto-calc tension), the file list updated in place, and explicit NOT-AUTHORIZED statements. Append-only byte-prefix SHA256 verified after the append.

---

## 10. Limitations / blockers

1. **~~Two decisions block final FE/BE cell completion~~ RESOLVED (2026-11-08):** **D-I1** ("Special" → business classification over {7,8,9} with `requiresBalance = false`; §2/§3 markers removed) and **D-I2** (Create `isActive` → Option A; no field/key anywhere on create) are answered; all affected cells in §1–§4 are synchronized. **Still open:** D-I9 (D6 extension for 4/5/6) and D-I10 (BE hardening) — these keep `[DECISION PENDING]` markers. ~~D-I8~~ and ~~D-I3 localization residual~~ are **RESOLVED — Option A (four-agent wave, 2026-11-08)**; the four-agent unresolved register (rounding, Emergency initial balance, Unpaid cap, `DaysPerMonth`/D3 tension) lives in A1 §10 Q8–Q11, A2 §12 items 13–16, and §11 below.
2. **~~D-I7 (seed drift/backfill) blocks any data correction~~ RESOLVED (2026-11-08):** Option B + seed fix approved (seeder code constant 22 → 24 in Wave 1); **no data correction of legacy rows is planned** — default = no data change (no backfill), balances/entitlements/historical records untouched.
3. **No frontend test infra** (prior-audit verified): automated FE test execution impossible without a test-infra decision; verification strategy compensates with static gates + manual/browser checks — runtime checks remain PENDING and were not run here.
4. **Backend test-infra capability unverified this phase** (read-only scope did not extend to assessing the backend test project) — 7.1/7.2 execution gated on a capability confirmation.
5. **No runtime/browser verification performed** (no builds, tests, lint, git, API calls, or browser sessions by this spec).
6. **~~A1 Q5 localization~~ RESOLVED — D-I3 Option A (four-agent wave, 2026-11-08):** `leaveTypeName` stays derived from the enum name; no localization scope; the "may touch D1's no-LeaveType-CRUD boundary" branch is withdrawn (A1 §10 Q5, A2 §12 item 11). Historical note preserved: if product ever reverses this, it would be net-new scope.
7. **Restricted (View-only) test account** does not exist per prior sessions (ESC C4-9 precedent) — 7.6 needs an account-provisioning decision.
8. **SuperAdmin deferred integration** also targets `AppRouter.tsx` (different block) — cross-window coordination required (not a blocker; disjoint line ranges).

---

## 11. Four-agent wave — integration, oracle & verification scenarios (2026-11-08; documentation only)

Terminology identical to Agent-1 §11 and Agent-2 §13 and the TODO four-agent section. Supersedes contradicting cells in §1/§3/§7 via pointers; historical text preserved. **Nothing here has been executed.**

### 11.1 FE↔BE interaction (latest confirmed rules)

| Concern | Frontend | Backend |
|---|---|---|
| `RequiresBalance` | display read-only (reflection) only; **never sends a controlling value** | **derived from `LeaveType`** (A1 §11.1 map); authoritative; rejects/ignores any client-supplied value |
| Annual/Sick limits | user picks one of `MaximumDaysPerYear` / `MaximumDaysPerRequest`; computes + syncs the other; **sends both** in payload | **does not recalculate**; **validates the relationship** (`MaxPerRequest = MDY / 12` ↔ `MDY = MaxPerRequest × 12`); **rejects inconsistent pairs**; enforces precision/sign/required rules |
| Emergency / Unpaid | renders **no** limit inputs; sends no user-entered limit values for them | no limit fields accepted as user-entered values for these types; `RequiresBalance` = true (Emergency) / false (Unpaid) by derivation; **no alternative field invented** |
| Special (5,6,7,8,9) | renders **only** `MaximumDaysPerRequest` (integer ≥0, required incl. 0, independent per type); `RequiresBalance` not user-controlled | validator accepts integer ≥0 only (no decimals); Special service uses `MaximumDaysPerRequest` as per-request duration source; no annual cumulative cap |
| Negative balance (Annual/Sick) | `MaxNegativeDays` visible iff `AllowNegativeBalance = true`; toggle-off clears value to **0** in state + payload | enforces consistency (maxNeg = 0 when allow = false; negatives rejected) — D-I10(b) sub-question still open (A1 §10 Q6) |
| `IsActive` | Create: absent, never sent; Update: sent | Create: defaults true, ignores/does not accept client value; Update: persists; D-I8 Option A gating = future-wave BE work (§2 D-I8) |
| `leaveTypeName` | adapter derives or prefers BE-provided value | derived from enum name (D-I3 Option A; no localization) |

### 11.2 Validation oracle (BE authoritative; FE parity mirror)

| # | Rule | Enforcement side | Status |
|---|---|---|---|
| O1 | `RequiresBalance` = f(LeaveType) per A1 §11.1 map; not client-editable | BE authoritative; FE does not send control | **CONFIRMED** |
| O2 | Annual/Sick: both limit fields required when displayed, incl. `0`; `null` ≠ `0` | BE validate + FE zod | **CONFIRMED** |
| O3 | Annual/Sick: max 2 decimal places; negatives rejected; zero allowed; not restricted to multiples of 12 | BE validate + FE zod | **CONFIRMED** |
| O4 | Annual/Sick: relationship consistency of the pair; inconsistent → reject | BE (FE mirrors via sync) | **CONFIRMED** |
| O5 | Rounding when a division by 12 exceeds 2 decimals (`28 / 12`) | — | **UNRESOLVED (no rule; do not invent)** |
| O6 | Special: `MaximumDaysPerRequest` integer ≥0, required incl. 0, per-type independent; no MDY/allowNeg/maxNeg shown | BE validate + FE form/zod | **CONFIRMED** |
| O7 | Emergency: no limit fields; `RequiresBalance = true` auto | BE + FE visibility | **CONFIRMED** — but **O7b initial-balance determination UNRESOLVED** |
| O8 | Unpaid: no limit fields; `RequiresBalance = false` auto | BE + FE visibility | **CONFIRMED** — but **O8b annual-cap conflict UNRESOLVED** |
| O9 | `AllowNegativeBalance`/`MaxNegativeDays` only Annual/Sick; maxNeg visible iff allow=true; toggle-off ⇒ clear to **0**; BE enforces | BE + FE | **CONFIRMED** (D-I10(b) still open separately) |
| O10 | `IsActive` Create/Update semantics (D-I2 Option A) | BE + FE | **CONFIRMED** |
| O11 | D-I8 deactivation semantics (Option A) | BE (future wave) + FE save flow | **CONFIRMED as decision**; implementation pending a future wave |
| O12 | `DaysPerMonth` fate + D3 BE auto-calc vs. two-field no-recalc rule | — | **UNRESOLVED (tension recorded; A1 Q11 / A2 §12.16)** |

### 11.3 Seeder → Leave Balance → Background chain

- **Verified (read-only, this wave):** `LeavePolicySeeder.cs` creates policy records/defaults (Ids −1..−9) with `RequiresBalance` matching O1 (`:27,45,63` true; `:81,99,117,135,153,171` false) and Sick DPM 2 (`:35-39`, D-I7 fix target 22→24); `LeaveBalanceGeneratorService : ILeaveBalanceGenerator` (`…Services/LeaveBalanceGeneratorService.cs:9`; scoped registration `Application/DependencyInjection.cs:145`) reads `LeavePolicies` (`:43-45`); `YearlyLeaveBalanceJob : BackgroundService` (`Infrastructure/BackgroundJobs/YearlyLeaveBalanceJob.cs:7`; `AddHostedService` at `Infrastructure/DependencyInjection.cs:89`) resolves `ILeaveBalanceGenerator` and awaits `GenerateForYearAsync(DateTime.UtcNow.Year, …)` every 24 h (`:20-37`).
- **Intended (confirmed; not yet implemented):** seeder creates policies → Leave Balance Service reads them → Background relies on LBS; Background must **not** duplicate Leave Policy calculations; LBS must be **reviewed/aligned** with the new fields/per-type behavior (O1–O12); Special service switches to `MaximumDaysPerRequest`.
- **Verification implication:** a future wave must confirm (a) seeder values still satisfy O1/O6 after any seed change (D-I7: Sick 24), (b) the background job still routes through `ILeaveBalanceGenerator` (no parallel calc path introduced), (c) legacy DB rows untouched (no backfill), (d) inactive-policy gating (D-I8) lands **only** at the two verified read-points — without creating a second balance-calculation path.

### 11.4 Special service behavior

- **Confirmed:** Special request max duration = policy `MaximumDaysPerRequest` (independent per type; integer ≥0); **no annual cumulative cap**; `MaximumDaysPerYear` must not be the duration source.
- **Verified current code (read-only):** `EmployeeSpecialLeaveService.cs:64,117-130` currently resolves the policy and uses `MaximumDaysPerYear` → the confirmed rule is an **intended change for a future wave**; not modified now.
- **Verification implication:** future tests must assert a Special request of `MaximumDaysPerRequest + 1` is rejected and one of exactly `MaximumDaysPerRequest` (and `0`-policy edge) behaves per validator — pending the field's existence (net-new, A1 §11.10).

### 11.5 Verification scenarios — CONFIRMED expectations (run only in a future authorized wave; all PENDING)

| ID | Scenario | Expected (confirmed) |
|---|---|---|
| V1 | Create Annual with `MaximumDaysPerYear = 30` selected | payload contains both `30` and `2.50`; BE accepts (relationship holds, 2 dp) |
| V2 | Create Sick with `MaximumDaysPerRequest = 2` selected | payload contains `24` and `2`; BE accepts |
| V3 | Send inconsistent pair (e.g. MDY 30 + MaxPerRequest 3) | **BE rejects (400)**; FE sync prevents this from the UI |
| V4 | Send `null` (or omit) a displayed limit field | **rejected** — required when displayed, incl. zero |
| V5 | Send limit value `0` for Annual/Sick and for Special | **accepted** (zero valid) |
| V6 | Send negative limit value | **rejected** |
| V7 | Send >2 decimals (e.g. `2.505`) | **rejected** (max 2 dp) |
| V8 | Toggle `AllowNegativeBalance` true→false with stored/sent `maxNegativeDays > 0` | FE clears to **0**; BE enforces `maxNeg = 0` when allow=false |
| V9 | Create any type with client `requiresBalance` contradicted/absent | value follows O1 map regardless; client cannot control |
| V10 | Create Emergency/Unpaid | no limit inputs rendered; no user-entered limit values sent; `RequiresBalance` true/false respectively |
| V11 | Create Special (each of 5,6,7,8,9) with independent `MaximumDaysPerRequest` | per-type values persist independently; integer ≥0 only |
| V12 | Create (no `isActive` key) | `IsActive = true` in response |
| V13 | Update `isActive` true→false | persisted; **no** balance/entitlement/history changes; no pending/approved requests auto-cancelled (D-I8 Option A) |
| V14 | Reactivate after deactivation | new entitlements/requests allowed; **no duplicate** entitlements (D-I8 Option A) |
| V15 | Seeder output (fresh seed) | `RequiresBalance` per O1; Sick `MaximumDaysPerYear = 24` (D-I7); legacy DB rows unchanged (no backfill) |
| V16 | Background yearly job | routes through `ILeaveBalanceGenerator` only; no duplicated policy-calculation path |
| V17 | `leaveTypeName` on responses | enum-name-derived string (D-I3 Option A); no localization lookup anywhere |
| V18 | FE static gates (per §7.3) | `tsc -b` 0, scoped eslint 0, balance pages compile untouched — **PENDING, not run** |

### 11.6 Verification scenarios — UNRESOLVED (record only; no pass criteria — do not invent)

| ID | Open question | Why blocked |
|---|---|---|
| U1 | Rounding of divisions exceeding 2 decimals (`28 / 12`) | no approved rounding rule (A1 Q8 / A2 §12.13) |
| U2 | Emergency initial balance determination | `RequiresBalance = true` with no limit fields (A1 Q9 / A2 §12.14) |
| U3 | Unpaid annual cap — exists via another field/mechanism or not at all | conflicting statements (A1 Q10 / A2 §12.15) |
| U4 | `Unknown(0)` Create rejection; Update cross-field gap (D-I10 a/b) | still NEEDS-PRODUCT-DECISION |
| U5 | Types outside D6 / D6 text (D-I9) | still open (narrowed by confirmed Special membership) |
| U6 | `DaysPerMonth` fate + D3 BE auto-calc vs. two-field no-recalc | tension recorded, not side-picked (A1 Q11 / A2 §12.16 / §2 D-I4 note) |

### 11.7 Supersession pointers (this section)

§11 governs over contradicting cells in: §1 agreement-table rows for Annual/Sick auto-calc and Special max; §3 C2/C3/C6 field rows for `requiresBalance` client control, DPM-driven Annual/Sick, and Special "max manual"; §7.1/7.2/7.4/7.5/7.8 case texts predating the two-field model. All such cells remain as historical record. D-I4/D-I5/D-I6 resolutions are **not** withdrawn except for the explicitly noted D-I4 tension (§2).

---

*End of specification. Original phase: only two files were written — this deliverable and an append-only section in `scripts/i18n-pending/TODO.md`. Update pass (2026-11-08, product decisions D-I1/D-I2/D-I7): this file plus `Agent-1-Backend-Contract-Spec.md` and `Agent-2-Frontend-Repair-Spec.md` were edited in place and a second append-only addendum was appended to `scripts/i18n-pending/TODO.md`. Four-agent documentation wave (2026-11-08): D-I3/D-I8 resolved Option A; this file (header, §2, §3 intro, §7, §9(g), §10, new §11) plus A1 (header, §3.2/§3.3, §4.1, §7, §10, new §11) and A2 (header, §3/§4/§5/§7 banners, §12.11–16, new §13) edited in place; a third append-only section was appended to `scripts/i18n-pending/TODO.md` with byte-prefix SHA256 verified. All inspected source (frontend + backend) was read-only throughout. No builds, tests, lint, git, migrations, DB, API/DTO/validator/controller/service/mapping/seeder/background/frontend/translation code, or entitlement (D5) changes were performed. Implementation NOT AUTHORIZED.*
