# Leave Policy Window 2 — Final Coordinator Report

**Window:** Leave Policy — Window 2 (Documentation & Planning, READ-ONLY) · **Date:** 2026-11-10
**Status:** **PASS WITH LIMITATIONS** (see §6 for the single verification limitation and §7 for evidence gaps)
**Scope honored:** documentation and planning only — no source, DTO, entity, service, controller, validator, configuration, migration, schema, test, seeder, or frontend file was created or modified; no builds, tests, migrations, seeders, DB operations, application startup, endpoint calls, or git operations were performed. `scripts/i18n-pending/TODO.md` was edited **only by the Coordinator, append-only**, twice (Phase 1 decision closeout; Phase 2 integration record).

---

## 1. Mission outcome

Window 2 closed out the ten previously open product decisions, dispatched three parallel read-only agents, integrated their findings against the Window 1 baseline audit (C-01…C-19), and produced the full documentation set. **No decision was reopened; nothing was implemented.**

## 2. Phases completed

| Phase | Result |
|---|---|
| Initial inspection (TODO, 5 audit reports, doc conventions, 10 decision references) | Done |
| **Phase 1** — append decision-closeout section to TODO | Done, **byte-verified**: reconstructed original (prefix + trailing LF) SHA256 = `A22641ED…` = pre-append hash; deep prefix `F4DEAF49…` at byte 241397 still matches as of end of window |
| **Agent 1** — Special Leave decision mapping (U-NEW-1/2/4/5; C-08/10/11/12/15) | Report delivered (44 files inspected; G-1…G-11; E-1…E-12) — first launch was cancelled by the platform; relaunched and completed |
| **Agent 2** — Leave Balance decision mapping (Q-B1/B6/B7, D4-scope, Architecture RFI; C-05/13/14/18) | Report delivered (40 files inspected; exact proration semantics; `ILeavePolicyService` contract) — same cancel/relaunch pattern |
| **Agent 3** — Seeder/Background/Architecture/Tests (C-04/06/07/12/16/17 + MDPR ownership) | Report delivered (≈50 files inspected; seeder value table; FS-1…FS-8; D-I7/W1-§4 supersession) |
| Coordinator integration — conflict resolution, gap matrix | Done (5 conflicts resolved, X-1…X-5) |
| Deliverables 1–5 (decisions, gap matrix, unresolved questions, W1 checklist, roadmap) | Done |
| **Phase 2** — append integration record to TODO | Done, **structurally verified** (see §6 limitation) |
| Final report (this document) | Done |

## 3. Deliverable inventory (all at repo root of `MicroERP.Frontend`)

| # | File | Bytes (approx.) | Author |
|---|---|---|---|
| 1 | `LeavePolicy-Window2-Product-Decisions.md` | ~9.5 KB | Coordinator |
| 2 | `LeavePolicy-W2-Agent1-Special-Leave-Report.md` | ~28 KB | Agent 1 (read-only) |
| 3 | `LeavePolicy-W2-Agent2-Leave-Balance-Report.md` | ~31 KB | Agent 2 (read-only) |
| 4 | `LeavePolicy-W2-Agent3-Seeder-Background-Architecture-Report.md` | 49,360 B | Agent 3 (read-only) |
| 5 | `LeavePolicy-W2-Architecture-Gap-Matrix.md` | ~14 KB | Coordinator |
| 6 | `LeavePolicy-W2-Unresolved-Questions.md` | ~13 KB | Coordinator |
| 7 | `LeavePolicy-W2-Window1-Dependency-Checklist.md` | ~7 KB | Coordinator |
| 8 | `LeavePolicy-W2-Implementation-Roadmap.md` | ~11 KB | Coordinator |
| 9 | `LeavePolicy-W2-Final-Coordinator-Report.md` | this file | Coordinator |

TODO `scripts/i18n-pending/TODO.md`: 252,277 bytes (Phase 1 + Phase 2 appends; all prior content preserved).

## 4. Key integration results

- **Ten decisions recorded** (D1–D10 = U-NEW-1, U-NEW-2, U-NEW-4, U-NEW-5/Q-B4, Q-B1-A, Q-B3, Q-B6, Q-B7-C, D4-scope-B, Architecture-RFI-B). **Zero reopenings.**
- **Conflicts resolved:** X-1 (D-I7 "Wave-1" timing superseded by W1 Phase 0 §4 → seeder fix is Window 2; content unchanged); X-2 (C-12 partially obsolete — LeavePolicy validators do execute); X-3 (MDPR split ownership: field=W1 delivered, seeder literals=W2 scope, values=unruled R1, consumption blocked on R1); X-4 (C-01 baseline superseded by W1 delivery); X-5 (decision-covered vs uncovered findings cleanly separated).
- **Gap scoreboard (C-01…C-19):** resolved+implemented: C-02 · resolved-by-decision with code still owed: C-08, C-10, C-11, C-13, C-15 (behavior) · partially obsolete/split: C-01, C-03, C-04, C-12, C-14, C-16 · open (no decision): C-05 (highest severity), C-06, C-07, C-09, C-17, C-18, C-19.
- **Unresolved register:** 12 product/coordinator rulings (R1–R5, Q-1–Q-8), 15 technical rulings, 7 evidence gaps [RFI], 8 fully blocked workstreams (incl. U3 monthly distribution under the D9 stop-rule). **Nothing invented.**
- **Roadmap:** 14 proposed waves with 8 hard sequencing constraints and a single-owner-per-file map. Proposals only — **no wave authorized**.

## 5. Constraint compliance (explicit)

- **NO SOURCE CODE IMPLEMENTATION. NO DATABASE CHANGES. NO MIGRATIONS. NO SEEDER EDIT. NO BUILD. NO TEST EXECUTION. NO APPLICATION STARTUP. NO BACKFILL. NO HISTORICAL-ROW MODIFICATION. NO GIT OPERATIONS.**
- Three agents were READ-ONLY; each created exactly one report file; no agent touched TODO.
- Only the Coordinator edited `scripts/i18n-pending/TODO.md`, append-only, twice.
- `dotnet run` (received mid-window) was **not executed** — application startup is forbidden by this window's rules.

## 6. Verification limitation (single, disclosed)

**Phase 1 append — fully byte-verified** (previous session): reconstructed original SHA256 `A22641ED…` matched the pre-append hash; that deep prefix (`F4DEAF49…` through byte 241397, covering 100% of content predating Window 2) **still matches** at end of window.

**Phase 2 append — structurally verified, byte-hash not reproducible:** the immediate pre-append full-file hash (`0C47AA79…`, 248,787 bytes, read at session start) does **not** match the first 248,787 bytes after the append (`127C153A…`). Full forensics found **no content loss or structural change**: deep prefix byte-identical; the pre-append final line located at its exact expected byte offset (248,668) with exact bytes; the entire Phase-1 closeout region (7,390 bytes) read and confirmed complete and correct; single occurrences of all section headings; clean UTF-8 with zero control/invalid bytes; no writes after the append (mtime stable). Most probable cause: a concurrent OpenCode window write racing the hash command (mission warned of parallel windows), or an equivalent hash-state discrepancy — **not** an edit-side deletion. The closeout region's byte-identity to its immediate pre-append state therefore cannot be proven, only its content correctness. Flagged honestly rather than claimed as byte-perfect.

## 7. Evidence gaps (no access permitted this window)

Live DB state (legacy 5–9 rows, balance drift, migration applied?) · runtime/HTTP behavior (validator execution, 200-on-failure, host-stop) · W1 test execution results · git provenance of W1 changes · role→permission data for "HR only" · W1 FE-track status (C-19) and §2.11 hand-off document (R5) · InMemory HasData fixture behavior.

## 8. Recommended next step (not taken — requires separate authorization)

An **implementation window** adopting `LeavePolicy-W2-Implementation-Roadmap.md`, starting with Wave 0 rulings (R1–R5) and Wave 1 safety fixes (job try/catch; general-endpoint rejection), under its own mission with build/test authorization.

---

**Final status: PASS WITH LIMITATIONS** — all mandated documentation produced, all decisions recorded without reopening, all constraints honored; limitations = static-only method (inherent to the read-only mission) and the Phase-2 prefix-hash disclosure in §6.

*End of report — Window 2, deliverable 6 of 6 coordinator documents.*
