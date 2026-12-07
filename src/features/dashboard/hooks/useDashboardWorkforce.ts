import { useEmployeeReportsSummary } from "../../employee/hooks/useEmployeeReportsSummary";
import type { EmployeeReportsSummaryDto } from "../../employee/types/employee.types";
import type {
  DashboardWorkforceSection,
  DashboardWorkforceSummary,
} from "../types/dashboard.types";
import { toDashboardQueryState } from "../utils/toDashboardQueryState";

function buildWorkforceSummary(
  reportsSummary: EmployeeReportsSummaryDto | null,
): DashboardWorkforceSummary {
  if (!reportsSummary) {
    return { total: 0, active: 0, inactive: 0, byDepartment: [] };
  }

  return {
    total: reportsSummary.totalEmployees,
    active: reportsSummary.activeEmployees,
    inactive: reportsSummary.inactiveEmployees,
    byDepartment: reportsSummary.byDepartment
      .map((department) => ({
        departmentName: department.departmentName,
        departmentNameAr: department.departmentNameAr,
        count: department.employeeCount,
      }))
      .sort((a, b) => b.count - a.count),
  };
}

export function useDashboardWorkforce(
  enabled: boolean,
): DashboardWorkforceSection {
  const query = useEmployeeReportsSummary({ enabled });
  const reportsSummary = query.data?.data ?? null;

  return {
    ...toDashboardQueryState(
      query,
      reportsSummary,
      !query.isLoading && !query.isError && reportsSummary === null,
    ),
    summary: buildWorkforceSummary(reportsSummary),
  };
}
