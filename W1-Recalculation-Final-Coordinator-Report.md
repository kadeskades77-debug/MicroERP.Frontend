# Window 1 — Leave Policy Balance Recalculation — Final Coordinator Report

**Window:** Window 1 – Leave Policy · **Date:** 2026-11-11 · **Author:** Coordinator
**Task:** Three-agent approved-decisions documentation & closeout for the frozen rule `NewBalance = max(NewEntitlementAsOfRecalculationDate - PreviouslyUsedDays, 0)`
**Overall status: PASS** — all 20 decisions (OD-1..OD-20) APPROVED and accurately documented; Unified Plan, this report, and the canonical TODO updated; cross-agent consistency review PASS; **no source implementation or unauthorized action performed**. Full implementation is the approved target scope (OD-13) but **implementation authorization has NOT been granted**.

---

## 1. Execution summary

| Step | Result |
|---|---|
| Mandatory inspection: 5 W1 documents, canonical TODO, both repos, git state | DONE — 5 docs unchanged since planning (original sizes/timestamps); TODO pre-state 271,919 bytes, SHA256 `6CF2271ADE16609375BAE35E8AA8456EBD60BAD095D04419983BAF8B540FE974`; FE 492 dirty (487 baseline + 5 W1 files) / BE 216 dirty; **0 staged in both repos** |
| OD-20 hand-off document existence pre-check | DONE — `W1-Recalculation-Agent3-Frontend-Workflow-Tests.md` exists at frontend repo root; AC-12 row cites H-1/R5/V-6; full verification delegated to Agent 3 |
| Agent 1 — OD-1..OD-9 documentation | **PASS** → `W1-Recalculation-Agent1-Business-Rules.md` |
| Agent 2 — OD-10..OD-16 documentation | **PASS** → `W1-Recalculation-Agent2-Backend-Architecture.md` |
| Agent 3 — OD-17..OD-20 documentation + OD-20 verification | **PASS** → `W1-Recalculation-Agent3-Frontend-Workflow-Tests.md` |
| Coordinator cross-agent consistency review | **PASS** (§3) |
| Unified Implementation Plan integration | DONE (§4) |
| This Final Coordinator Report | DONE |
| Canonical TODO section updated in place | DONE (§5) |

---

## 2. Agent results

### Agent 1 — Business Rules (OD-1..OD-9): **PASS**
- **Decisions documented:** OD-1 (Apply execution timestamp = reference date; Preview/Apply same context), OD-2 (existing `round(remMonths × DaysPerMonth)` proration + `Math.Min` clamp; no invented U3 semantics), OD-3 (current-year rows only), OD-4 (mapping A: `TotalDays = Math.Max(New, Used)`; `UsedDays` preserved; invariant preserved), OD-5 (`RequiresBalance=true` types; only modified type; no recalc when inactive; false→true no auto-trigger), OD-6 (stored `UsedDays` as-is; no recompute/reconcile), OD-7 (absolute, idempotent, no cumulative deductions), OD-8 (Report Only for missing rows; generation = W3), OD-9 (same explicit process for increase/decrease).
- **Sections changed:** new §0 (authoritative decisions), §1.4/§2.4/§3/§4 annotated resolved, §5.2/§5.3 marked HISTORICAL-resolved (zero-floor tension closed by mapping A), §6 items 1–12 annotated, §7 all BR-Q1..Q10 → APPROVED (OD-x), new §8 remaining blockers, header/ownership updated. All original evidence and tension analyses preserved as historical.
- **Remaining blockers:** U3 monthly distribution (OD-2 stop-rule — BLOCKED, not invented); special-leave in-flight interaction (W2 O-5, Agent 2); technical enforcement of OD-1/OD-7 (Agent 2); presentation residuals (Agent 3); backend citations not re-verified this session (evidence gap noted in §8.7).

### Agent 2 — Backend Architecture & Data Integrity (OD-10..OD-16): **PASS**
- **Decisions documented:** OD-10 (W1 owns Preview/Apply orchestration; W3 keeps generation; W2 assignment superseded; `ILeavePolicyRecalculationService` confirmed), OD-11 (reuse `HR.LeavePolicy.Update`; no `Recalculate` permission), OD-12 (one Summary Audit event, 9 required fields; no per-row events; no durable approval record), OD-13 (full Preview/Apply = approved target; **authorization NOT granted here**), OD-14 (one all-or-nothing transaction; full rollback), OD-15 (Preview precondition protection; reject + fresh Preview on change), OD-16 (real SQL Server integration tests; no EF InMemory for transactions).
- **Sections changed:** new "Approved Decisions (OD-10…OD-16)" table (authoritative), §1.4/§3.2/§3.3/§3.5, §6.5, §7.2/§7.4, §8.1/§8.2/§8.6, §9.3/§9.5, §10 (+10.1–10.3), ownership statement, BE-Q1..Q10 status table (Q1/Q2/Q6/Q8/Q10 APPROVED; Q7/Q9 PARTIALLY — technical remainders explicit). Evidence (patterns, counter-examples, TOCTOU analysis) preserved with supersession annotations.
- **Remaining technical questions:** BE-Q7 remainder (AuditActions const naming/authorization), BE-Q9 remainder (preview-binding mechanism: token vs `ModifiedOn` stamp, DTO fields), exact DTO shapes, decline-behavior detail, §4.6 edge cases; evidence gaps V-1 (live-DB drift) reported not closed.

### Agent 3 — Frontend, Workflow, Testing & Handoff (OD-17..OD-20): **PASS**
- **Decisions documented:** OD-17 (Vitest + Playwright with required coverage; not installed here), OD-18 (balance-cache invalidation after successful save even without Apply; no balance modification; no recalc trigger), OD-19 (closure = static + runtime smoke; no runtime claim without evidence), OD-20 (this document = official W2 hand-off artifact, conditional on verification).
- **Sections changed:** new "Approved Decisions (OD-17 – OD-20)" table, §1 static/runtime evidence split, §3 gate supersession note + §3.2 OD-18 note + **new §3.6 approved target workflow** (Save ≠ recalculate → cache invalidation → Preview → explicit confirmation → Apply → expired-preview handling → result feedback), §7 OD-17 strategy + coverage mapping + new FE-12 (expired/invalid preview), §8 AC tag updates + **new §8.1 OD-20 verification table**, FE-Q1..Q8 statuses (Q1/Q5/Q6/Q7/Q8 APPROVED; Q2/Q3/Q4 — Q3's permission half superseded by OD-11 per coordinator cross-reference; genuinely open: endpoint shape, impact content contract).
- **Handoff verification (OD-20):** H-1 `EXISTS/COVERED` (§2/§3/§3.6), R5 `EXISTS/COVERED` (§2/§3/§3.6), V-6 `EXISTS/COVERED` with precise caveat (contract present; R4 runtime OPEN — coverage ≠ closure), AC-12 `EXISTS/COVERED` (file at repo root). **All four verified; no fabrication.**
- **Runtime evidence:** static drift re-verification performed (4 bullets, 2026-11-11); **runtime smoke check NONE — not performed** (app execution forbidden) ⇒ H-3/R4 status honestly remains OPEN/unverified.

---

## 3. Coordinator cross-agent consistency review: **PASS**

| Check | Result |
|---|---|
| No contradictory decisions | PASS — three non-overlapping ownership lanes; authoritative wording intact |
| No lost decisions (OD-1..OD-20 complete) | PASS |
| Formula unaltered anywhere | PASS — frozen formula reproduced verbatim in all five documents |
| No Preview/Apply confusion | PASS — OD-15 binding + §3.6 sequence explicit |
| No accidental automatic recalculation | PASS — OD-18 invalidation ≠ recalc; AC-5/RC-7 guards retained |
| No Window 2/3 ownership leakage | PASS — OD-10 applied; generation stays W3; `EmployeeSpecialLeaveService` untouched |
| No unsupported technical assumptions | PASS — U3 stop-rule preserved; open technical details listed, not invented |

**Cross-agent residuals reconciled** (in Unified Plan §0.1; owning documents stay in-lane): Agent 2 BE-Q3 → resolved by **OD-4**; BE-Q4 → **OD-2 + OD-3** (W2 Q-4/U3 stays separately BLOCKED); BE-Q5 → **OD-6**; Agent 3 FE-Q3 permission half → **OD-11** (role→permission *data* remains an evidence gap); Agent 3 Q-3 ownership note → **OD-1/OD-2/OD-3** resolve the W1 side (W2 register untouched).

---

## 4. Decision register — OD-1..OD-20: **ALL APPROVED / RESOLVED (2026-11-11)**

| OD | Decision (summary) | Status | Documented by |
|---|---|---|---|
| OD-1 | Reference date = actual Apply execution timestamp; Preview/Apply bound to same context | ✅ APPROVED | Agent 1 §0 |
| OD-2 | Existing month-based proration `round(remMonths × DaysPerMonth)` + `Math.Min` clamp; no invented U3 semantics; U3 stays blocker | ✅ APPROVED | Agent 1 §0 |
| OD-3 | Current-year balance rows only; previous years unchanged/not assumed closed | ✅ APPROVED | Agent 1 §0 |
| OD-4 | Mapping A: `TotalDays = Math.Max(New, UsedDays)`; `UsedDays` preserved; `RemainingDays = Total − Used` ≡ formula; invariant preserved | ✅ APPROVED | Agent 1 §0, §5.2/§5.3 |
| OD-5 | `RequiresBalance=true` types; only modified type; inactive ⇒ no recalc; false→true no auto-trigger; explicit event only | ✅ APPROVED | Agent 1 §0 |
| OD-6 | Stored `UsedDays` as-is; no recompute; no reconciliation | ✅ APPROVED | Agent 1 §0 |
| OD-7 | Absolute recalculation; repeated Apply = same result; no cumulative deductions | ✅ APPROVED | Agent 1 §0 |
| OD-8 | Missing rows Report Only; never created; generation = Window 3 | ✅ APPROVED | Agent 1 §0 |
| OD-9 | Same explicit HR-approved process for increases and decreases | ✅ APPROVED | Agent 1 §0 |
| OD-10 | W1 owns Preview/Apply orchestration; W3 keeps generation; W2 assignment superseded | ✅ APPROVED | Agent 2 (OD table) |
| OD-11 | Reuse `HR.LeavePolicy.Update`; no `HR.LeavePolicy.Recalculate` | ✅ APPROVED | Agent 2 (OD table) |
| OD-12 | One Summary Audit event (9 required fields); no per-row events; no durable approval record | ✅ APPROVED | Agent 2 (OD table) |
| OD-13 | Full Preview/Apply = approved product target (BE endpoints, FE UI, Apply, Summary Audit, workflow from Leave Policy page after save); **implementation NOT authorized by this task** | ✅ APPROVED (scope) / authorization NOT granted | Agent 2 (OD table), Agent 3 §3.6 |
| OD-14 | One all-or-nothing transaction; full rollback; no partial commit | ✅ APPROVED | Agent 2 (OD table) |
| OD-15 | Preview precondition protection: read-only Preview; Apply bound to exact Preview; change ⇒ reject + fresh Preview | ✅ APPROVED | Agent 2 (OD table) |
| OD-16 | Real SQL Server integration tests (isolated DB; commit + rollback); no EF InMemory for transactions | ✅ APPROVED | Agent 2 (OD table) |
| OD-17 | Vitest + Playwright; coverage Preview→confirmation→Apply, expired/invalid preview, success/failure, EN/AR + RTL/LTR | ✅ APPROVED | Agent 3 (OD table, §7) |
| OD-18 | Cache invalidation after successful save even without Apply; no balance modification; no recalc trigger | ✅ APPROVED | Agent 3 (§3.6 step 2, AC-8) |
| OD-19 | H-3/R4 closure requires static review AND runtime smoke check | ✅ APPROVED (rule); closure NOT claimed | Agent 3 (§1 evidence split) |
| OD-20 | Agent 3's document = official W2 hand-off for H-1/R5/V-6/AC-12 — verified | ✅ APPROVED + **VERIFIED** | Agent 3 §8.1 |

---

## 5. Canonical TODO update

The existing W1 section `scripts\i18n-pending/TODO.md` **"Window 1 – Leave Policy Balance Recalculation – Three-Agent Planning (2026-11-11)"** (line 1301) was updated **in place**: status line → decision-closeout complete; a new `### 5.` subsection records all 20 approvals, the consistency-review PASS, remaining blockers, and implementation-authorization status. **No second competing W1 planning section created**; all content outside the intended section preserved (pre/post byte-prefix SHA256 verification recorded in the section). Unrelated TODO content and parallel Window 3 work untouched.

---

## 6. OD-19 runtime evidence status

- **Static closure review:** PERFORMED (Agent 3 §1 — 4 drift bullets, 2026-11-11: `maximumDaysPerRequest` present; `requiresBalance` no longer sent; `maximumDaysPerYear` naming; BE DTO has `LeaveTypeName`/`IsActive`).
- **Runtime smoke check:** **NOT PERFORMED** — running the application is forbidden in this documentation task; no runtime evidence exists.
- **Consequence:** per OD-19, **H-3/R4 status remains OPEN / runtime-unverified**. Static alone is insufficient; no runtime verification is claimed anywhere.

## 7. OD-20 handoff verification status

**VERIFIED — all four items EXISTS/COVERED** (Agent 3 §8.1, method: read-only re-read of W2 reference lines):
- **H-1** (`LeavePolicy-W2-Window1-Dependency-Checklist.md:44`): covered by §2/§3/§3.6 — file exists at frontend repo root.
- **R5** (`LeavePolicy-W2-Unresolved-Questions.md:17`): covered by §2/§3/§3.6 + FE-Q1 status.
- **V-6** (`LeavePolicy-W2-Unresolved-Questions.md:60`): covered — (a) contract present; (b) R4 status addressed with static evidence. **Precise caveat: coverage ≠ closure — R4 runtime remains OPEN (OD-19).**
- **AC-12** (Agent 3 §8 row): covered — artifact exists at repo root.
No fabrication; no W2 file modified.

## 8. Remaining technical blockers (none reopen an approved decision)

1. **U3 monthly-distribution algorithm — BLOCKED (stop-rule D7/OD-2).** Only blocks inventing U3 distribution semantics; recalculation proration itself is approved.
2. `[TECHNICAL-OPEN]` Preview/Apply binding mechanism (BE-Q9 remainder: token vs `ModifiedOn`, DTO fields, change detection) — OD-15 fixes the requirement, not the mechanism.
3. `[TECHNICAL-OPEN]` Audit action-constant naming/authorization in shared `AuditActions.cs` (BE-Q7 remainder).
4. `[TECHNICAL-OPEN]` Exact DTO/endpoint shapes (FE-Q2/R3/O-5), impact-content contract (FE-Q4), drift-diagnostic display option, special-leave in-flight vs preview/apply (W2 O-5).
5. `[EVIDENCE-GAP]` Live-DB `UsedDays` drift (V-1); role→permission data assignments; runtime R4 smoke (OD-19); backend citations not re-verified this session.
6. **Implementation authorization itself** — the single gating item for Phases 1a–4.

## 9. Deliverables (file paths, frontend repo root `C:\Users\Hashem\source\repos\MicroERP.Frontend\`)

| # | File | This task |
|---|---|---|
| 1 | `W1-Recalculation-Agent1-Business-Rules.md` | updated (OD-1..OD-9) |
| 2 | `W1-Recalculation-Agent2-Backend-Architecture.md` | updated (OD-10..OD-16) |
| 3 | `W1-Recalculation-Agent3-Frontend-Workflow-Tests.md` | updated (OD-17..OD-20 + verification) |
| 4 | `W1-Recalculation-Unified-Implementation-Plan.md` | updated (integrated register, §0/§0.1/§4, phases) |
| 5 | `W1-Recalculation-Final-Coordinator-Report.md` | this file |
| 6 | `scripts\i18n-pending\TODO.md` | section at line 1301 updated in place (hash-verified) |

## 10. Git status & no-implementation confirmation

- **Before:** FE 492 dirty / 0 staged; BE 216 dirty / 0 staged; TODO SHA `6CF2271A…E974`.
- **After:** FE 497 dirty (5 W1 docs now modified-in-place instead of untracked-new — same 5 files) / **0 staged**; BE 216 dirty / **0 staged**; TODO byte-prefix hash verified (unrelated content preserved).
- **NO source implementation performed:** zero backend/frontend source, DTO, entity, service, controller, validator, migration, or configuration files created or modified; no database/SQL/`dotnet ef`; no builds/tests/lint; no app startup/browser; no package installation (Vitest/Playwright NOT installed); no permission/role changes; no actual recalculation executed; **no git commit/push/reset/checkout/clean/stash**; Window 2/3 implementation files untouched; parallel dirty files preserved.
- **Approved scope ≠ authorized work:** OD-13 approves full Preview/Apply as the product target; **source-code implementation has NOT been authorized and was NOT performed.**

**Next action:** user grants explicit implementation authorization → Phase 1a (contract finalization) then Phase 1b (backend) per the Unified Plan §7 sequence. **This documentation closeout: PASS.**
