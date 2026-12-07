# Leave Policies P4 — Scope Assessment (Shared-File Coordination & Scope Recovery)

**Date:** 2026-11-18 · **Type:** READ-ONLY scope audit — no implementation performed
**Repos:** Frontend `MicroERP.Frontend` (`feature/recruitment-frontend` @ `393ef22`) · Backend `Micro ERP` @ `bf3d604`
**Method:** Sidebar/state recovery + exactly 3 parallel read-only agents (findings recovery, shared-file inventory, technical scope) + coordinator reconciliation against source.

---

## 1. Executive Summary

P4's original scope — **Shared-file Coordination** — was recovered in full from the canonical audit record (`scripts/i18n-pending/TODO.md:1498-1626`, section (g) line 1602) and cross-checked against the P3 plan, the P3 final report, and today's source. All **31 original findings (LP4-01…LP4-24 + S-LP4-01…S-LP4-07) were recovered — 0 Not Recovered.**

After P1 (1 finding), P2 (8 findings), and P3 (11 findings, CLOSED — PASS), **4 findings remain P4 CONFIRMED** — exactly the items the original P4 sketch named: **LP4-24, S-LP4-01, S-LP4-03, S-LP4-04** — plus **1 unnumbered sketch item** (status-aware `getApiErrorMessage` in shared `apiError.ts`). The remaining 26 findings are closed (20), deferred (1), excluded (2), out of P4 scope (3), or pending verification (1). No P3 finding is reopened.

P4 is small but genuinely cross-feature: three of its target files are **shared, dirty, and owned by concurrent windows** (`ConfirmDialog.tsx` +25/−6; `apiError.ts` and `tableRowKeyboard.ts` both untracked/new with 61 and 44 importers). Execution requires strict per-file serialization and separate authorization for each shared file.

**Final verdict: `P4 SCOPE READY WITH LIMITATIONS`** (limitations: S-LP4-01 needs deployment-side evidence outside the repo; shared files need concurrent-owner coordination; S-LP4-02 cannot be established statically).

---

## 2. P3 Closure Reference

P3 is **CLOSED — PASS** and is not reopened by this assessment.

| Item | Evidence |
|---|---|
| 11 authorized findings implemented | `LP4-09, 11, 13, 14, 15, 16, 17, 18, 19, 21, 06` — P3 final report §B (session `ses_e1539b993ffeSrOORnll9IlUAN`) |
| Verification | `npx tsc -b` exit 0; ESLint on 12 touched files exit 0; EN/AR parity 100/100; required greps clean (0 `result.success/message`, 0 `preview.message`, 0 local `LEAVE_TYPE_OPTIONS`, 0 bare `permission="HR.LeavePolicy`, 0 stale display `leaveTypeName`, 1 `getLeaveTypeLabel` def at 7 sites/5 pages) |
| Sidebar | P3-0 … P3-12 all `completed` (opencode.db `todo` table) |
| Explicit exclusions | LP4-02 deferred · LP4-20 excluded (D5) · LP4-23 excluded (D5) · LP4-24 → P4 |
| Git preservation | Frontend HEAD `393ef22` unchanged, porcelain 526→526, staged 0; `AppRouter.tsx` contains inseparable P3 + concurrent-window changes; backend HEAD `bf3d604`, zero P3 backend writes |

Coordinator spot-checks this session re-confirmed P3 fixes intact in current source: LP4-13 (`LeavePoliciesPage.tsx:306-318` Clear-Filters), LP4-16 (`FormError` above Submit, `CreateLeavePolicyPage.tsx:358` / `UpdateLeavePolicyPage.tsx:488`), LP4-18 (`leavePolicyApi.ts:127-134` `ApiResult<void>`), LP4-06 at all 7 sites, LP4-19 (4 `RequirePermission` wrappers, 0 bare props in `AppRouter.tsx:489-520`).

---

## 3. Original Audit Findings Recovery

**Source of truth:** `scripts/i18n-pending/TODO.md` — "Leave Policies frontend focused audit (2026-11-16)":
- Findings table (b): lines **1516–1539** (LP4-01…LP4-24, with severities and per-finding status annotations)
- SUSPECTED table (c): lines **1545–1551** (S-LP4-01…S-LP4-07)
- Phase plan (g): lines **1597–1602** (P1 i18n · P2 error-mapping · P3 functional · **P4 coordination/dependencies**)
- P1 record (i): 1610–1616 · P2 record (j): 1618–1626

**Supporting sources:** `LeavePolicy-P3-Implementation-Plan.md` (§A exclusions, decisions D1–D6, ownership tables); P3 final report (session `ses_e1539b993ffeSrOORnll9IlUAN`, §A–F); current working-tree source (all status claims re-verified this session).

**Recovery result: 24/24 LP4 + 7/7 S-LP4 recovered. 0 `Not Recovered`. 0 guessed.** Two provenance notes: (1) LP4-06 has no entry in the original (g)3 sketch — its P3 membership came from the P3 plan §A.2/D6; (2) the P3 final report text was recovered from the OpenCode session store and independently corroborated by current-source greps.

**Original P4 definition (TODO.md:1602, verbatim intent):** "P4 — coordination/dependencies (NOT this feature's to change): status-aware `getApiErrorMessage` in shared `apiError.ts`; `rowKeyboardProps` a11y (LP4-24); `ConfirmDialog` busy-close guard (S-LP4-03); production `VITE_API_BASE_URL` verification (S-LP4-01); recalc table virtualization (S-LP4-04). Each requires separate authorization for the shared file."

---

## 4. Complete LP4-01…LP4-24 Status Matrix

| ID | Original description (condensed; key evidence) | Sev | Original phase | **Current status** | Evidence | P4 relevance |
|---|---|---|---|---|---|---|
| LP4-01 | AR locale missing `leavePolicy.recalculation` subtree → raw keys in Arabic; 30 keys orphaned in AR `ticket` | High | P1 | **ALREADY RESOLVED** (P1, 2026-11-17) | TODO:1516, (i):1610-1616; AR `recalculation` present (`translations.ts:7917`) | No — closed |
| LP4-02 | Unclear id error: non-actionable `invalidId` copy + bare `PageError`, no chrome (`LeavePolicyDetailPage.tsx:57-71`, `UpdateLeavePolicyPage.tsx:159-173`) | High | Unassigned; explicitly excluded from P2 & P3 | **DEFERRED** | TODO:1517 `[OPEN/DEFERRED]`; P3 plan §A.3; verified: EN `translations.ts:3724` / AR `:7898` unchanged; invalidId branches still bare | Not in P4 sketch — do not auto-assign; needs its own authorization (copy rewrite + chrome) |
| LP4-03 | 401/403/network collapse to one generic fallback; `apiError.ts` never reads status | High | P2 | **ALREADY RESOLVED** (P2 feature-locally via `leavePolicyError.ts`) | TODO:1518, (j):1618-1626; `src/features/leave/utils/leavePolicyError.ts` exists | Finding closed; its *shared-file successor* (status-aware `apiError.ts`) is a separate P4 sketch item |
| LP4-04 | Raw English backend text reaches AR UI (500/`Result.Failure` verbatim) | Medium | P2 | **ALREADY RESOLVED** (P2, feature-local allowlist + status mapping) | TODO:1519, (j) | No |
| LP4-05 | Multi-line validation dump in 4-s single toast | Medium | P2 | **ALREADY RESOLVED** (P2, local `\n`→bullets; shared SnackbarProvider untouched by design) | TODO:1520, (j):1626 | No — residual toast-length is shared `SnackbarProvider`, not a P4 sketch item |
| LP4-06 | Leave-type labels always English in AR UI (BE `LeaveTypeName` makes FE fallback dead) | Medium | Added to P3 as separate track (plan §A.2/D6) | **P3 CLOSED** | TODO:1521; P3 report; verified: `getLeaveTypeLabel` at all 7 sites/5 pages; 0 display uses of `leaveTypeName` | No |
| LP4-07 | Delete failure discards server reason | Medium | P2 | **ALREADY RESOLVED** (P2) | TODO:1522, (j); `LeavePoliciesPage.tsx:153-154` uses helper | No |
| LP4-08 | Detail/edit error branches bare, edit generic branch dead-ended, no Retry/401 action | Medium | P2 | **ALREADY RESOLVED** (P2 — chrome + Back; invalidId branches excluded per LP4-02) | TODO:1523, (j) | No — invalidId remnant belongs to LP4-02's deferral |
| LP4-09 | `isLeavePolicyNotFound` over-classifies any 404; `invalidId` unbounded to Int32 | Medium | P3 | **P3 CLOSED** | P3 plan §B.1; verified: `leavePolicyApi.ts:69-86` `isValidPolicyId` + strict 404 predicate | No |
| LP4-10 | Detail/edit fallback uses list-worded plural key | Low | P2 | **ALREADY RESOLVED** (P2 `loadDetailError`) | TODO:1525, (j) | No |
| LP4-11 | Hook `enabled: id > 0` ≠ page `invalidId` → doomed request | Low | P3 | **P3 CLOSED** | verified: `useLeavePolicies.ts:35` `isValidPolicyId(id) && …` | No |
| LP4-12 | List load error has no Retry despite PageError support | Low | P2 | **ALREADY RESOLVED** (P2 `common.retry` + `refetch`) | TODO:1527, (j) | No |
| LP4-13 | Filtered empty state has no Clear-filters CTA | Low | P3 | **P3 CLOSED** | verified: `LeavePoliciesPage.tsx:306-318` | No |
| LP4-14 | Recalc preview never shows year/generatedOn | Low | P3 | **P3 CLOSED** | verified: `RecalculateBalancesDialog.tsx:276-283` StatBlocks | No |
| LP4-15 | Preview renders raw English `preview.message` | Low | P3 | **P3 CLOSED** (D2 — FE composition) | verified: grep `preview.message` in `src` = 0 | No |
| LP4-16 | Create/edit never use `FormError` (toast-only failures) | Low | P3 | **P3 CLOSED** (D1) | verified: `FormError` above Submit both pages | No |
| LP4-17 | Dead `result.success`/`result.message` branches in 4 files | Low | P3 | **P3 CLOSED** | verified: 0 hits in the four files | No |
| LP4-18 | `deleteLeavePolicy` typed `ApiResult<null>` vs BE `Result` (= LP3-06) | Low | P3 | **P3 CLOSED** | verified: `leavePolicyApi.ts:127-134` `ApiResult<void>` | No |
| LP4-19 | Detail query before `canView`; inert bare `permission` props on 4 routes | Low | P3 | **P3 CLOSED** (D4 both parts) | verified: `AppRouter.tsx:489-520` — 4 wrappers, 0 bare props | No |
| LP4-20 | Terminology drift: "Max Days per Year" vs "Maximum Days per Request" | Low | Unassigned; **excluded from P3 by D5** | **EXCLUDED** | TODO:1535; D5; verified drift intact (`translations.ts:3730/3737`) | Not in P4 sketch; i18n micro-pass candidate under separate authorization |
| LP4-21 | Duplicated local `LEAVE_TYPE_OPTIONS` vs shared `leaveConstants.ts` | Low | P3 | **P3 CLOSED** (D3) | verified: 1 definition (`leaveConstants.ts:16`) | No |
| LP4-22 | No envelope validation → `error === undefined` on malformed 200 | Low | P2 | **ALREADY RESOLVED** (P2 `errorUnexpected`) | TODO:1537, (j) | No |
| LP4-23 | `staleTime` 0 + `retry:1` + error-branch-before-success replaces cached content | Low | Unassigned; **excluded from P3 by D5** | **EXCLUDED** | TODO:1538; D5; verified `AppProviders.tsx:23-24` unchanged | Not in P4 sketch; touches shared `AppProviders.tsx` → P4-*class* but requires fresh authorization |
| LP4-24 | List row focusable but no `role`/`aria-label` (shared `tableRowKeyboard.ts`) | Low | **P4** ((g)4 + plan §A.3) | **P4 CONFIRMED** | TODO:1539, :1602; verified: `tableRowKeyboard.ts` returns only `tabIndex`+`onKeyDown`; spread at `LeavePoliciesPage.tsx:359` | **Direct P4** — shared helper, 44 importing files |

**LP4 roll-up:** ALREADY RESOLVED = 9 (LP4-01, 03, 04, 05, 07, 08, 10, 12, 22) · P3 CLOSED = 11 (06, 09, 11, 13, 14, 15, 16, 17, 18, 19, 21) · DEFERRED = 1 (02) · EXCLUDED = 2 (20, 23) · P4 CONFIRMED = 1 (24) · PENDING VERIFICATION = 0 · OUT OF P4 SCOPE = 0 → **24** ✓

---

## 5. Complete S-LP4-01…S-LP4-07 Status Matrix

| ID | Original item (condensed) | Class | Original phase | **Current status** | Evidence | P4 relevance |
|---|---|---|---|---|---|---|
| S-LP4-01 | Missing production `VITE_API_BASE_URL` (only `.env.development`; `apiClient.ts:6`) → detail loads could fail for existing policies in prod | SUSPECTED/BLOCKED | **P4** ((g)4) | **P4 CONFIRMED** (verification-only; outcome needs deployment-side evidence) | TODO:1545, :1602; verified: only `.env.development` exists (no `.env*`, no CI/Dockerfile in repo) | **Direct P4** — shared env/config |
| S-LP4-02 | RHF resolver/schema swap after load — believed re-read per render, never runtime-verified | SUSPECTED | Unassigned | **PENDING VERIFICATION** | TODO:1546; static: schema `useMemo` (`UpdateLeavePolicyPage.tsx:96-99`) → `zodResolver(schema)` `:108`; runtime re-read behavior not statically establishable | Not in P4 sketch; even if confirmed, remediation would be feature-local |
| S-LP4-03 | `ConfirmDialog` dismissible while delete in flight (`onClose={onCancel}` unconditional) | SUSPECTED | **P4** ((g)4) | **P4 CONFIRMED** | TODO:1547, :1602; verified: `ConfirmDialog.tsx:45` still unconditional (buttons `:84/:93` disabled, `aria-busy` `:48`, close unguarded); precedent `RecalculateBalancesDialog.tsx:166` | **Direct P4** — shared component, 59 files / 86 call sites |
| S-LP4-04 | Recalc preview table: `stickyHeader` without constrained scroll container + unbounded rows | SUSPECTED | **P4** ((g)4) | **P4 CONFIRMED** (structural gap statically confirmed; perf impact runtime) | TODO:1548, :1602; verified: `RecalculateBalancesDialog.tsx:311` bare `stickyHeader`, `:335` unbounded `rows.map`, no `TableRegion` | **Direct P4** — leave-local file; remedy via shared `TableRegion` (read-only use) |
| S-LP4-05 | Zero-value policies valid FE+BE → "valid but useless" policy creatable | SUSPECTED (business rule) | Unassigned | **OUT OF P4 SCOPE** | TODO:1549; verified `min(0)` parity (`leavePolicySchemas.ts` ↔ BE `GreaterThanOrEqualTo(0)`) — product decision, not a defect | No — needs product decision |
| S-LP4-06 | `leaveType` zod `min(1)` without `.int()` vs BE `IsInEnum`; unreachable via Select | SUSPECTED (theoretical) | Unassigned | **OUT OF P4 SCOPE** | TODO:1550; verified `leavePolicySchemas.ts:123-125` unchanged | No — feature-local theoretical hardening |
| S-LP4-07 | `GET /leave-policies` returns whole table; client-side paging; unbounded at scale | SUSPECTED (contract note) | Unassigned | **OUT OF P4 SCOPE** | TODO:1551; contract unchanged | No — backend/API-contract scope, separate authorization |

**S-LP4 roll-up:** P4 CONFIRMED = 3 (01, 03, 04) · PENDING VERIFICATION = 1 (02) · OUT OF P4 SCOPE = 3 (05, 06, 07) → **7** ✓

---

## 6. Confirmed P4 Scope

**5 items** (4 numbered findings + 1 unnumbered sketch item). Every one is named in the original P4 sketch (TODO.md:1602).

### P4-1 · S-LP4-03 — `ConfirmDialog` busy-close guard
- **Why P4:** explicitly named in (g)4; shared component — "NOT this feature's to change".
- **Files:** `src/components/ConfirmDialog.tsx` (**shared**, dirty +25/−6 from concurrent a11y/typeScale window).
- **Shared?** Yes — 59 files / 86 call sites across ~25 features; 7 leave dialogs pass `loading`.
- **Other features:** every feature using ConfirmDialog (payroll, recruitment, access-management, attendance, leave…).
- **Coordination:** separate authorization; serialize with the a11y-window owner; re-verify `Dialog onClose` anchors immediately before editing; do not touch their token/id hunks.
- **Wave:** B1 (first shared-file step — smallest blast radius).
- **Acceptance:** `onClose={loading ? undefined : onCancel}` (grep); `aria-busy` retained; all 86 call sites compile unchanged; no dismiss-trap regression (contract note: consumers must clear `loading`); `tsc`/`eslint` exit 0.
- **Verification:** `npx tsc -b`; `npx eslint src/components/ConfirmDialog.tsx`; grep gates; consumer-inventory grep unchanged.

### P4-2 · LP4-24 — `rowKeyboardProps` row accessibility
- **Why P4:** explicitly assigned to P4 by (g)4 and P3 plan §A.3; shared helper.
- **Files:** `src/components/tableRowKeyboard.ts` (**shared, untracked `??`**, 19 lines, no `role`/`aria-label`); call site `src/features/leave/pages/LeavePoliciesPage.tsx:359` (leave-local).
- **Shared?** Helper yes — 44 importing files across ~20 features.
- **Other features:** payroll (×10), recruitment (×6), attendance, access-management, audit, ticket, holiday, department, employee, position, evaluation, superadmin, work-schedule, overtime/payroll-policy + leave.
- **Coordination:** separate authorization for the helper; additive-only API (optional label param; default output byte-identical for existing callers); if a new translated `aria-label` is needed → also serialize with the `translations.ts` window (insert by key name). **Never `role="button"` on `<tr>`.**
- **Wave:** B2.
- **Acceptance:** helper backward-compatible (all 44 imports compile with zero call-site edits except LeavePoliciesPage); leave row carries accessible name (grep); no `role="button"` on `<tr>`; default no-label output unchanged; `tsc`/`eslint` exit 0.

### P4-3 · Status-aware `getApiErrorMessage` in shared `apiError.ts` (unnumbered sketch item)
- **Why P4:** first item in (g)4; the Leave-Policies findings it would serve (LP4-03/04) are already closed feature-locally — this is a cross-feature refactor, not a finding fix.
- **Files:** `src/services/api/apiError.ts` (**shared, untracked `??`**, `getApiErrorMessage` `:42-59` still never inspects `response.status`).
- **Shared?** Yes — **61 importers** across ~15 features + shared `LeaveAttachmentsSection`/`NotificationsMenu`.
- **Other features:** access-management, attendance, audit, employee, employee-evaluation, leave, overtime-policy, payroll, payroll-policy, position, profile, public-careers, superadmin, recruitment…
- **Coordination:** separate authorization; owner of the file's first commit must be identified (untracked = no history to merge); signature must stay drop-in for all 61 callers; i18n keys (if any) go in `common.*` EN+AR by key name; leave keeps `leavePolicyError.ts` as its status-aware layer (do not duplicate logic in both places without a recorded decision).
- **Wave:** B3 (last — largest blast radius).
- **Acceptance:** all 61 two-arg call sites compile unchanged; status branches present (401/403/no-response/≥500 greps); 400 payload-message path preserved; any new keys at EN/AR parity 0-diff outside `leavePolicy`; `tsc`/`eslint` exit 0.

### P4-4 · S-LP4-01 — Production `VITE_API_BASE_URL` verification
- **Why P4:** explicitly named in (g)4.
- **Files:** `.env.development` (dirty, dev-proxy window's), `src/services/api/apiClient.ts:6` (dirty, security window's — read-only), `vite.config.ts` (dirty, +77); proposed **new** `.env.production` (does not exist → near-zero conflict).
- **Shared?** Config/build-level — affects all API traffic.
- **Other features:** entire app's dev/prod API targeting.
- **Coordination:** prefer creating a new `.env.production` (no file to clobber) over editing owned dirty files; actual production value requires **deployment/CI knowledge outside this repo**.
- **Wave:** C (independent of A/B; documentation/static-verification deliverable).
- **Acceptance:** written record of where production defines `VITE_API_BASE_URL` **or** explicit "absent from repo — deployment-side" conclusion; `apiClient.ts:6` reference confirmed; no runtime availability claims.

### P4-5 · S-LP4-04 — Recalc preview table bounded scrollport
- **Why P4:** explicitly named in (g)4 (virtualization/scroll).
- **Files:** `src/features/leave/components/RecalculateBalancesDialog.tsx:311,335` (**leave-local**, untracked dir); remedy reuses shared `src/components/TableRegion.tsx` (`stickyMaxHeight`) **read-only**.
- **Shared?** File is leave-owned; only read-only dependency on shared `TableRegion`. No shared edit, no new dependency (a virtualization lib would touch shared `package.json` — not recommended).
- **Other features:** none (leave-only consumer); intra-feature serialization if other leave windows touch the dialog.
- **Coordination:** standard leave-wave serialization; verify no concurrent leave window owns the dialog hunks at edit time.
- **Wave:** A2.
- **Acceptance:** bare `stickyHeader` table replaced with bounded `TableRegion stickyMaxHeight` scrollport (grep ≥1); no shared file in diff; no `package.json` change; `tsc`/`eslint` exit 0.

**Not confirmed for P4:** LP4-02 (DEFERRED — conditional add-on only with fresh authorization), LP4-20/LP4-23 (EXCLUDED by D5), S-LP4-02 (PENDING VERIFICATION), S-LP4-05/06/07 (OUT OF P4 SCOPE), all P1/P2/P3-closed findings (never reopened).

---

## 7. Shared-File Inventory

| File | Git state (this session) | P4 relevance | Importers/dependents |
|---|---|---|---|
| `src/services/api/apiError.ts` | **`??` untracked** (not in HEAD) | P4-3 target | 61 files |
| `src/components/tableRowKeyboard.ts` | **`??` untracked** (not in HEAD) | P4-2 target | 44 files |
| `src/components/ConfirmDialog.tsx` | **` M` +25/−6** (concurrent a11y window) | P4-1 target | 59 files / 86 call sites |
| `.env.development` | **` M`** (dev-proxy window) | P4-4 — read-only; prefer new `.env.production` | `apiClient.ts` |
| `src/services/api/apiClient.ts` | **` M`** (security window: safeStorage, Content-Type) | P4-4 — read-only unless interceptor later authorized | 31–33 files |
| `vite.config.ts` | **` M` +77** (LAN proxy + code-splitting) | P4-4 — read-only | build for everyone |
| `src/features/leave/components/RecalculateBalancesDialog.tsx` | `??` (leave dir untracked) | P4-5 target (leave-local) | leave-only |
| `src/app/i18n/translations.ts` | **` M` +6989/−319** (many windows) | Only if P4-2 needs a new key (prefer keyless) | every `t()` consumer |
| `src/app/router/AppRouter.tsx` | **` M` +852/−55, inseparable multi-feature** | Not a P4 target (P3 hunks inside) | entire app routing |
| `src/app/providers/AppProviders.tsx` | **` M`** (RTL/i18n window; queryClient block `:20-27` currently untouched) | LP4-23 only (EXCLUDED) | all React Query consumers |
| `src/app/providers/SnackbarProvider.tsx` | **` M` +30/−8** (DS window) | LP4-05 residual only (not a sketch item) | every snackbar caller |
| `src/components/PageError.tsx` / `EmptyState.tsx` / `FormError.tsx` / `index.ts` | ` M` / ` M` / `??` / ` M` | Read-only dependencies of leave P2/P3 | 154 / 110 / 56 files |
| `src/features/leave/utils/leavePolicyError.ts` | `??` (leave-owned) | P4-3 counterpart decision (keep or promote) | leave pages + dialog |
| `src/app/navigation.ts`, `authorization/permissions.ts`, `services/api/types.ts`, `package.json` | all ` M` (mixed windows) | Inventory only — **no P4 edits** | app-wide |
| Backend (`Micro ERP` @ `bf3d604`, 320 dirty incl. `LeavePolicy*`, untracked `Recalculation/`) | dirty, 0 staged | **Read-only contract verification only — zero backend writes in P4** | — |

**Leave-specific (safe for P4 waves, serialize among leave windows):** the four policy pages, `RecalculateBalancesDialog.tsx`, `leavePolicyError.ts`, `leaveConstants.ts` (zero edits), `leavePolicyApi.ts`, `useLeavePolicies.ts`, `leavePolicy.types.ts`, `leavePolicySchemas.ts`, `query-keys.ts`.

---

## 8. Ownership and Dependency Matrix

| Finding | File | Current Owner/Changes | Other Feature Dependencies | Conflict Risk | Recommended Coordination |
|---|---|---|---|---|---|
| P4-1 (S-LP4-03) | `ConfirmDialog.tsx` | Concurrent a11y/typeScale window (` M` +25/−6: `aria-busy`, `useId`, `typeScale`, spinner); guard still absent (`:45` unconditional) | 59 files / 86 call sites app-wide | **HIGH** | Separate authorization; 1–2 line hunk in the region that window just rewrote; re-verify anchors pre-edit; never touch their hunks |
| P4-2 (LP4-24) | `tableRowKeyboard.ts` + `LeavePoliciesPage.tsx:359` | Helper untracked (owner of first commit unidentified); leave page leave-owned | 44 files across ~20 features | **HIGH** (helper) / LOW (page) | Additive-only helper API; serialize helper edit from page edit; keyless fix preferred (avoid `translations.ts`) |
| P4-3 (apiError sketch) | `apiError.ts` | Untracked shared file from parallel windows; no status awareness | **61 files** across ~15 features | **HIGH** | Separate authorization; identify first-commit owner; drop-in signature; do alongside `leavePolicyError.ts` decision (keep vs promote — pick one) |
| P4-4 (S-LP4-01) | `.env.development` (owned/dirty), `apiClient.ts` (owned/dirty), `vite.config.ts` (owned/dirty), new `.env.production` | Three dirty files owned by dev-proxy/security/chunking windows | All API traffic | **MED–HIGH** if edited; **LOW** via new file | Create `.env.production` (no clobber); others read-only; deployment-side evidence outside repo |
| P4-5 (S-LP4-04) | `RecalculateBalancesDialog.tsx` | Leave-owned untracked; P3 already edited it (LP4-14/15/17) — closed | Leave-only | **LOW–MED** (intra-feature) | Standard leave serialization; use shared `TableRegion` read-only |
| (context) LP4-19/P3 | `AppRouter.tsx` | Inseparable +852/−55 multi-feature diff | Entire app | **HIGH if touched** | **P4 must not touch it**; never hand-edit piecemeal |
| (context) any new keys | `translations.ts` | +6989 foreign lines, continuously edited | Every `t()` consumer | **HIGH if edited** | Insert by key name, never line number; atomic EN+AR; P4 should need 0 keys |

**Top risks:** (1) three P4 target files are untracked/dirty and owned by concurrent windows — edit races their owners' commits; (2) leave P1–P3 output already depends on other windows' dirty shared changes (`PageError.action`, `EmptyState.action`, untracked `FormError`) — serialization must happen at commit granularity too; (3) `ConfirmDialog` guard targets the exact region a concurrent window rewrote; (4) status-aware `apiError` could regress 61 consumers if poorly scoped; (5) `ConfirmDialog` close-gating can trap users if a consumer leaves `loading=true`.

---

## 9. Cross-Feature Impact

- **Direct (would change shared code consumed by others):** P4-1 (ConfirmDialog → ~25 features), P4-2 (tableRowKeyboard → ~20 features), P4-3 (apiError → ~15 features).
- **Indirect (config-level):** P4-4 (env/API targeting for the whole app).
- **None:** P4-5 (leave-local file; shared `TableRegion` used read-only).
- **Zero backend impact:** backend repo stays read-only forever in P4 (its 320 dirty paths include uncommitted LP3-01 `LeaveTypeName` work + untracked recalc tests — any write risks destroying them).
- **Concurrent windows observed this session (must not be disturbed):** Employee Evaluation Overview design (23 open todos), Employee Evaluation technical design (6 open), Phase-0 design recovery (13 open), plus the DS/RTL, dev-proxy, security, and a11y windows owning the dirty shared files above.

---

## 10. Technical Risks

1. **Shared-file ownership races** (untracked `apiError.ts`/`tableRowKeyboard.ts`, dirty `ConfirmDialog.tsx`) — no git history to merge against for untracked files; hunk anchors drift (e.g., `translations.ts` grew 8103→8356 during the original audit).
2. **Blast radius of status-aware `apiError`** — 61 call sites; must not regress payload-message behavior for 400s.
3. **`ConfirmDialog` dismiss trap** — gating close on `loading` requires every consumer to clear `loading` on settle; document the contract.
4. **A11y regression risk in P4-2** — `role="button"` on `<tr>` would break table semantics; additive label param only.
5. **Verification ceiling** — repo has no test infrastructure (no `test` script/deps); all verification is static (`tsc`, `eslint`, greps, EN/AR parity). No runtime/browser claims permitted.
6. **S-LP4-01 unverifiable in-repo** — production env injection lives in deployment/CI outside this repository.
7. **Inseparable `AppRouter.tsx` diff** — any accidental touch would mix P3 + concurrent-window changes; P4 must not touch it.

---

## 11. Recommended P4 Execution Waves

**Wave A — Leave-local (no shared authorization; independently executable):**
- A1: **P4-5 / S-LP4-04** — bounded scrollport via shared `TableRegion stickyMaxHeight` (leave file, shared component read-only).
- A2 *(conditional — only if user separately authorizes)*: LP4-02 copy + chrome (currently DEFERRED — **not** part of base P4 scope).

**Wave B — Shared files, strictly serialized, one file per step, smallest→largest blast radius:**
- B1: **P4-1 / S-LP4-03** — `ConfirmDialog` busy-close guard (1–2 line hunk; re-verify anchors vs a11y window).
- B2: **P4-2 / LP4-24** — `rowKeyboardProps` additive a11y + leave call site.
- B3: **P4-3** — status-aware `getApiErrorMessage` in `apiError.ts` (61 consumers — do last, after B1/B2 prove the serialization process).
- Rule: consumer-inventory greps must pass before the next step begins; never two shared files in one step.

**Wave C — Env/config verification (independent of A/B):**
- C1: **P4-4 / S-LP4-01** — static deliverable: locate production `VITE_API_BASE_URL` definition or record "absent from repo — deployment-side"; optional `.env.production` template only under separate config authorization.

**Wave D — No-work inventory (documentation only):**
- D1: EXCLUDED/DEFERRED/OUT-OF-SCOPE register (LP4-02, LP4-20, LP4-23, S-LP4-02/05/06/07) — reclassification requires a fresh decision.

Ordering rationale: leave-local work has zero cross-feature blast radius and proves the wave mechanics; shared steps proceed smallest→largest; env verification is fully parallelizable; nothing in P4 touches `AppRouter.tsx`, `translations.ts` (unless a key becomes unavoidable), `AppProviders.tsx`, `SnackbarProvider.tsx`, or the backend.

---

## 12. Required Verification and Acceptance Criteria

**Mandatory gates (every wave):**
- `npx tsc -b` → exit 0; `npx eslint <touched files>` → exit 0.
- Git hygiene: nothing staged/added; porcelain baseline unchanged except intended files; 0 stashes; HEAD stays `393ef22` (frontend) / `bf3d604` (backend); backend repo byte-untouched.
- EN/AR leaf parity 0-diff if any key is added (0 keys preferred); no duplicate keys; insertions by key name.
- No runtime/browser/test-suite claims anywhere in the record (repo has no test infrastructure).

**Per-wave acceptance:** see §6 (P4-1…P4-5 acceptance criteria). Additional greps: `onClose` gated in `ConfirmDialog.tsx`; no `role="button"` on `<tr>`; status branches in `apiError.ts`; `TableRegion` present in the dialog; `package.json` diff empty; `leaveConstants.ts` diff empty; `AppRouter.tsx` untouched by P4.

---

## 13. Deferred and Excluded Items

| Item | Status | Basis |
|---|---|---|
| LP4-02 (unclear id error) | **DEFERRED** | Explicitly excluded from P2 (TODO:1621) and P3 (plan §A.3); not named in P4 sketch. Needs own authorization (copy rewrite + invalidId-branch chrome). |
| LP4-20 (terminology drift) | **EXCLUDED** | P3 Decision 5; not in P4 sketch. i18n micro-pass candidate. |
| LP4-23 (staleTime/retry cache-flip) | **EXCLUDED** | P3 Decision 5; not in P4 sketch; shared `AppProviders.tsx` (highest blast radius); partially mitigated by P2 Retry. |
| S-LP4-05 (zero-value policy) | **OUT OF P4 SCOPE** | Product decision, explicitly "not a parity defect". |
| S-LP4-06 (zod `.int()`) | **OUT OF P4 SCOPE** | Feature-local theoretical hardening; unreachable via UI. |
| S-LP4-07 (unbounded GET) | **OUT OF P4 SCOPE** | Backend/API-contract note; separate window/authorization. |
| LP4-06 backend hygiene (`LeaveTypeName` deprecation) | **OUT OF P4 SCOPE** | FE fix complete in P3; any BE change touches uncommitted backend state — future, separate authorization. |

---

## 14. Pending Verification

| Item | What cannot be established | What would establish it |
|---|---|---|
| **S-LP4-02** (status = PENDING VERIFICATION) | Whether RHF actually re-binds the swapped resolver after load (runtime behavior; static evidence only shows `useMemo` schema → `zodResolver(schema)` at `UpdateLeavePolicyPage.tsx:96-108`) | A runtime check (no test infra in repo; browser session) — and note: even if confirmed, remediation is feature-local and not in the P4 sketch |
| **S-LP4-01** (scope confirmed; *outcome* pending) | Where production defines `VITE_API_BASE_URL` — no `.env.production`, CI yaml, or Dockerfile exists in-repo | Deployment/CI knowledge outside this repository (Wave C deliverable) |
| **S-LP4-04** (scope confirmed; *impact* pending) | User-perceived performance impact of unbounded rows (structural gap statically confirmed) | Runtime with a large-org dataset — not required for the structural fix |

---

## 15. Final Verdict

# `P4 SCOPE READY WITH LIMITATIONS`

**Scope:** 5 items — LP4-24, S-LP4-01, S-LP4-03, S-LP4-04 (findings) + status-aware `apiError.ts` (sketch item) — exactly matching the original P4 sketch; 31/31 original findings recovered and classified; 20 already resolved, 11 P3-closed (not reopened), 1 deferred, 2 excluded, 3 out of P4 scope, 1 pending verification.

**Limitations:**
1. S-LP4-01's outcome depends on deployment-side evidence outside the repo (Wave C may conclude "absent from repo").
2. Three P4 target files are untracked/dirty and owned by concurrent OpenCode windows — execution requires per-file authorization and serialization; first-commit owners of `apiError.ts`/`tableRowKeyboard.ts` must be identified at implementation time.
3. S-LP4-02 remains statically unverifiable (runtime-only).
4. All verification is static — no test infrastructure exists in the repo; no runtime claims are part of this scope.

**This report is a scope assessment only. P4 implementation requires the user's separate explicit approval. No code, translation, TODO, API, routing, or git state was modified by this audit.**

---

*Artifacts: this file only (`LeavePolicies-P4-Scope-Assessment.md`, repo root, untracked). Sources read: `scripts/i18n-pending/TODO.md:1498-1626`, `LeavePolicy-P3-Implementation-Plan.md`, P3 final report (session store), both git worktrees (read-only), opencode session/todo state (read-only).*
