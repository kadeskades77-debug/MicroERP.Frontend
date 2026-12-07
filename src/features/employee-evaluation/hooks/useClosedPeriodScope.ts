import { useEffect, useMemo } from "react";

import { useEvaluationPeriods } from "../../evaluation-period/hooks/useEvaluationPeriods";
import {
  EvaluationPeriodStatus,
  type EvaluationPeriodDto,
} from "../../evaluation-period/types/evaluationPeriod.types";
import {
  EvaluationReportPeriod,
} from "../types/employeeEvaluation.types";
import type {
  ReportPeriodFilterValues,
} from "../types/employeeEvaluationReports.types";
import {
  useDraftAppliedFilters,
  type DraftAppliedFilters,
} from "./useDraftAppliedFilters";

// =========================================================
// Period Date Parsing
// =========================================================

interface PeriodDate {
  year: number;
  month: number;
}

function parsePeriodDate(value: string | undefined): PeriodDate | null {
  if (!value) return null;
  const [datePart] = value.split("T");
  const [year, month] = datePart.split("-").map(Number);
  if (!Number.isFinite(year) || !Number.isFinite(month)) return null;
  if (month < 1 || month > 12) return null;
  return { year, month };
}

function periodMonthsInYear(
  period: EvaluationPeriodDto,
  year: number,
): number[] {
  const start = parsePeriodDate(period.startDate) ?? parsePeriodDate(period.endDate);
  const end = parsePeriodDate(period.endDate) ?? start;
  if (!start || !end) return [];
  if (start.year > year || end.year < year) return [];
  const startMonth = start.year === year ? start.month : 1;
  const endMonth = end.year === year ? end.month : 12;
  const months: number[] = [];
  for (let m = startMonth; m <= endMonth; m += 1) months.push(m);
  return months;
}

function monthsOverlap(a: number[], b: number[]): boolean {
  return a.some((month) => b.includes(month));
}

export interface ClosedPeriodScope {
  loading: boolean;
  error: boolean;
  periods: EvaluationPeriodDto[];
  closedPeriods: EvaluationPeriodDto[];
  years: number[];
  hasAnyClosedPeriod: boolean;
  defaults: ReportPeriodFilterValues | null;
  months: (year: number) => number[];
  quarterClosed: (year: number, quarter: number) => boolean;
  halfYearClosed: (year: number, halfYear: number) => boolean;
  yearClosed: (year: number) => boolean;
  isValidSelection: (values: ReportPeriodFilterValues) => boolean;
  subdivisionFor: (
    period: EvaluationReportPeriod,
    year: number,
  ) => Partial<ReportPeriodFilterValues>;
}

export function useClosedPeriodScope(): ClosedPeriodScope {
  const query = useEvaluationPeriods();

  const periods = useMemo(() => query.data?.data ?? [], [query.data]);
  const loading = query.isLoading;
  const error = query.isError;

  const closedPeriods = useMemo(
    () =>
      periods.filter(
        (period) => period.status === EvaluationPeriodStatus.Closed,
      ),
    [periods],
  );

  const years = useMemo(() => {
    const set = new Set<number>();
    for (const period of closedPeriods) {
      const start = parsePeriodDate(period.startDate) ?? parsePeriodDate(period.endDate);
      if (start) set.add(start.year);
      const end = parsePeriodDate(period.endDate);
      if (end) set.add(end.year);
    }
    return Array.from(set).sort((a, b) => b - a);
  }, [closedPeriods]);

  const hasAnyClosedPeriod = closedPeriods.length > 0;

  const defaults = useMemo<ReportPeriodFilterValues | null>(() => {
    if (closedPeriods.length === 0) return null;
    let latest: EvaluationPeriodDto | null = null;
    let latestDate: PeriodDate | null = null;
    for (const period of closedPeriods) {
      const date =
        parsePeriodDate(period.endDate) ??
        parsePeriodDate(period.startDate);
      if (!date) continue;
      if (
        !latestDate ||
        date.year > latestDate.year ||
        (date.year === latestDate.year && date.month > latestDate.month)
      ) {
        latest = period;
        latestDate = date;
      }
    }
    if (!latest || !latestDate) return null;
    return {
      year: latestDate.year,
      period: EvaluationReportPeriod.Monthly,
      month: latestDate.month,
      quarter: undefined,
      halfYear: undefined,
    };
  }, [closedPeriods]);

  const months = useMemo(() => {
    return (year: number): number[] => {
      const set = new Set<number>();
      for (const period of closedPeriods) {
        for (const month of periodMonthsInYear(period, year)) {
          set.add(month);
        }
      }
      return Array.from(set).sort((a, b) => a - b);
    };
  }, [closedPeriods]);

  const scopeClosed = (year: number, expected: number[]): boolean => {
    if (expected.length === 0) return false;
    const existing = periods.filter(
      (period) => monthsOverlap(periodMonthsInYear(period, year), expected),
    );
    if (existing.length === 0) return false;
    return existing.every(
      (period) => period.status === EvaluationPeriodStatus.Closed,
    );
  };

  const yearClosed = (year: number): boolean => {
    const allMonths = Array.from({ length: 12 }, (_, i) => i + 1);
    return scopeClosed(year, allMonths);
  };

  const quarterClosed = (year: number, quarter: number): boolean => {
    if (quarter < 1 || quarter > 4) return false;
    const start = (quarter - 1) * 3 + 1;
    return scopeClosed(year, [start, start + 1, start + 2]);
  };

  const halfYearClosed = (year: number, halfYear: number): boolean => {
    if (halfYear !== 1 && halfYear !== 2) return false;
    const start = halfYear === 1 ? 1 : 7;
    return scopeClosed(year, Array.from({ length: 6 }, (_, i) => start + i));
  };

  const subdivisionFor = (
    period: EvaluationReportPeriod,
    year: number,
  ): Partial<ReportPeriodFilterValues> => {
    switch (period) {
      case EvaluationReportPeriod.Monthly: {
        const available = months(year);
        const month = available.length > 0 ? available[available.length - 1] : undefined;
        return { month, quarter: undefined, halfYear: undefined };
      }
      case EvaluationReportPeriod.Quarterly: {
        const quarter = [4, 3, 2, 1].find((q) => quarterClosed(year, q));
        return { month: undefined, quarter, halfYear: undefined };
      }
      case EvaluationReportPeriod.HalfYearly: {
        const halfYear = [2, 1].find((h) => halfYearClosed(year, h));
        return { month: undefined, quarter: undefined, halfYear };
      }
      case EvaluationReportPeriod.Yearly:
        return { month: undefined, quarter: undefined, halfYear: undefined };
      default:
        return { month: undefined, quarter: undefined, halfYear: undefined };
    }
  };

  const isValidSelection = (values: ReportPeriodFilterValues): boolean => {
    if (!years.includes(values.year)) return false;
    switch (values.period) {
      case EvaluationReportPeriod.Monthly:
        return values.month !== undefined && months(values.year).includes(values.month);
      case EvaluationReportPeriod.Quarterly:
        return values.quarter !== undefined && quarterClosed(values.year, values.quarter);
      case EvaluationReportPeriod.HalfYearly:
        return values.halfYear !== undefined && halfYearClosed(values.year, values.halfYear);
      case EvaluationReportPeriod.Yearly:
        return yearClosed(values.year);
      default:
        return false;
    }
  };

  return {
    loading,
    error,
    periods,
    closedPeriods,
    years,
    hasAnyClosedPeriod,
    defaults,
    months,
    quarterClosed,
    halfYearClosed,
    yearClosed,
    isValidSelection,
    subdivisionFor,
  };
}

// =========================================================
// Draft/Applied Period Filters With Closed-Period Defaults
// =========================================================

export interface ReportPeriodFilters<T extends ReportPeriodFilterValues>
  extends DraftAppliedFilters<T> {
  scope: ClosedPeriodScope;
}

export function useReportPeriodFilters<T extends ReportPeriodFilterValues>(
  initial?: Partial<T>,
): ReportPeriodFilters<T> {
  const scope = useClosedPeriodScope();

  const filters = useDraftAppliedFilters<T>({
    year: initial?.year ?? new Date().getFullYear(),
    period: initial?.period ?? EvaluationReportPeriod.Monthly,
    month: initial?.month,
    quarter: initial?.quarter,
    halfYear: initial?.halfYear,
    ...initial,
  } as unknown as T);

  const draft = filters.draft;
  const isDirty = filters.isDirty;

  useEffect(() => {
    if (scope.loading) return;
    if (!scope.defaults) return;
    if (isDirty) return;
    if (scope.isValidSelection(draft)) return;
    filters.replace({
      ...draft,
      ...scope.defaults,
      ...scope.subdivisionFor(scope.defaults.period, scope.defaults.year),
    } as unknown as T);
  }, [scope, draft, isDirty, filters]);

  return { ...filters, scope };
}
