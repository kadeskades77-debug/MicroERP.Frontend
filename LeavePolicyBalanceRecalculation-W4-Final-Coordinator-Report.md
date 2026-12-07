# Leave Policy Balance Recalculation — Window 4 — Final Coordinator Report

**Window:** Leave Policy Balance Recalculation (canonical TODO section "Window 1 – Leave Policy Balance Recalculation"; execution session Window 4) · **Date:** 2026-11-12
**Status:** **PASS WITH LIMITATIONS** (limitations in §6; they are user-decision scope limits and out-of-scope items, not failures)
**Scope honored:** implementation + verification per the approved OD-1..OD-20 and `W1-Recalculation-Unified-Implementation-Plan.md` §7. Main database `MicroERP` was never used for tests, smoke, or migrations and was verified ONLINE/untouched at closeout; all verification ran on isolated databases that were dropped afterwards. No parallel-window file was modified. No git mutation (nothing staged, committed, reset, stashed, or cleaned). `scripts/i18n-pending/TODO.md` was edited only inside the Window 1 section (status line + appended §7); content outside the section is byte-for-byte unchanged (prefix SHA256 verified, §4).

---

## 1. Mission outcome

All four phases of the Unified Implementation Plan were executed to completion. The frozen formula (`NewBalance = max(NewEntitlementAsOfRecalculationDate - PreviouslyUsedDays, 0)`) was implemented verbatim with `UsedDays` preserved, Preview/Apply separated and bound (SHA-256 preview token), one all-or-nothing transaction, and exactly one Summary Audit per apply. Phase 3 verification: **OD-16 PASS (67/67)**, **OD-17 skipped by explicit user decision**, **OD-19 PASS (backend API runtime smoke on an isolated DB)**. **Final status: PASS WITH LIMITATIONS.**

## 2. Phases completed

| Phase | Result |
|---|---|
| Step-1 read-only re-inspection (impl intact, endpoints, DI, translations, CS0535 fix, no pre-existing Phase-3 artifacts) | Done, PASS |
| **Phase 1a** — Contract Finalization (preview token binding, audit const, DTO/endpoint shapes, impact contract, `HR.LeavePolicy.Update` reuse, `EmployeeSpecialLeaveService.cs` CS0535 fix) | Done, PASS |
| **Phase 1b** — Backend Preview+Apply (OD-14 transaction, OD-12 summary audit in-tx, OD-15 stale-token rejection, OD-4 mapping A, OD-3 current-year, OD-8 report-only) | Done, PASS |
| **Phase 2** — Frontend workflow (save → recalculate dialog, explicit confirmation, OD-18 cache invalidation, EN+AR 31 keys each) | Done, PASS |
| **Phase 3 / OD-16** — real SQL Server isolated-DB tests (11 new tests; suite **67/67 PASS**, ~55 s; test DB dropped) | Done, **PASS** |
| **Phase 3 / OD-17** — Vitest + Playwright FE tests | **SKIPPED — user decision 2026-11-12** ("skip OD-17 entirely"); no FE test infrastructure exists anywhere in the repo → recorded as limitation |
| **Phase 3 / OD-19** — runtime R4/H-3 smoke | Done, **PASS** — user decision 2026-11-12 ("backend API smoke only"), isolated DB `MicroERP_W4_Smoke`, full sequence below |
| **Phase 4** — integration review/closeout (this report; TODO status line + §7 append with prefix-SHA verification) | Done |
| Baseline regression evidence reused (no rerun): W2 Q17 leave-policy suite **56/56 PASS** (`%TEMP%\opencode\w2_q17_tests.log`) | Reused as valid |

## 3. Deliverable inventory

**Created by this window:**

| File | Location |
|---|---|
| `W4RecalcSqlTestInfrastructure.cs` (OD-16 fixture: isolated DB, current-user/audit stubs, real audit SP) | `Micro ERP/Tests/MicroERP.LeavePolicyTests/` |
| `LeavePolicyRecalculationSqlTests.cs` (11 OD-16 tests) | `Micro ERP/Tests/MicroERP.LeavePolicyTests/` |
| `LeavePolicyBalanceRecalculation-W4-Final-Coordinator-Report.md` (this file) | `MicroERP.Frontend` repo root |
| TODO §7 append + status-line update (line 1424) | `MicroERP.Frontend/scripts/i18n-pending/TODO.md` |

**Implemented by this window in earlier phases (Phases 1a/1b/2, prior session):** backend `Application/Features/Leaves/LeavePolicies/Recalculation/` (7 files incl. `LeavePolicyRecalculationService.cs`), `LeavePolicyController.cs` preview/apply endpoints, `Application/DependencyInjection.cs` DI, `Domin/Audit/AuditActions.cs` (`Recalculate`), `EmployeeSpecialLeaveService.cs` CS0535 fix; frontend `RecalculateBalancesDialog.tsx`, `leavePolicyApi.ts`, `useLeavePolicies.ts`, `leavePolicy.types.ts`, `UpdateLeavePolicyPage.tsx`, EN/AR translation keys. All verified present and wired during Step-1 inspection.

**Evidence artifacts:** `%TEMP%\opencode\w4_od16_tests.log` (67/67), `%TEMP%\opencode\w2_q17_tests.log` (56/56 baseline), `%TEMP%\opencode\w4_smoke_out.log` (app/EF trace incl. audit INSERT for the applied recalculation).

## 4. Verification results (exact)

**OD-16 — `dotnet test` on `Tests/MicroERP.LeavePolicyTests` (isolated DB `MicroERP_W4Recalc_Test`, dropped after run):**
`Passed! Failed: 0, Passed: 67, Skipped: 0, Total: 67` (~55 s). New tests cover: preview report-only (no writes), deterministic preview token, non-balance/inactive-type previews, mapping-A commit with `TotalDays=30` and `UsedDays` preserved, current-year-only effect, missing balance row not created by apply, exactly-one summary audit, stale-token rejection, audit-failure rollback + failure audit, NoOp, inactive-policy rejection, validator guards.

**OD-19 — backend API runtime smoke (app in Development against isolated DB `MicroERP_W4_Smoke`; DB dropped at closeout):**
1. `POST /api/auth/login` → PASS (`admin@microerp.com`, role SuperAdmin).
2. `GET /api/leave-policies` → PASS (9 policies; R4 contract present: `maximumDaysPerRequest`, `maximumDaysPerYear`, `leaveTypeName`, `isActive`; `requiresBalance` present read-only).
3. `PUT /api/leave-policies/{id}` with FE-shaped payload **without** `requiresBalance`, `maximumDaysPerRequest=5` → PASS; re-GET confirms round-trip (`maximumDaysPerRequest=5`, `leaveTypeName=Annual`, `isActive=True`, `requiresBalance=True`).
4. `GET {id}/recalculation/preview` → PASS: `requiresConfirmation=true`, 64-char SHA-256 token, Annual-2026 `affected=1 changed=1 missing=0`, row `Increase current=10 used=4 newEntitlement=30 newTotal=30 newRemaining=26`.
5. `POST {id}/recalculation/apply` `{previewToken, confirmApply:true}` → PASS: `Result=Success`, processed=1, changed=1, skipped=0, missing=0.
6. SQL verification → PASS: `EmployeeLeaveBalances` Annual-2026 `TotalDays=30` (was 10) with **`UsedDays=4` preserved**; **exactly one** `AuditLogs` row `Action='Recalculate'` carrying year, employee/processed/skipped/changed/missing counts, `Result`, `ConfirmedApply=true`, `ConfirmedByUserId`. `EntityId=-1` is correct — the seeded Annual policy's id is `-1` (`LeavePolicySeeder.cs:15`), not a defect.
7. Cleanup → app stopped; `MicroERP_W4_Smoke` dropped (`sys.databases` count = 0); main `MicroERP` verified ONLINE.

**TODO integrity:** content outside the Window 1 section (lines 1–1421, bytes [0, 286934)) SHA256 = `609456792DBAB2925FE7B5AB76A16725AA6181C30261CC4619ADAC9AFBB384AC` — identical before and after the closeout edits.

## 5. Constraint compliance (explicit)

- **Main DB `MicroERP` never used** for tests, smoke, migrations, or seed data; only `MicroERP_W4Recalc_Test` and `MicroERP_W4_Smoke` (both dropped). No migration was created/modified/applied.
- No git operations; nothing staged, committed, reset, stashed, or cleaned.
- No file of parallel windows (W1 loans / W2 balance service / W3 special leave) modified; no W2/W3 implementation surface redesigned (`LeaveBalanceService`, `LeaveBalanceGenerator`, `EmployeeSpecialLeaveService` logic untouched — only the CS0535 signature fix).
- TODO edited only by the Coordinator, only inside the Window 1 section (one status-line update + one append), prefix-SHA verified (§4).
- Frozen formula, `UsedDays` preservation, absolute/idempotent semantics, `RequiresBalance=true`-only scope, no U3 invention (D7/OD-2 stop-rule) — all held.

## 6. Limitations (explicit)

1. **OD-17 skipped by user decision** — no Vitest/Playwright (or any FE test) infrastructure exists in the frontend repo; no FE test was executed. Frontend behavior was verified statically (Phase 2) and via API-contract smoke (OD-19), not by FE tests.
2. **OD-19 = backend API smoke only (user decision)** — no browser/E2E run; the dialog UI flow was not exercised in a live browser.
3. **U3 monthly-distribution algorithm remains BLOCKED** by the D7/OD-2 stop-rule (unchanged; recalculation proration itself is approved and implemented).
4. **Not re-verified in Phase 3 (owned elsewhere):** W2 O-5 special-leave in-flight interaction; `[EVIDENCE-GAP]` live-DB drift (V-1) and role→permission data on the main DB.

## 7. Final status

**PASS WITH LIMITATIONS.** Phases 1a, 1b, 2, 3 (OD-16 + OD-19), and 4 are complete with recorded evidence; the two limitations are explicit user scope decisions (OD-17 skip, OD-19 API-only) plus out-of-scope/blocked items — no test claimed as passed without having run, no main-DB impact, no parallel-window interference.
