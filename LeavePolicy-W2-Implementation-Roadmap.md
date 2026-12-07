# Leave Policy Window 2 — Implementation Roadmap (PROPOSALS ONLY)

**Window:** Leave Policy — Window 2 (Documentation & Planning, read-only) · **Date:** 2026-11-10 · **Owner:** Coordinator
**Status:** **Proposal.** Nothing here is authorized, scheduled, or implemented. An implementation window must adopt, re-order, or reject these waves under its own mission. **No wave may start while its blocking question (see `LeavePolicy-W2-Unresolved-Questions.md`) is open.**
**Inputs:** three agent sequences (Agent 1 §7, Agent 2 §9, Agent 3 §10) merged with coordinator rulings; conflicts already reconciled in the gap matrix (X-1…X-5).
**Global constraints for any adopting window:** no backfill; no historical-row deletion/conversion; no redesign of `MaximumDaysPerRequest`; no invented edge-case behavior; no migration without explicit authorization (R2); W1-owned files untouched (checklist §2); single-owner-per-file to avoid cross-wave conflicts.

---

## Wave map

| Wave | Title | Contents | Blocking questions | Risk | Depends on |
|---|---|---|---|---|---|
| **0** | **Rulings & baseline** (documentation only) | Close R1 (MDPR seed values), R2 (migration authorization policy), R3 (Option B contract shape), R4 (W1 FE status), R5 (§2.11 hand-off); authorize test-writing; read-only DB inventory for V-1 if authorized | — (this wave *is* the ruling step) | none | Coordinator/product |
| **1** | **Safety first** | (a) C-07: try/catch + `ILogger` in `YearlyLeaveBalanceJob` mirroring `TrackingChallengeCleanupJob` (Agent 3 W1); (b) C-08/D4: reject `LeaveType` 5–9 in general `CreateAsync` (G-1) — smallest, decision-backed, zero balance risk | none for (a); none for (b) creation-side (Q-7 blocks only the *update*-path G-2) | low | Wave 0 optional |
| **2** | **Data-integrity fixes (balance)** | (a) C-05: recompute allocations for **all** types in `UpdateAsync` (extract shared allocation method from `:192-446`); (b) D5/Q-B1: remove Annual gate `EmployeeLeaveService.cs:370-391` (keep Emergency gate `:362-366`); ensure update-path parity does not reintroduce the gate | none (C-05 = defect; Q-B1 = decided) | medium (consumption logic) | Wave 1 (a) for job safety during tests |
| **3** | **Contract follow-through (FE)** | G-9: tighten FE `LEAVE_TYPE_OPTIONS` + zod `1..9 → 1..4` for the general leave form (after/with Wave 1b) | R4 (confirm FE track state) | low | Wave 1b |
| **4** | **Validator order-trap fix → wiring** | (a) G-7: `CreateSpecialLeaveValidator` allowlist 3→5 types + message fix (**must precede any execution**); (b) G-8/O-2: choose mechanism (manual `IValidator<T>` per `LeavePolicyService` precedent recommended) and wire the 6 dead validators (3 leave-request, 1 special, 2 balance) | O-2 (strategy choice) | low–medium | Wave 4a before 4b, hard |
| **5** | **Seeder corrections** | Sick `LeavePolicySeeder.cs:37` 22→24 (D-I7 content); explicit MDPR literals for all 9 rows **iff R1 ruled values**; **no backfill**; scaffold migration **iff R2 authorized** (document clobber list first) | **R1, R2** | medium (migration clobber risk) | Wave 0 |
| **6** | **U-NEW-2 Special overlap rewrite** (largest change) | G-3/G-4/G-5/G-6: rewrite `RestoreOverlappingLeaveBalancesAsync`/`ReApplyOverlappingLeaveBalancesAsync` — true overlap window, exclude-only-overlapping-days on the general record, overlap-only balance refund/deduct, Sick→`AnnualDays` branch, per-year attribution, symmetric clamp, `BeginTransactionAsync` on create+cancel, duplicate-restoration prevention (E-8 mechanism) | **Q-5/E-2** (overlap unit), **E-3** (multi-year), **E-7** (clamp), **E-8** (dup design); E-6/E-9/E-10 rulings as needed | **high** (core workflow) | Wave 4a (validator fix independent but ordered), Wave 0 rulings |
| **7** | **Architecture Option B (D10)** | Generator obtains policies via `ILeavePolicyService` (R3 contract shape); delete `_context.LeavePolicies` read `:43-45`; add `IsActive` exclusion for new entitlements (D-I8/C-03) on the retrieval path; parity tests vs pre-change behavior | **R3**; O-3 (filter placement) | medium | Wave 0; tests (Wave 10a) ideal first |
| **8** | **Background/generator resilience** | C-06: replace year-level gate with per-(employee,year,type) completion + `DbUpdateException` "already exists" handling (FS-4); typed errors instead of bare `Exception` (`:33`, `:1437-1438`); O-1 multi-instance note | O-1 (concurrency design) — soft | medium | Wave 1a (host must survive failures first) |
| **9** | **Q-B6 request layer** | Sick branch consults `AllowNegativeBalance`/`MaxNegativeDays` per the clarified rule | **Q-2** | medium | Wave 0 clarification |
| **10** | **Q-B7 recalculation workflow** | Balance-layer workflow: (a) impact computation over existing balances; (b) surface impact ("SHOWN"); (c) explicit HR approval gate; (d) transactional apply `NewBalance = max(New − Used, 0)`, preserve `UsedDays`; decline ⇒ no mutation. Trigger/choice side = W1 contract | **R5** (hand-off), **Q-3** (entitlement semantics for apply); preview design may start on R5 alone | high (bulk mutation) | Waves 2, 7 (safe mutation surface) |
| **11** | **C-18 consolidation** | Policy-cap validation in manual balance CRUD (`EmployeeLeaveBalanceService`); delete-guard/soft-delete (O-4); route self-service/report reads through the service; coordinate the special-service writer half with Wave 6 (single-owner-per-file) | O-4 | high (structural) | Waves 6, 7 |
| **12** | **MDPR consumption** | Special duration switch `MaximumDaysPerYear → MaximumDaysPerRequest` (`:122, :129`); general per-request cap (Q-6 site) if ruled; E-12 0-day guard if ruled | **R1** (values — else 0-day defect), Q-6, E-11/E-12 | high if mis-sequenced | Wave 5 (values exist) |
| **13** | **Tests & matrices** | Write+run the three agents' regression matrices incrementally per wave (Agent 3 §8 groups A–G; Agent 1 §8 A–F; Agent 2 §10) — start with Wave 0 baseline (generator proration, cascade, approve/cancel symmetry, update-then-approve) | test-writing authorization | — | each wave's code |
| **14** | **Integration closure** | C-19 FE contract alignment (G-matrix); C-17 backend-repo decision recording (documentation authorization); G-10/C-15 dead-artifact cleanup **iff Q-1 ruled** | R4, Q-1, C-17 authorization | low | Waves 3, 13 |

**Fully blocked (no wave):** **U3 exact monthly distribution** — Q-4 stop-rule; revisit only after a product algorithm decision exists.

---

## Explicit sequencing constraints (hard)

1. **4a before 4b** — enabling validator execution with the 3-type list breaks Maternity/Paternity (order trap).
2. **Wave 5 before Wave 12** — MDPR switch with seed=0 creates 0-day specials.
3. **Wave 6 rulings (Q-5, E-3, E-7, E-8) before Wave 6 code** — D2 forbids inventing edge behavior.
4. **Wave 1a before any wave that runs background code under test** — host-stop risk amplifies every other failure.
5. **Wave 2 before Wave 10** — Q-B7 apply must not run on top of C-05's zeroed allocations.
6. **Wave 6 before Wave 11 special-writer half** — one owner per file.
7. **G-1 (Wave 1b) and G-2 (update path) gated separately** — Q-7 decides update-path scope.
8. **No wave modifies:** migrations without R2, historical rows, `MaximumDaysPerRequest` definition, date/working-day semantics of the general path, or W1-owned files.

## Cross-wave ownership map (single owner per file, per wave)

| File / area | Owning wave |
|---|---|
| `YearlyLeaveBalanceJob.cs` | 1a, 8 |
| `EmployeeLeaveService.cs` (rejection, gates, update-allocations) | 1b, 2, 9 (sequential edits in one file — merge carefully) |
| FE leave form constants/schemas | 3, 14 |
| `CreateSpecialLeaveValidator.cs` + wiring | 4a, 4b |
| `LeavePolicySeeder.cs` + new migration | 5 |
| `EmployeeSpecialLeaveService.cs` | 6 (then 12 for duration switch) |
| `LeaveBalanceGeneratorService.cs` + `ILeavePolicyService` read surface | 7, 8 |
| Balance layer (Q-B7, manual CRUD, reads) | 10, 11 |
| Tests | 13 (incrementally alongside each wave) |

## Success criteria for an adopting window (verification hooks)

- Every wave lists its regression scenarios (agent reports §8/§10/§8) run and passing.
- Gap matrix C-IDs flip from IMPLEMENTATION GAP → VERIFIED FIXED with new evidence lines.
- No unresolved-question ID remains open for work it blocks (register §D empty for shipped waves).
- Append-only `TODO.md` updated by that window's coordinator with its own before/after hash proof.

*End of document — Window 2, deliverable 5 of 6 coordinator documents. Proposals only; nothing implemented or authorized.*
