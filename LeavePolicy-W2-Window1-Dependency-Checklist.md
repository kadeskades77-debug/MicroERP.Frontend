# Leave Policy Window 2 — Window 1 Dependency Checklist

**Window:** Leave Policy — Window 2 (Documentation & Planning, read-only) · **Date:** 2026-11-10 · **Owner:** Coordinator
**Purpose:** Verify, from Window 2's read-only inspection, exactly what Window 1 delivered, what it still owes, and what Window 2 must not touch. Every line is evidence-backed (static reads of the post-W1 backend, 2026-11-10).
**Legend:** **[DONE]** delivered & verified · **[OWED]** required by a decision/record but not found · **[UNKNOWN]** cannot be verified without access this window lacked · **[NOT-OURS]** Window-1-owned — Window 2 must not modify.

---

## 1. `MaximumDaysPerRequest` (D6 / Q-B3) — the core W1 contract

| Item | Status | Evidence |
|---|---|---|
| Entity property | **[DONE]** | `Domin\Entities\Policies\LeavePolicy.cs:17` |
| Create/Update/Response DTOs | **[DONE]** | `CreateLeavePolicyDto.cs:22`, `UpdateLeavePolicyDto.cs:17`, `LeavePolicyDto.cs:28` |
| Migration + column (non-null, default 0) | **[DONE]** | `Migrations\20261109230804_AddLeavePolicyMaximumDaysPerRequest.cs:13-18` |
| Existing-record defaults/backfill = 0 for rows −1…−9 | **[DONE]** | same migration `:20-81` (`UpdateData`); snapshot `:2658…:2770` |
| CRUD validation (≥0) | **[DONE]** | `CreateLeavePolicyDtoValidator.cs:42-44`, `UpdateLeavePolicyDtoValidator.cs:40-45` |
| Service persistence (create + conditional update) | **[DONE]** | `LeavePolicyService.cs:110`, `:251-253` |
| Mapping + W1 tests covering store/update/reject-negative | **[DONE]** | `LeavePolicyMappings.cs:29`; `LeavePolicyServiceTests.cs:228-253, 493-520, 580-604` |
| Seeder literals (per-type values) | **[OWED / R1]** | seeder sets none → implicit 0 everywhere; **values undefined by any decision** → unresolved R1 |
| Consumption: Special duration reads `MaximumDaysPerYear`, not MDPR | **[W2 gap, blocked on R1]** | `EmployeeSpecialLeaveService.cs:122, :129` |
| Consumption: general per-request cap enforcement site | **[OWED / Q-6]** | no enforcement anywhere; site unassigned |
| FE contract (`maximumDaysPerRequest` in `src`) | **[UNKNOWN / R4]** | 0 matches in frontend `src` (static drift) |
| **Window 2 rule** | **[NOT-OURS]** | D6: W2 consumes only; **must not modify or redesign the field** |

## 2. Leave Policy service/DTO/test surface (W1-owned files)

| Item | Status | Evidence / rule |
|---|---|---|
| `RequiresBalance` derived server-side (field removed from Create DTO) | **[DONE]** | `LeavePolicyService.cs:116`, `RequiresBalanceFor :310-316`; `CreateLeavePolicyDto` has no field |
| Annual/Sick `MDY = round(DPM×12)` auto-calc, client MDY ignored | **[DONE]** | `LeavePolicyService.cs:120-128` (Create), `:232-242` (Update); tests `:313`, `:646` |
| Emergency manual MDY preserved | **[DONE]** | `LeavePolicyService.cs:243-248` |
| Negative-balance pair restricted to Annual/Sick + forced-zero + `>0` rule (§2.7) | **[DONE]** | `:139-152`, `:216-229`; validators `:47-52` / `:48-53` |
| `Unknown(0)` rejection (service + validator) | **[DONE]** | `LeavePolicyService.cs:86-88`; validator `:17-19` |
| Update-side `IsActive` editable/applied | **[DONE]** | `LeavePolicyService.cs:264-266`; `UpdateLeavePolicyDto.cs:20` |
| Duplicate-`LeaveType` guard | **[DONE]** | `LeavePolicyService.cs:91-99` |
| CRUD test suite (~24 tests, InMemory) | **[DONE — execution UNKNOWN/V-3]** | `Tests\MicroERP.LeavePolicyTests\LeavePolicyServiceTests.cs` (662 lines); bin artifact exists; **pass/fail not verified** |
| Leave Policy feature files (`LeavePolicies/**`, `LeavePolicyController`, policy tests, FE leave-policy pages) | **[NOT-OURS]** | W2 must not edit (recalculation workflow must live in the balance layer, consuming the policy contract read-only) |

## 3. Hand-offs Window 1 still owes (or that cannot be confirmed)

| # | Hand-off | Status | Evidence / impact |
|---|---|---|---|
| **H-1** | **§2.11 / Q-B7 trigger + integration contract** (HR-choice interaction for entitlement reduction; W1 documents the contract if it does not build the interaction) | **[OWED / R5]** — no W1 Phase 6 final report or §2.11 contract found at frontend repo root; `LeavePolicyController` is CRUD-only (no preview/choice endpoint) | Blocks Q-B7 **apply** wave (preview design can start) |
| **H-2** | **U3 / accrual-architecture findings** (`TODO.md` W1 §: "cross-service accrual…" deferred; generator proration site deferred) | **[OWED]** — findings document not found | U3 monthly distribution remains blocked (Q-4) |
| **H-3** | **FE track for C-19** (naming `maxDaysPerYear`, stop sending `requiresBalance`, add `maximumDaysPerRequest`, `isActive` round-trip) | **[UNKNOWN / R4]** — static drift re-confirmed in W2 (`leavePolicy.types.ts:8,18,27`; `CreateLeavePolicyPage.tsx:98` sends `requiresBalance`) | G-9 FE work and integration tests must confirm status first |
| **H-4** | **W1 test run results** | **[UNKNOWN / V-3]** — build artifacts only | Baseline confidence for regression waves |
| **H-5** | **D-I8 consumer filtering wave assignment** (semantics decided: `IsActive=false` blocks new entitlements; implementation "recorded for a future wave") | **[OWED to some wave]** — not assigned to a W2 agent explicitly; surfaces as C-03 gap | W2 roadmap includes it under Option B + request lookups (needs authorization) |

## 4. What Window 1 explicitly deferred TO Window 2 (W1 Phase 0 §4 + mission §2.4/§2.6)

| Deferred item | W2 status |
|---|---|
| (1) **Leave Policy Seeder behavior** (Sick 22→24 content per D-I7) | Registered; **edit not authorized** (R1+R2); roadmap Wave 4 |
| (2) **EmployeeSpecialLeaveService** (U-NEW-2 rewrite, MDPR switch) | Agent 1 report complete; blocked on Q-5/E-2 etc. |
| (3) **LeaveBalanceService** (C-05, C-18, Q-B7 workflow, manual CRUD caps) | Agent 2 report complete; Q-B7 blocked on R5/Q-3 |
| (4) **Background leave balance service/job** (C-06 gate, C-07 try/catch) | Agent 3 report complete; roadmap Waves 1–2 (safety, no product deps) |
| (5) **Cross-service accrual / U3** | Blocked (Q-4 stop-rule) |

## 5. Window 2 compliance statement (this window)

- Read-only over W1-owned files; **zero** modifications to entity, DTOs, migrations, services, validators, controllers, tests, seeders, or FE files.
- `scripts/i18n-pending/TODO.md` edited **only** by the Coordinator, append-only, with byte-level before/after verification.
- All W1 deliveries consumed as **facts**, not re-derived; all W1-owed items registered rather than assumed.

*End of document — Window 2, deliverable 4 of 6 coordinator documents.*
