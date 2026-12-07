# Leave Policy Window 2 — Product Decisions (Authoritative Record)

**Window:** Leave Policy — Window 2 (Documentation & Planning, read-only)
**Date:** 2026-11-10
**Owner:** Coordinator (documentation only)
**Status of this document:** Record of confirmed product decisions. **A decision does NOT authorize implementation.** All implementation requires a separately authorized implementation window with its own mission, scope, and verification rules.
**Supersedes:** nothing; complements `scripts/i18n-pending/TODO.md` (append-only tracker) and the Window 1 closeout records.

---

## 1. Authority & rules of use

1. The ten decisions below were confirmed before/by the Window 2 closeout recorded in `scripts/i18n-pending/TODO.md` (section `## Leave Policy Window 2 — Decision closeout (2026-11-10)`). They are **authoritative and not reopenable** inside this window.
2. Decisions are **product rulings**. They define *what* behavior is required; they do not select designs, algorithms for undefined edge cases, file edits, migrations, or test code. Those belong to an implementation window.
3. Where a decision and an older record conflict on **timing/ownership**, the newer Window 1/Window 2 sections of `TODO.md` govern (per the supersession rule at `TODO.md` §"supersession" — "where they conflict with §1–§2 above, this section governs").
4. Edge cases not explicitly resolved by a decision are listed as **unresolved** in `LeavePolicy-W2-Unresolved-Questions.md` and **must not be invented** by any downstream window.

---

## 2. The ten confirmed decisions

### D1 — U-NEW-1 · Special Leave Workflow
Special Leave is created by **HR only**. Newly created Special Leave is **immediately `Approved`**. There is **no `Pending` workflow**. There is **no `Reject` action**. The only subsequent action is **`Cancel`**.

- *Current-code status (verified):* **Compliant** — `EmployeeSpecialLeaveService.cs:163` hardcodes `Status = Approved`; interface exposes only Create/Cancel; no approve/reject route exists.
- *Residual:* dead workflow artifacts (orphan `RejectSpecialLeaveDto`, unused approval permissions, `Pending/Rejected` enum values, entity rejection fields) = open **technical-cleanup** decision (see gap matrix C-15). Recorded, not decided.

### D2 — U-NEW-2 · Special Leave Overlap Priority
Special Leave has **priority over overlapping general leave**.
- On **create**: identify the overlapping period with the employee's general leave; **exclude ONLY the overlapping days** from the general leave; **restore ONLY the corresponding overlapping amount** to the general leave balance; **preserve all non-overlapping days and their consumption**.
- On **cancel**: **restore the overlapping period** to the general leave; **deduct the corresponding balance again**; preserve all non-overlapping days.
- The operation must **preserve consistency** between leave records and balances. **Transactional integrity** and **duplicate-restoration prevention** are required implementation concerns.
- Edge cases not explicitly resolved must **not** be invented.

- *Current-code status (verified):* **Not compliant** — restore/re-apply refunds full `TotalDays` (unprorated), never modifies the general leave record, missing Sick→`AnnualDays` branch, clamp asymmetry, no transaction, no duplicate prevention (`EmployeeSpecialLeaveService.cs:362-527`).
- *Scope note:* the wording covers **general-leave** overlap only; special-vs-special treatment is not stated by the decision (unresolved E-1).

### D3 — U-NEW-4 · Special Leave Duration
Special Leave uses **Calendar Days**; start and end dates **inclusive**; **weekends and public holidays are included**; **do NOT** apply Working Days calculation to Special duration. This does **not** change general leave duration rules.

- *Current-code status (verified):* **Compliant on the dedicated path** (`CalculateBereavementLeavePeriod` / `CalculateMarriageLeavePeriod`, `EmployeeSpecialLeaveService.cs:301-343`) — pure calendar arithmetic. General path keeps working-days rules (unchanged, as required).

### D4 — U-NEW-5 / Q-B4 · Creation Endpoint
Special types must be created **exclusively** through the dedicated HR Special Leave workflow. The **General Leave Endpoint must REJECT** new Special Leave creation (`LeaveType` 5–9). **Existing historical records must remain intact** — no deletion, no automatic conversion.

- *Current-code status (verified):* **Not compliant** — `EmployeeLeaveService.CreateAsync` has no type allowlist; types 5–9 land as ordinary Pending general leaves; update path can also set type to 5–9. Historical rows currently preserved only by inaction.

### D5 — Q-B1 (Option A) · Emergency Balance Independence
Emergency Leave consumes the **Emergency balance ONLY**. Annual balance is **not required**. Annual balance must **NEVER** cover an Emergency balance shortage. Insufficient Emergency balance is handled according to **Emergency balance rules**.

- *Current-code status (verified):* **Not compliant** — double-gate intact: Emergency remaining check **AND** Annual remaining check (`EmployeeLeaveService.cs:362-391`); only Emergency is ever consumed.

### D6 — Q-B3 · `MaximumDaysPerRequest` Ownership
The `MaximumDaysPerRequest` field belongs to **Window 1** (entity, DTOs, migration, existing-record defaults/backfill, CRUD validation, FE contract). Window 2 **consumes** the field **after** Window 1 provides the approved contract. **Window 2 must NOT modify or redesign it.**

- *Delivery status (verified):* **Delivered by Window 1** — entity `LeavePolicy.cs:17`; DTOs; migration `20261109230804` (default 0 + `UpdateData 0` for rows −1…−9); validators; mapping; tests. Seeder carries no literals (implicit 0). Consumption sites (Special duration switch, general per-request cap) remain **unassigned/unimplemented** — and are blocked on the seed-value ruling (unresolved R1).

### D7 — Q-B6 · Sick Negative Balance
Sick follows the **same negative-balance rules as Annual**: HR may enable `AllowNegativeBalance`; HR may configure `MaxNegativeDays`; **when disabled, `MaxNegativeDays` must be zero**; **no additional Sick-specific** negative-balance restriction is required. (Window 1 §2.7 supersession: when enabled, a **positive** value `>0` is required; when disabled → zero.)

- *Current-code status (verified):* **Policy layer compliant** (W1: type restriction, forced zero, `>0` rule, executing validators). **Request layer not compliant**: the Sick request path never consults the pair — enabling it today has no effect on any request. How the negative allowance interacts with the existing Sick→Emergency→Annual→Unpaid cascade is **unresolved** (Q-2).

### D8 — Q-B7 (Option C) · Policy Entitlement Reduction
HR may change entitlement even when some employees have already consumed more than the new entitlement. The **impact on affected employees must be SHOWN**. HR must **EXPLICITLY approve** applying the change to existing balances. **No automatic recalculation** without explicit approval. **Preserve historical `UsedDays`**. `NewBalance = max(NewEntitlementAsOfRecalculationDate − UsedDays, 0)`.

- *Current-code status (verified):* **100% unimplemented** — no impact computation, no approval gate, no formula application anywhere; policy Update touches only the policy row. The bulk-recalculation workflow is Window 2 scope; the trigger/HR-choice contract is owed by Window 1 §2.11 (unresolved R5). `NewEntitlementAsOfRecalculationDate` semantics are unresolved (Q-3).

### D9 — D4-scope RFI (Option B) · Mid-year Proration
Keep **Mid-Year Proration in `LeaveBalanceGenerator`**. Employees joining during the year receive a **proportional entitlement for the eligible portion** of that year. **Preserve the approved exact monthly distribution for Annual entitlement** (monthly allocations sum exactly to the annual entitlement; no fixed 2.33; no silent discard). **Do NOT invent** rounding rules, month boundaries, or cutoff semantics.

- *Current-code status (verified):* Placement already satisfied (proration solely in the generator, `LeaveBalanceGeneratorService.cs:71-118`). **The exact monthly distribution has no implementation site** — the generator makes a one-shot integer grant; no accrual/ledger mechanism exists; int storage + 2-dp `DaysPerMonth` prevent fractional accruals. Per the decision's own stop-rule, this calculation change is **blocked pending clarification** (unresolved Q-4).

### D10 — Architecture Interpretation RFI (Option B) · Policy Access
`LeaveBalanceGenerator` must obtain policies through **`ILeavePolicyService`**, NOT directly through `DbContext`. The policy service must own **meaningful policy retrieval and domain validation** responsibilities. **Do NOT** create a duplicate service or a superficial DbContext wrapper. Inspect existing service contracts before proposing changes.

- *Current-code status (verified):* **Not compliant** — generator reads `_context.LeavePolicies.AsNoTracking()` directly (`LeaveBalanceGeneratorService.cs:43-45`). `ILeavePolicyService` already owns real domain validation (CRUD-time rules, executing validators); only an internal retrieval surface for services is missing. No duplicate service is needed.

---

## 3. Explicitly not reopened

| Item | Reason |
|---|---|
| **U-NEW-3 / Q-B5** (`IsActive=false` blocks new entitlements) | Semantics decided earlier by **D-I8 Option A**; implementation recorded for a future wave. Not revisited in Window 2 (its consumer-filtering implementation is tracked as a Window 2 gap in the matrix, C-03). |
| **U1–U4** (LeaveType rule set: 4 general + 5 special types, Emergency manual MDY=10, Unpaid no cap, `RequiresBalance` derivation) | Resolved by Window 1 §2.2–§2.5; verified against seeder/service state. |
| **§2.7 supersession** (negative-balance `>0` when enabled) | Governs Q-B6 interpretation; already implemented by Window 1. |
| **D-I7 seeder content** (Sick `MaximumDaysPerYear` 22→24; NO backfill) | Decision **content** unchanged and still authoritative; only its **timing/ownership** was superseded (next section). |

---

## 4. Recorded supersession clarification (D-I7 timing)

Two `TODO.md` statements conflict on *when/who*:

1. **D-I7 (2026-11-08):** fix the seeder constant Sick 22→24 "as a **Wave-1 BE code change**".
2. **Window 1 Phase 0 §4 (2026-11-10):** explicitly defers "(1) Leave Policy Seeder behavior … to Window 2".

**Coordinator ruling:** the newer Window 1 Phase 0 §4 **supersedes D-I7 for ownership/scheduling** (per `TODO.md`'s own supersession rule). The **decision content is unchanged**: Sick `MaximumDaysPerYear = DaysPerMonth × 12` (22 → 24), **NO backfill**, no existing record/balance/entitlement touched. Corroborated: Window 1 did **not** edit `LeavePolicySeeder.cs` (Sick remains 22 at `:37`). The seeder edit itself is **not authorized by this document** — it belongs to a future implementation window with migration authorization (see unresolved R2).

---

## 5. What these decisions do NOT authorize

- No source, DTO, entity, service, controller, validator, configuration, migration, schema, test, or frontend edits.
- No database operations, migrations, seeders, backfills, or record conversions.
- No builds, tests, application startup, or endpoint calls.
- No resolution of the unresolved items in `LeavePolicy-W2-Unresolved-Questions.md`.
- No implementation sequencing — see `LeavePolicy-W2-Implementation-Roadmap.md` (proposals only).

---

## 6. References

- `scripts/i18n-pending/TODO.md` — Window 1 Phase 0 (`:943+`), Window 2 Decision closeout (`:1029+`), confirmed LeaveType rules (`:895+`).
- `LeavePolicy-W2-Agent1-Special-Leave-Report.md` (D1–D4 mapping).
- `LeavePolicy-W2-Agent2-Leave-Balance-Report.md` (D5, D7–D10 mapping).
- `LeavePolicy-W2-Agent3-Seeder-Background-Architecture-Report.md` (D6 seeder/ownership, D10 generator-side view).
- `LeavePolicy-W2-Architecture-Gap-Matrix.md` — per-finding status after these decisions.

*End of document — Window 2, deliverable 1 of 6 coordinator documents.*
