import { PayrollPeriodStatus } from "../types/payroll.types";
import type { PayrollPeriodDto } from "../types/payroll.types";
import { normalizePayrollPeriodStatus } from "./payrollEnums";

// =========================================================
// Period filter selection for the Payroll Adjustments list.
//
// A selection is a discriminated union that resolves to exactly one
// wire form, so single-period and year-scope selectors can never be
// mixed in one request:
//   single      → payrollPeriodId
//   year        → year (all statuses)
//   closedYear  → year + periodStatus=Closed
// =========================================================

export type PeriodSelection =
  | { kind: "single"; periodId: number }
  | { kind: "year"; year: number }
  | { kind: "closedYear"; year: number };

export interface ResolvedPeriodFilter {
  payrollPeriodId?: number;
  year?: number;
  periodStatus?: number;
}

export function resolvePeriodFilter(
  selection: PeriodSelection | null,
): ResolvedPeriodFilter | null {
  if (!selection) return null;

  switch (selection.kind) {
    case "single":
      return { payrollPeriodId: selection.periodId };
    case "year":
      return { year: selection.year };
    case "closedYear":
      return { year: selection.year, periodStatus: PayrollPeriodStatus.Closed };
  }
}

function periodKey(period: PayrollPeriodDto): number {
  return period.year * 100 + period.month;
}

/**
 * Default selection derived from the periods response: the latest CLOSED
 * period, falling back to the latest available period of any status when
 * no closed period exists. Returns null when no periods exist at all so
 * callers can gate their list query instead of firing an unfiltered request.
 */
export function pickDefaultPeriodSelection(
  periods: readonly PayrollPeriodDto[],
): PeriodSelection | null {
  let latest: PayrollPeriodDto | null = null;
  let latestClosed: PayrollPeriodDto | null = null;

  for (const period of periods) {
    if (!latest || periodKey(period) > periodKey(latest)) {
      latest = period;
    }

    if (normalizePayrollPeriodStatus(period.status) === PayrollPeriodStatus.Closed) {
      if (!latestClosed || periodKey(period) > periodKey(latestClosed)) {
        latestClosed = period;
      }
    }
  }

  const chosen = latestClosed ?? latest;
  return chosen ? { kind: "single", periodId: chosen.id } : null;
}

/**
 * Distinct years that have at least one period, newest first. Never
 * generates missing years.
 */
export function getAvailableYears(
  periods: readonly PayrollPeriodDto[],
): number[] {
  return [...new Set(periods.map((period) => period.year))].sort(
    (a, b) => b - a,
  );
}

/** Periods of one calendar year, ordered January through December. */
export function getPeriodsOfYear(
  periods: readonly PayrollPeriodDto[],
  year: number,
): PayrollPeriodDto[] {
  return periods
    .filter((period) => period.year === year)
    .sort((a, b) => a.month - b.month);
}

/** The calendar year a selection refers to, or null when unknown. */
export function getSelectionYear(
  selection: PeriodSelection | null,
  periods: readonly PayrollPeriodDto[],
): number | null {
  if (!selection) return null;

  if (selection.kind !== "single") return selection.year;

  const period = periods.find((item) => item.id === selection.periodId);
  return period ? period.year : null;
}
