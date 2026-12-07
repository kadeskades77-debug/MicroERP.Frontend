# Leave Policy Window 2 — Unresolved Questions Register

**Window:** Leave Policy — Window 2 (Documentation & Planning, read-only) · **Date:** 2026-11-10 · **Owner:** Coordinator
**Purpose:** Single consolidated register of everything the Window 2 closeout and the three Window 2 agent reports could **not** answer from confirmed decisions. **Nothing in this register has been answered or invented here.** Each item states: question, why it is unresolved, who must answer (product/HR vs architecture vs evidence), what it blocks, and where it came from.
**Rules:** (1) Confirmed decisions are not reopenable — these are items **outside** their wording. (2) No implementation may proceed on an item while it is listed as **BLOCKING** for that work. (3) Evidence items ([RFI]) require runtime/DB/git access that this window was forbidden to perform.

---

## A. Product / HR decisions required (blocking)

| ID | Question | Why unresolved | Answered by | Blocks | Source |
|---|---|---|---|---|---|
| **R1** | What `MaximumDaysPerRequest` **values** should each seeded policy row carry (esp. the 5 Special types: candidates 60/5/7/3/30 derived from current `MaximumDaysPerYear` are **unapproved audit suggestions**)? And do seeder literals for MDPR belong to W1's "defaults" or W2's "seeder behavior"? | D6/Q-B3 gives ownership (W1 delivered field+0-defaults) but **no values**; W1 §4 defers seeder behavior to W2; no decision defines per-type per-request limits | Product/HR + coordinator ruling | Special-duration switch to MDPR (0-day defect if switched at 0), general per-request cap enforcement | Agent 3 §3.3, §11.1; Agent 1 E-11; X-3 |
| **R2** | **When/whether a migration may be scaffolded and applied** for seeder literal changes (Sick 22→24; MDPR values if R1 ruled). EF `HasData` diff emits unconditional `UpdateData` on rows −1…−9, **reverting manual API edits**. | No migration is authorized in any Window 2 document; D-I7 forbids backfill; clobber risk must be accepted consciously | Coordinator/implementation-window authorization | Any seeder edit taking effect | Agent 3 §3.4, §11.2 |
| **R3** | **Option B contract shape** for D10: typed "policies for calculation" read method vs `(LeaveType)LeaveTypeId` mapping on `GetAllAsync`; where `IsActive` filtering lives (policy-service side per Option B?); does `GetAllAsync` semantics change? | Decision fixes the *architecture direction*, not the API shape; DTO `LeaveType` is `string` while generator needs the enum | Architecture (implementation window design review), coordinated Agent 2 + generator switch | Wave: Option B generator switch | Agent 3 §5.3, §11.3; Agent 2 §6.3 |
| **R4** | What is the **status of the Window 1 frontend track** for C-19 (FE contract drift: `maxDaysPerYear` naming, `requiresBalance` still sent, `maximumDaysPerRequest` absent in `src`)? | FE work is outside W2 visibility; static drift confirmed, runtime/completion unknown [RFI] | Window 1 / FE-track owner | Sequencing any FE-touching work (G-9); integration tests (G-matrix) | Agent 3 §9.2, §11.6 |
| **R5** | **§2.11 / Q-B7 trigger contract from Window 1**: does W1 deliver an HR-choice UI/endpoint interaction for entitlement reduction, or only the documented integration contract? (No W1 Phase 6 report or §2.11 contract document found at repo root [RFI].) | D8/Q-B7 assigns the *workflow* to W2 but the *trigger/choice* to W1; the hand-off artifact is not verifiably present | Window 1 hand-off confirmation | Q-B7 workflow wave (impact preview → approval → apply) | Agent 2 D1/D3, §11.1; Agent 3 §9.3 |
| **Q-1** | **C-15 dead-artifact cleanup**: delete or keep the orphan `RejectSpecialLeaveDto`, unused approval permissions, `Pending/Rejected` enum values, entity rejection fields, read-side Pending/Rejected references, FE status keys? | D1/U-NEW-1 closed *behavior*; cleanup is a technical decision never ruled | Product/architecture | Cleanup change (touches attendance/report consumers) | Agent 1 §4 C-15, G-10 |
| **Q-2** | **Q-B6 cascade-vs-negative**: does "Sick follows the same negative-balance rules as Annual" mean a Sick request may go negative (Annual-style shortage check at `:428-433` pattern) **before** the Emergency→Annual→Unpaid cascade — or does the cascade remain authoritative with the negative pair merely configurable? | D7/Q-B6 states the policy-layer rules but not the request-path interaction; current code implements only the cascade | Product clarification | Sick request-layer implementation (Agent 2 Wave 4) | Agent 2 §8.1 |
| **Q-3** | **Q-B7 `NewEntitlementAsOfRecalculationDate` semantics**: proration base for a mid-year recalculation date (reuse `remMonths × DPM`? full `MDY`? hire-date-relative?); which balance rows are in scope (current year vs all years); impact-vs-in-flight-transaction concurrency. §2.11 forbids inventing closed-period/carry-forward rules. | D8 gives the formula shape but not these inputs | Product + architecture | Q-B7 apply step (preview can be designed; apply cannot) | Agent 2 §8.3, §5 B6 |
| **Q-4** | **U3 exact monthly distribution**: how to implement monthly allocations summing exactly to the annual entitlement given (a) no accrual mechanism exists, (b) `TotalDays/UsedDays` are `int`, (c) `DaysPerMonth` is `decimal(5,2)` (28/12 not representable; 12×2.33=27.96 silently discards), (d) proration base and cutoff semantics unspecified? | D9/D4-scope Option B explicitly says: **stop for clarification** if the repository cannot support safe implementation — it cannot | Product (algorithm decision) | Any monthly-distribution calculation change (**fully blocked**) | Agent 2 §5, §8.2; D9 stop-rule |
| **Q-5** | **E-2 overlap unit** (crux of U-NEW-2): when computing "the overlapping days" between a *calendar-day* special window and a *working-day* general leave (Fridays/holidays/other specials already excluded from stored `TotalDays`), what is the counting unit? Raw calendar dates would over-credit balances for Fridays never consumed. Record shape (shrink vs split the general leave) also undefined. | D2 defines the semantics but not the arithmetic unit; resolving statically requires real DB rows | Product/architecture + DB evidence | U-NEW-2 rewrite (G-3/G-4) | Agent 1 E-2 |
| **Q-6** | **MDPR enforcement site/semantics on the general path**: where does `MaximumDaysPerRequest` cap Annual/Sick requests (create only? update too?), and with what message? (Field delivered; no decision assigns the enforcement site.) | D6 assigns ownership, not enforcement design | Architecture decision | General per-request cap implementation | Agent 2 §8.6; C-09 |
| **Q-7** | **Update-path type change (E-5)**: is changing an existing general leave's type **to** 5–9 "new Special Leave creation" under D4/U-NEW-5 (wording says *creation*)? | Decision wording covers creation; update path not addressed | Product clarification | G-2 (update-path rejection) | Agent 1 E-5 |
| **Q-8** | **Legacy general-path rows with `LeaveType` 5–9 (E-4)**: may historical Pending 5–9 rows still be approved/rejected/deleted/updated under the new rejection rule? Their stored working-day `TotalDays` left as-is? | D4 says records intact (no deletion/conversion) but not *behavior on* them | Product clarification (read-only DB inventory first) | Legacy-row behavior; approve-path guard design | Agent 1 E-4, §7 step 8 |

---

## B. Technical edge cases — implementation-window rulings required (not product reopenings)

These are covered *in spirit* by confirmed decisions but require an explicit design ruling **before coding**; none may be invented ad hoc.

| ID | Edge case | Decision touched | Source |
|---|---|---|---|
| **E-1** | Special-vs-special overlap under D2's general-leave-only wording: keep the existing hard-block of Approved↔Approved specials? (Specials consume no own balance — inference only.) | D2 scope gap | Agent 1 E-1 |
| **E-3** | Multi-year general leaves: approval/cancel split Annual per year (`:937-956`, `:1276-1302`) but restore/re-apply attributes everything to `leave.StartDate.Year` — overlap exclusion must split per year. | D2 correctness | Agent 1 E-3 |
| **E-6** | Pending general leave overlapping a special create: restore processes only Approved rows — a general leave approved *after* the special would consume overlapping days on top. Exclude now? Block? Handle at approve? | D2 gap | Agent 1 E-6 |
| **E-7** | Balance insufficient at restore/re-apply time (`UsedDays < overlapAmount`): restore clamps ≥0, re-apply does not — what is the failure/repair policy? | D2 "preserve consistency" | Agent 1 E-7 |
| **E-8** | Duplicate-restoration prevention mechanism: processed-marker vs adjustment ledger vs row lock vs reconciliation — must also cover TOCTOU between overlap check and save, and re-create-after-cancel (legal for Marriage). | D2 explicit requirement, mechanism undefined | Agent 1 E-8 |
| **E-9** | Sequencing interleavings (special create → general cancel → special cancel; general re-create…) — who "owns" the overlap amount across interleavings? | D2 gap | Agent 1 E-9 |
| **E-10** | Special cancel timing: no "not started" guard (general has one); cancelling an old special years later mutates the original year's balance — intended? | D2 gap | Agent 1 E-10 |
| **E-12** | `MaximumDaysPerYear == 0` (or future MDPR=0) creates a **0-day Approved** special with no error — should 0-day specials be rejected? | adjacent to D3/D6 | Agent 1 E-12 |
| **O-1** | Gate-replacement concurrency design (C-06): per-row guard + unique index vs distributed lock/leader election for multi-instance (FS-8; `AttendanceOperationCoordinator` pattern available). | none (audit gap) | Agent 3 §11.4 |
| **O-2** | Validator enabling strategy: auto-validation vs explicit manual invocation (precedent = manual `IValidator` in `LeavePolicyService`); must never be enabled before the 3→5 allowlist fix (order trap). | none (audit gap) | Agent 3 §11.8; Agent 1 G-7/G-8 |
| **O-3** | D-I8 `IsActive` filter placement once Option B lands: policy-service-side retrieval filter vs per-consumer filters (generator + 2 request lookups + `GetAllAsync`). | D-I8 semantics decided; placement open | Agent 2 §8.5; C-03 |
| **O-4** | Balance hard-delete semantics (C-18): delete-guard vs soft-delete vs allow-with-warning — current hard delete + regenerate resets `UsedDays` to 0 (usage history destroyed). | none (audit recommendation) | Agent 2 §7 #9 |
| **O-5** | Q-B7 impact-preview endpoint/contract shape (preview vs apply endpoints, response shape for "impact SHOWN", transaction boundaries vs in-flight approve/cancel). | D8 rules fixed; contract open | Agent 2 §8.3 |

---

## C. Evidence gaps ([RFI]) — require access this window did not have

| ID | Missing evidence | Would settle |
|---|---|---|
| **V-1** | **Live DB state**: historical `EmployeeLeaves` rows with types 5–9 (count/status); balance `UsedDays` drift magnitude; operator-edited policy rows; `IsActive` values; migration `20261109230804` applied? | E-4 inventory, drift baselines, R1 input |
| **V-2** | **Runtime/HTTP behavior**: validator non-execution over HTTP; `Result.Failure → HTTP 200` contract; host-stop-on-exception (FS-1); overlap-unit ground truth needs real rows | C-12, wire contracts, FS-1, Q-5 |
| **V-3** | **W1 test execution results** (bin artifacts prove a build, not a pass) | C-16 baseline confidence |
| **V-4** | **Git state** (committed vs working tree for W1 changes; dating W1 edits) | change provenance |
| **V-5** | **Role→permission assignment** for `EmployeeSpecialLeave.Create` (definition verified; seeding not traced) | D1 "HR only" data-level proof |
| **V-6** | **W1 FE-track completion** (R4) and any W1 §2.11 contract document (R5) — not found at repo root | C-19, Q-B7 hand-off |
| **V-7** | **InMemory `HasData` behavior** in `LeavePolicyServiceTests` ctor (seed rows present without `EnsureCreated`?) | test-fixture fidelity |

---

## D. Explicitly blocked (safe implementation impossible today)

| Work | Blocking question(s) | Rule |
|---|---|---|
| U3 exact monthly distribution | **Q-4** (+ V-1 for real distribution data) | D9 stop-rule: document blocker, stop — no rounding/cutoff algorithm may be designed |
| Special duration switch to MDPR | **R1** (values) + Q-5-adjacent E-11 sequencing | 0-day grants if switched while seed = 0 |
| Q-B7 apply step | **R5** (W1 contract) + **Q-3** (entitlement semantics) | Preview/impact design may proceed; apply may not |
| Q-B6 request-layer | **Q-2** | Do not invent cascade-vs-negative order |
| U-NEW-2 rewrite | **Q-5/E-2** (+ E-3, E-7, E-8) | D2 forbids inventing edge behavior |
| Any seeder edit | **R1** + **R2** | Migration clobber risk + unauthorized migration |
| G-2 update-path rejection | **Q-7** | Wording scope unclear |
| Legacy 5–9 row behavior | **Q-8** + V-1 | Read-only inventory first |

---

## E. Summary counts

- **Product/HR/coordinator decisions pending:** 12 (R1–R5, Q-1–Q-8)
- **Technical rulings pending:** 15 (E-1, E-3, E-6…E-10, E-12, O-1…O-5)
- **Evidence gaps:** 7 (V-1…V-7)
- **Fully blocked workstreams:** 8
- **Decisions reopened:** **0** — this register contains no confirmed-decision items.

*End of document — Window 2, deliverable 3 of 6 coordinator documents.*
