# MicroERP — Master Browser Testing Checklist

## 1. قواعد الاختبار

**الهدف:** إغلاق اختبارات واجهة MicroERP يدويًا من خلال المتصفح، مع توثيق الأدلة والنتائج.

### حالات الاختبار

* NOT TESTED: لم يُنفذ الاختبار.
* PASS: اجتاز الاختبار مع دليل واضح.
* FAIL: ظهرت مشكلة مؤكدة.
* BLOCKED: تعذر تنفيذ الاختبار بسبب مانع خارجي.

### بيانات كل اختبار

يجب توثيق:

* Test ID
* الصفحة أو المكوّن
* خطوات الاختبار
* النتيجة المتوقعة
* النتيجة الفعلية
* Screenshot أو دليل مناسب
* الحالة النهائية

---

# 2. Dark Mode

## DM-01 — Shell & Navigation

* [ ] Sidebar appearance
* [ ] Navigation hover and active states
* [ ] Expanded and collapsed navigation
* [ ] Header and user menu
* [ ] Badges and status indicators
* [ ] Dropdowns and popovers
* [ ] Dialogs and drawers

## DM-02 — Attachments

* [ ] Attachments list
* [ ] Empty state
* [ ] File preview
* [ ] File download
* [ ] File deletion
* [ ] Upload behavior
* [ ] Zero-byte file handling
* [ ] Unsupported file types
* [ ] Invalid Leave ID
* [ ] Loading state
* [ ] Error and retry behavior
* [ ] Repeated or concurrent requests

## DM-03 — Employee Documents

* [ ] Documents list
* [ ] Empty state
* [ ] Preview
* [ ] Download
* [ ] Upload
* [ ] Delete
* [ ] Loading and error states

## DM-04 — Leave Attachments

* [ ] Existing attachments
* [ ] New upload
* [ ] Preview and download
* [ ] Delete
* [ ] Invalid or missing attachment
* [ ] Loading and error states

## DM-05 — Payroll Expanded Rows

* [ ] Expand and collapse
* [ ] Expanded content readability
* [ ] Nested data presentation
* [ ] Loading and empty states
* [ ] Hover and focus states

## DM-06 — Dashboard

* [ ] KPI cards
* [ ] Charts
* [ ] Chart legends
* [ ] Tooltips
* [ ] Empty state
* [ ] Loading state
* [ ] Error state
* [ ] Horizontal overflow

## DM-07 — Accessibility

* [ ] Keyboard navigation
* [ ] Focus indicators
* [ ] Skip link
* [ ] Dialog keyboard behavior
* [ ] Accessible loading announcements
* [ ] Contrast of error and warning states

## DM-08 — Theme Consistency

* [ ] No Light Mode flash before Dark Mode initialization
* [ ] Primary button contrast
* [ ] Success and warning contrast
* [ ] Error and danger chips
* [ ] Hover states
* [ ] Focus-ring visibility
* [ ] Text and secondary text contrast

---

# 3. Light Mode

## LM-01 — Dashboard

* [ ] KPI cards
* [ ] Department Distribution chart
* [ ] Payroll Trend chart
* [ ] Chart legends and labels
* [ ] Tooltips
* [ ] Loading state
* [ ] Empty state
* [ ] Error state

## LM-02 — Attendance

* [ ] Attendance Performance chart
* [ ] Attendance Reports
* [ ] Chart labels and legends
* [ ] Loading and empty states
* [ ] Responsive behavior

## LM-03 — Employee History

* [ ] Employee Performance History chart
* [ ] Chart labels and legends
* [ ] Tooltips
* [ ] Loading and error states

## LM-04 — Payroll Overview

* [ ] Page loading
* [ ] KPI and summary cards
* [ ] Charts and tables
* [ ] Expanded content
* [ ] Empty and error states
* [ ] Responsive layout

## LM-05 — Employees

* [ ] Employee listing
* [ ] Search and filters
* [ ] Employee details
* [ ] Related navigation
* [ ] Loading and error states

## LM-06 — Responsive & Overflow

* [ ] 1280px viewport
* [ ] Smaller desktop viewport
* [ ] Tablet viewport
* [ ] Mobile viewport
* [ ] No unintended page-level horizontal scrolling
* [ ] Tables and cards remain usable
* [ ] Chart legends are not clipped

## LM-07 — RTL/LTR

* [ ] Dashboard LTR
* [ ] Dashboard RTL
* [ ] Payroll Overview RTL/LTR
* [ ] Attendance RTL/LTR
* [ ] Employee History RTL/LTR
* [ ] Text alignment
* [ ] Icons and directional controls
* [ ] Charts and legends

## LM-08 — Accessibility

* [ ] Skip link
* [ ] Keyboard navigation
* [ ] Focus indicators
* [ ] aria-live announcements
* [ ] Loading and result announcements
* [ ] Dialog accessibility

---

# 4. Cross-Theme Regression

* [ ] Switch Light → Dark
* [ ] Switch Dark → Light
* [ ] Refresh while Dark Mode is active
* [ ] Refresh while Light Mode is active
* [ ] Navigate between pages after switching
* [ ] Verify dialogs and menus in both themes
* [ ] Verify no stale theme styling
* [ ] Verify RTL/LTR after theme switching

---

# 5. Independent Functional Browser Testing

## Public Careers Portal

**Execution condition:** Only after frontend implementation and job Seeder completion.

* [ ] `/careers`
* [ ] Vacancy details
* [ ] Application form
* [ ] Required-field validation
* [ ] Attachment upload
* [ ] Submission confirmation
* [ ] `/careers/track`
* [ ] Application tracking behavior
* [ ] Email notification workflow

## Attendance Correction

**Separate verification track:** W1 + W2 + W3.

* [ ] Retrieve the approved scope for each workstream.
* [ ] Verify correction creation.
* [ ] Verify approval and rejection.
* [ ] Verify overnight correction behavior.
* [ ] Verify closed payroll period restrictions.
* [ ] Verify attendance recalculation.
* [ ] Verify final results across W1, W2, and W3.

---

# 6. Previously Recorded Results — Reconciliation Required

These are historical results, not automatic final closure:

* Dark Mode Phase 6C-C: CLOSED — PASS (2026-10-26).
* Light Mode D-2: PASS for the recorded LTR overflow and skip-link checks.
* Light Mode Department Distribution: historical legend clipping observation.
* Light Mode RTL and some responsive checks: previously incomplete.
* Dark Mode C2: historical results included unverified populated state and blocked error/retry verification.
* D-5 Employee-linked account: requires testing with an account actually linked to an employee.
* Payroll Expanded Rows: historical evaluation was not fully closed.

Before executing these again, reconcile them against the latest available audit reports.

---

# 7. Final Execution Report

| Test Group            | Total | PASS | FAIL | BLOCKED | NOT TESTED |
| --------------------- | ----: | ---: | ---: | ------: | ---------: |
| Dark Mode             |     — |    — |    — |       — |          — |
| Light Mode            |     — |    — |    — |       — |          — |
| Cross-Theme           |     — |    — |    — |       — |          — |
| Public Careers        |     — |    — |    — |       — |          — |
| Attendance Correction |     — |    — |    — |       — |          — |

## Closure Criteria

A test group is CLOSED only when:

1. All tests within its approved scope have a final status.
2. Every PASS has supporting browser evidence.
3. Every FAIL has a documented defect.
4. Every BLOCKED item has a documented reason.
5. No NOT TESTED item is silently treated as PASS.
6. Historical results have been reconciled with the latest reports.
