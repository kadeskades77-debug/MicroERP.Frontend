# Leave Policy Window 2 — Architecture Gap Matrix

**Window:** Leave Policy — Window 2 (Documentation & Planning, read-only) · **Date:** 2026-11-10 · **Owner:** Coordinator
**Purpose:** Reconcile the Window 1 baseline audit findings **C-01…C-19** (`LeavePolicy-Architecture-Audit-Final.md`) against (a) code state after Window 1 implementation and (b) the ten confirmed Window 2 decisions (`LeavePolicy-Window2-Product-Decisions.md`). Also records coordinator-resolved conflicts and new Window 2 gap/edge-case identifiers.
**Status key:** **RESOLVED-BY-DECISION** = product ruling exists, code may still need work · **IMPLEMENTATION GAP** = required change, not authorized here · **PARTIALLY OBSOLETE / OBSOLETE** = baseline finding no longer fully accurate · **OPEN (no decision)** = defect/recommendation with no covering decision · **BLOCKED** = decision exists but safe implementation requires an unresolved input · **[RFI]** = needs runtime/DB evidence.
**Evidence convention:** file:line references are from the Window 2 agent reports (static reads, 2026-11-10, post-Window-1 code state).

---

## 1. Baseline findings C-01…C-19 — post-decision status

| ID | Baseline finding (audit) | Post-Window-1 / post-decision status | Decision(s) covering | Owner / next step | Evidence |
|---|---|---|---|---|---|
| **C-01** | `MaximumDaysPerRequest` absent repo-wide → per-request model unimplemented; Special duration uses `MaximumDaysPerYear` | **SUPERSEDED (field) + IMPLEMENTATION GAP (consumption).** Field now exists: entity `LeavePolicy.cs:17`, DTOs, migration `20261109230804` (default/`UpdateData` 0 for rows −1…−9), validators, mapping, tests. Seeder has no literals → all rows 0. Special duration still reads `MaximumDaysPerYear` (`EmployeeSpecialLeaveService.cs:122,129`); general per-request cap not enforced. | D6 (Q-B3) assigns field to W1 (delivered); consumption = W2, **blocked on R1** (seed values) | W2 impl wave: seeder values ruling (R1) → duration switch + general cap (E-11, Q-6) | Agent 3 §3.3; Agent 1 §9; Agent 2 D2 |
| **C-02** | `RequiresBalance` user-editable in Create/Update | **RESOLVED + IMPLEMENTED (W1).** Derived server-side (`LeavePolicyService.cs:116`, `RequiresBalanceFor :310-316`); field removed from `CreateLeavePolicyDto`; seeder map already matched. | W1 §2.1 derivation | None (regression tests only) | Agent 3 §7 C-02; Agent 2 §7 |
| **C-03** | `LeavePolicy.IsActive` dead: never read, not editable on Update | **PARTIALLY RESOLVED (W1) + IMPLEMENTATION GAP.** Update-side `IsActive` now editable/applied (`LeavePolicyService.cs:264-266`, `UpdateLeavePolicyDto.cs:20`). **Consumer filtering still absent** — generator (`LeaveBalanceGeneratorService.cs:43-45`), special lookup (`EmployeeSpecialLeaveService.cs:63-67`), general lookup (`EmployeeLeaveService.cs:163-166`), `GetAllAsync` (`LeavePolicyService.cs:36-38`). | D-I8 Option A decided semantics (blocks new entitlements); implementation "recorded for a future wave" → now a W2 gap | W2: implement filter at retrieval points as part of D10 (Option B) + request lookups (needs authorization) | Agent 3 §7; Agent 2 §8.5 |
| **C-04** | Sick seed violates ×12 (2/22); no backend relationship validation | **SPLIT.** *API half:* **resolved + implemented (W1)** — service auto-calcs `MDY = round(DPM×12)` for Annual/Sick, client MDY ignored (`LeavePolicyService.cs:120-128, :232-242`). *Seed half:* **IMPLEMENTATION GAP (W2-deferred)** — seeder still 2/22 (`LeavePolicySeeder.cs:37-39`); fix content decided (D-I7: 22→24), timing superseded to W2 (decisions doc §4); **edit not authorized** (needs migration authorization R2). | D-I7 content; W1 Phase 0 §4 timing | W2 impl wave: seeder 22→24 + migration authorization | Agent 3 §3.1–3.2 (S1); Agent 2 §8.7 |
| **C-05** | Update-then-approve consumes **zero** balance for Annual/Emergency (allocations zeroed `:665-668`, redistribution Sick-only `:672-772`) | **OPEN IMPLEMENTATION GAP** — unchanged; no decision covers the update path; approve trusts zeroed fields (`:898/:916/:934`). Highest-severity data-integrity defect. | none | W2 impl: recompute allocations for **all** types in `UpdateAsync` (extract shared allocation method) | Agent 2 §4 C-05, §7 #2 |
| **C-06** | Year-level gate makes yearly job near no-op; blocks backfill/crash recovery | **OPEN IMPLEMENTATION GAP** — unchanged (`LeaveBalanceGeneratorService.cs:169-175`); per-employee commits `:139-140`, no transaction → FS-2/FS-3 permanent-incomplete-year. D4 decision keeps proration but does not bless the gate. | none (audit recommendation stands) | W2 impl: replace year gate with per-(employee,year,type) completion (existing per-row guard + unique index) + race handling | Agent 3 §4.2–4.3; Agent 2 §7 #10 |
| **C-07** | `YearlyLeaveBalanceJob` no try/catch → unhandled exception stops host (.NET 8 default) | **OPEN IMPLEMENTATION GAP** — unchanged (`YearlyLeaveBalanceJob.cs:20-38`); no `HostOptions` in `Program.cs`; sibling `TrackingChallengeCleanupJob.cs:37-83` shows target pattern. | none (pure safety) | W2 impl: try/catch + `ILogger` mirroring sibling | Agent 3 §4.1 (FS-1) |
| **C-08** | General endpoint accepts Special `LeaveType` 5–9 | **RESOLVED-BY-DECISION (D4/U-NEW-5) + IMPLEMENTATION GAP.** No allowlist exists (`EmployeeLeaveService.cs:97-572`); update can set 5–9 (`:626-627`); FE still offers 9 types. Historical rows: intact by inaction — must stay untouched. | D4 (U-NEW-5/Q-B4) | W2 impl: service-level rejection (G-1) + FE options/zod tighten (G-9); update-path scope pending E-5 | Agent 1 §3/§4 C-08, §5 G-1/G-2/G-9 |
| **C-09** | `PUT api/employee-leaves/{id}` has zero max-duration/policy validation | **OPEN (no covering decision)** — unchanged (`EmployeeLeaveService.cs:577-806`); also can change type (E-5). MDPR enforcement site unassigned (Q-6). | none | Record; fix in implementation window alongside E-5 ruling | Agent 1 §2.4, §6 E-5 |
| **C-10** | Conflicting duration semantics (special=calendar vs general=working) | **RESOLVED-BY-DECISION (D3/U-NEW-4).** Dedicated path already calendar/compliant (`:301-343`); no date-code change required or authorized. Conflict remains reachable only via C-08 bypass (closes with D4 fix) and historical rows (no action). General rules unchanged by design. | D3 (U-NEW-4) | None beyond C-08 closure; historical rows = no action | Agent 1 §4 C-10 |
| **C-11** | Special restore/re-apply defects: full-`TotalDays` refund, clamp asymmetry, missing Sick→Annual branch, non-transactional | **RESOLVED-BY-DECISION (D2/U-NEW-2) + LARGEST IMPLEMENTATION GAP.** All four sub-defects still present (`EmployeeSpecialLeaveService.cs:362-527`); decision adds overlap-only amounts, general-record day exclusion, transaction, duplicate prevention. **BLOCKED on rulings** E-2 (overlap unit), E-3 (multi-year), E-7 (clamp), E-8 (dup-prevention design). | D2 (U-NEW-2) | W2 impl: rewrite both methods + transactions — **after** edge-case rulings | Agent 1 §2.3, §4 C-11, §5 G-3…G-6 |
| **C-12** | All leave validators registered but never executed; dead 3-type special allowlist | **PARTIALLY OBSOLETE.** *Correction to baseline:* `LeavePolicyService` **does** execute its validators (`:71-83`, `:178-190`, delivered by W1) — the blanket claim is inaccurate for Leave Policy. Still dead: `CreateLeaveDtoValidator`, `UpdateLeaveDtoValidator`, `RejectLeaveDtoValidator`, `CreateSpecialLeaveDtoValidator` (dead 3-type allowlist `:12-25` — latent trap), both balance DTO validators. No auto-validation anywhere. | none mandates execution | W2 impl: **fix allowlist 3→5 first (G-7)**, then choose wiring mechanism (G-8; manual `IValidator` precedent) | Agent 1 §4 C-12, §5 G-7/G-8; Agent 3 §6 |
| **C-13** | Emergency requires **both** Emergency and Annual coverage, consumes only Emergency | **RESOLVED-BY-DECISION (D5/Q-B1) + IMPLEMENTATION GAP.** Double-gate unchanged (`EmployeeLeaveService.cs:343-396`; remove Annual block `:370-391`). Update-path must not reintroduce the gate when C-05 is fixed. | D5 (Q-B1 Option A) | W2 impl: remove Annual gate (small, self-contained) | Agent 2 §3 Q-B1, §4 C-13 |
| **C-14** | Negative-balance rules not type-restricted at API; validator `>0` contradicted "zero allowed"; not re-enforced at approve | **PARTIALLY OBSOLETE.** (1) Type restriction: **implemented (W1)** (`IsDaysPerMonthType`, Create `:139-143`, Update `:216-220`). (2) `>0` validator: **obsolete as a defect** — superseded by §2.7 (enabled ⇒ `>0` required; now correct). (3) Approve-time recheck: still absent — **open recommendation, no decision mandates it**. New adjacent gap: Sick request path never consults the pair (D7/Q-B6 request-layer). | D7 (Q-B6) + W1 §2.7 | W2 impl: Sick request-layer rule — **blocked on Q-2** (cascade-vs-negative clarification) | Agent 2 §3 Q-B6, §4 C-14 |
| **C-15** | Special approval workflow unwired: auto-Approved at create, orphan `RejectSpecialLeaveDto`, unused approval permissions | **RESOLVED-BY-DECISION (D1/U-NEW-1) FOR BEHAVIOR.** Current code already matches the decision (auto-approve, no reject, only Cancel) — no behavior change required. Remaining: **technical-cleanup decision** (delete vs keep dead artifacts: DTO, permissions, enum values, entity fields, read-side refs, FE status keys) — recorded, **not decided**. | D1 (U-NEW-1) | Cleanup decision → then own reviewed change (touches attendance/report consumers) | Agent 1 §4 C-15, §5 G-10 |
| **C-16** | Zero tests for leave domain | **PARTIALLY OBSOLETE.** W1 delivered `Tests\MicroERP.LeavePolicyTests\LeavePolicyServiceTests.cs` (662 lines, ~24 tests, CRUD contract). **Still zero tests:** generator, yearly job, seeder values, special workflow, balance services, leave-request flows, validator wiring. Execution status of W1 tests unverified [RFI]. | none | W2 impl: regression matrices exist in all three agent reports; write in waves with each fix | Agent 3 §7 C-16, §8; Agent 1 §8; Agent 2 §10 |
| **C-17** | Decision records absent from backend repo (`TODO.md`, `docs\`) | **STILL OPEN** — backend repo has no leave-policy decision records (re-grepped this window); decisions live only in frontend `scripts/i18n-pending/TODO.md` + Window 2 docs. | none | Documentation-authorization item for backend repo (separate authorization) | Agent 3 §7 C-17 |
| **C-18** | Balance lifecycle split across ≥4 writers; manual CRUD bypasses policy caps; reads bypass service | **OPEN IMPLEMENTATION GAP (largely unchanged).** Writers re-inventoried: generator insert `:122`; manual CRUD insert/overwrite/hard-delete (`EmployeeLeaveBalanceService.cs:84/:122/:149`, zero policy refs); approve/cancel (`EmployeeLeaveService.cs:907-977/:1243-1313`, transactional); special restore/re-apply (non-transactional, Agent 1 scope). Reads bypass: `MyEmployeeController.cs:171`, `LeaveBalanceReportQueries.cs:68-135`. D10 (Option B) fixes only the **generator's policy read** facet. | D10 covers one facet only | W2 impl: consolidation wave (policy-validate manual CRUD; route reads; delete-guard) — coordinate file ownership with Agent 1 scope | Agent 2 §4 C-18, §7 #6–#9; Agent 3 §5.5 |
| **C-19** | Frontend contract drift (`isActive`/`maxDaysPerYear`, `/12`↔`*12` calc) | **STILL OPEN (integration dependency).** Static drift re-confirmed: FE types use `maxDaysPerYear`, still sends `requiresBalance`, **0 matches** for `maximumDaysPerRequest` in `src`; BE no longer accepts `RequiresBalance` on Create. Whether the Window 1 FE track fixed this is unknown [RFI]. | none in W2 scope | Confirm W1 FE-track status (R4); W2 must not sequence work assuming FE alignment | Agent 3 §7 C-19, §9.2 |

**Scoreboard:** RESOLVED-BY-DECISION (code compliant): C-02, C-10 (semantics), C-15 (behavior), D1…D4 partial · RESOLVED + still needs code: C-08, C-11, C-13, D5…D10 · PARTIALLY OBSOLETE: C-01, C-03, C-04, C-12, C-14, C-16 · OPEN (no decision): C-05, C-06, C-07, C-09, C-17, C-18, C-19.

---

## 2. Coordinator-resolved conflicts (audit/agents vs records)

| # | Conflict | Resolution |
|---|---|---|
| **X-1** | D-I7 says seeder fix is a "Wave-1 BE code change"; Window 1 Phase 0 §4 defers seeder behavior to Window 2 | **W1 §4 governs timing** (newer section + `TODO.md` supersession rule). Content (22→24, no backfill) unchanged. Recorded in decisions doc §4. |
| **X-2** | Baseline C-12 "all leave validators never execute" vs current `LeavePolicyService` executing validators | **Baseline partially obsolete** — Agents 1 and 3 independently verified manual execution at `LeavePolicyService.cs:71-83/:178-190`. Matrix records partial obsolescence; the 6 dead validators remain an accurate gap. |
| **X-3** | Agent 1 (E-11: MDPR switch is a "W1 contract question") vs Agent 3 (§3.3: seeder literals are "W2 seeder behavior, values unruled") | **Split ownership, both correct:** field/contract/migration/backfill = **W1, delivered** (D6/Q-B3). Seeder literals = **W2 edit scope** but **values require product ruling R1** (candidates 60/5/7/3/30 are unapproved audit suggestions). Consumption/switch = **W2 implementation, sequenced after R1** (else 0-day specials). W2 must not redesign the field. |
| **X-4** | Baseline C-01 "MDPR absent" vs post-W1 code | **Superseded** — baseline predates W1 implementation; matrix row updated with delivery evidence. |
| **X-5** | Audit P-06/C-11 clamp-asymmetry and other findings vs decisions | Where a decision covers the *semantics*, status = resolved-by-decision + implementation gap; where no decision exists (C-05, C-06, C-07, C-09), status stays OPEN — decisions were not stretched to cover them. |

---

## 3. New Window 2 identifiers (from agent reports)

### 3.1 Implementation gaps (proposal IDs — none authorized)

| Prefix | Source | Count / range | Theme |
|---|---|---|---|
| **G-1…G-11** | Agent 1 (Special) | 11 | Endpoint rejection, U-NEW-2 rewrite, transactions, dup-prevention, validator allowlist/wiring, FE options, cleanup record |
| **#1…#12** | Agent 2 (Balance) | 12 | Q-B1 gate removal, C-05, Q-B6 request layer, Q-B7 workflow, Option B switch, C-18 CRUD/reads/writers, delete-guard, year-gate, typed exceptions, tests |
| **Waves 1–9** | Agent 3 (Seeder/Job/Arch/Tests) | 9 waves | Job isolation, gate replacement, Option B, seeder fixes, MDPR consumers, validator wiring, writer consolidation, tests, FE/docs |

Consolidated sequencing: `LeavePolicy-W2-Implementation-Roadmap.md`.

### 3.2 Unresolved edge cases / technical details (must NOT be invented)

| Prefix | Source | Range | Highest-priority items |
|---|---|---|---|
| **E-1…E-12** | Agent 1 | 12 | **E-2 overlap unit (calendar vs working days)**, E-3 multi-year attribution, E-7 clamp policy, E-8 duplicate-prevention design, E-4/E-5 legacy rows, E-11 duration-field switch (tied to R1) |
| **§8.1…§8.8** | Agent 2 | 8 | **Q-2 Sick cascade-vs-negative**, **Q-3 `NewEntitlementAsOfRecalculationDate` semantics**, §8.5 IsActive filter placement, §8.6 MDPR enforcement site |
| **§11.1…§11.10** | Agent 3 | 10 | **R1 MDPR seed values/ownership**, **R2 migration authorization**, R3 Option B contract shape, R4 W1 FE-track status, U3 algorithm (blocked) |

Full consolidated register: `LeavePolicy-W2-Unresolved-Questions.md`.

### 3.3 Failure scenarios (background/generator — static analysis)

FS-1 host stop on exception · FS-2 year gate no-op · FS-3 permanent-incomplete year · FS-4 unique-index race → 500/host stop · FS-5 employee-deleted race → bare Exception · FS-6 post-run hires never job-filled · FS-7 cancellation-path OK · FS-8 multi-instance duplicate work (Agent 3 §4.3).

---

## 4. What this matrix does NOT do

- No code was changed; no finding was "fixed" by this document.
- No unresolved item was answered here — questions are registered, not resolved.
- No migration, seeder edit, test run, or build was performed.

*End of document — Window 2, deliverable 2 of 6 coordinator documents.*
