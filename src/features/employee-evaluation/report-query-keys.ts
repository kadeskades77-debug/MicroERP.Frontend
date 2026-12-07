import type {
  EmployeeEvaluationDepartmentReportFilterDto,
  EmployeeEvaluationHistoryReportFilterDto,
  EmployeeEvaluationMonthlyReportFilterDto,
  EmployeeEvaluationReportFilterDto,
} from "./types/employeeEvaluationReports.types";
import type { OverviewCoverageFilterDto } from "./types/overviewCoverage.types";
import type { OverviewDistributionFilterDto } from "./types/overviewDistribution.types";
import type { OverviewSummaryFilterDto } from "./types/overviewSummary.types";
import type { OverviewTopLowQueryFilter } from "./types/overviewTopLow.types";

export const employeeEvaluationReportKeys = {
  all: ["employeeEvaluationReports"] as const,
  allEmployees: (filter: EmployeeEvaluationReportFilterDto) =>
    [...employeeEvaluationReportKeys.all, "allEmployees", filter] as const,
  history: (filter: EmployeeEvaluationHistoryReportFilterDto) =>
    [...employeeEvaluationReportKeys.all, "history", filter] as const,
  monthly: (filter: EmployeeEvaluationMonthlyReportFilterDto) =>
    [...employeeEvaluationReportKeys.all, "monthly", filter] as const,
  department: (filter: EmployeeEvaluationDepartmentReportFilterDto) =>
    [...employeeEvaluationReportKeys.all, "department", filter] as const,
  overviewCoverage: (filter: OverviewCoverageFilterDto) =>
    [...employeeEvaluationReportKeys.all, "overviewCoverage", filter] as const,
  overviewSummary: (filter: OverviewSummaryFilterDto) =>
    [...employeeEvaluationReportKeys.all, "overviewSummary", filter] as const,
  overviewDistribution: (filter: OverviewDistributionFilterDto) =>
    [...employeeEvaluationReportKeys.all, "overviewDistribution", filter] as const,
  overviewTopLow: (filter: OverviewTopLowQueryFilter) =>
    [...employeeEvaluationReportKeys.all, "overviewTopLow", filter] as const,
} as const;
