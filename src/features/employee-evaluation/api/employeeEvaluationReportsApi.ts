import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult, PagedResult } from "../../../services/api/types";
import {
  normalizeEvaluationStatus,
  normalizeFinalRate,
} from "./employeeEvaluationApi";
import type {
  EmployeeEvaluationStatus,
  FinalRate,
} from "../types/employeeEvaluation.types";
import type {
  AllEmployeeReportRowDto,
  DepartmentReportRowDto,
  EmployeeEvaluationDepartmentReportFilterDto,
  EmployeeEvaluationHistoryReportFilterDto,
  EmployeeEvaluationMonthlyReportFilterDto,
  EmployeeEvaluationReportFilterDto,
  EmployeeMonthlyReportDto,
  HistoryReportRowDto,
} from "../types/employeeEvaluationReports.types";
import type {
  OverviewCoverageDto,
  OverviewCoverageFilterDto,
} from "../types/overviewCoverage.types";
import type {
  OverviewDistributionBucketDto,
  OverviewDistributionFilterDto,
} from "../types/overviewDistribution.types";
import type {
  OverviewSummaryDto,
  OverviewSummaryFilterDto,
} from "../types/overviewSummary.types";

// =========================================================
// Wire DTOs (backend may serialize enums as strings)
// =========================================================

type AllEmployeeReportRowWireDto = Omit<
  AllEmployeeReportRowDto,
  "status" | "finalRate"
> & {
  status: EmployeeEvaluationStatus | string;
  finalRate: FinalRate | string;
};

type HistoryReportRowWireDto = Omit<HistoryReportRowDto, "finalRate"> & {
  finalRate: FinalRate | string;
};

type EmployeeMonthlyReportWireDto = Omit<
  EmployeeMonthlyReportDto,
  "status" | "finalRate"
> & {
  status: EmployeeEvaluationStatus | string;
  finalRate: FinalRate | string;
};

type DepartmentReportRowWireDto = Omit<
  DepartmentReportRowDto,
  "status" | "finalRate"
> & {
  status: EmployeeEvaluationStatus | string;
  finalRate: FinalRate | string;
};

function normalizeAllEmployeeRow(
  dto: AllEmployeeReportRowWireDto,
): AllEmployeeReportRowDto {
  return {
    ...dto,
    status: normalizeEvaluationStatus(dto.status),
    finalRate: normalizeFinalRate(dto.finalRate),
  };
}

function normalizeHistoryRow(
  dto: HistoryReportRowWireDto,
): HistoryReportRowDto {
  return {
    ...dto,
    finalRate: normalizeFinalRate(dto.finalRate),
  };
}

function normalizeMonthlyReport(
  dto: EmployeeMonthlyReportWireDto,
): EmployeeMonthlyReportDto {
  return {
    ...dto,
    status: normalizeEvaluationStatus(dto.status),
    finalRate: normalizeFinalRate(dto.finalRate),
  };
}

function normalizeDepartmentRow(
  dto: DepartmentReportRowWireDto,
): DepartmentReportRowDto {
  return {
    ...dto,
    status: normalizeEvaluationStatus(dto.status),
    finalRate: normalizeFinalRate(dto.finalRate),
  };
}

function normalizeRowResult<TWire, TRow>(
  result: ApiResult<PagedResult<TWire>>,
  normalizeRow: (dto: TWire) => TRow,
): ApiResult<PagedResult<TRow>> {
  return result.data
    ? {
        ...result,
        data: {
          ...result.data,
          items: result.data.items.map(normalizeRow),
        },
      }
    : (result as unknown as ApiResult<PagedResult<TRow>>);
}

function normalizeOptionalReport<TWire, TRow>(
  result: ApiResult<TWire>,
  normalizeRow: (dto: TWire) => TRow,
): ApiResult<TRow> {
  return result.data
    ? { ...result, data: normalizeRow(result.data) }
    : (result as unknown as ApiResult<TRow>);
}

function ensureSuccess<T>(result: ApiResult<T>): ApiResult<T> {
  if (!result.success) {
    throw new Error((result.message || "").trim());
  }

  return result;
}

// =========================================================
// Queries - Evaluation Reports
// =========================================================

export async function getEmployeesReportPaged(
  filter: EmployeeEvaluationReportFilterDto,
): Promise<ApiResult<PagedResult<AllEmployeeReportRowDto>>> {
  const { data } = await apiClient.get<
    ApiResult<PagedResult<AllEmployeeReportRowWireDto>>
  >("/employee-evaluations/reports/all", { params: filter });
  return normalizeRowResult(ensureSuccess(data), normalizeAllEmployeeRow);
}

export async function getEmployeeHistoryReportPaged(
  filter: EmployeeEvaluationHistoryReportFilterDto,
): Promise<ApiResult<PagedResult<HistoryReportRowDto>>> {
  const { data } = await apiClient.get<
    ApiResult<PagedResult<HistoryReportRowWireDto>>
  >("/employee-evaluations/reports/history", { params: filter });
  return normalizeRowResult(ensureSuccess(data), normalizeHistoryRow);
}

export async function getEmployeeMonthlyReport(
  filter: EmployeeEvaluationMonthlyReportFilterDto,
): Promise<ApiResult<EmployeeMonthlyReportDto>> {
  const { data } = await apiClient.get<
    ApiResult<EmployeeMonthlyReportWireDto>
  >("/employee-evaluations/reports/monthly", { params: filter });
  return normalizeOptionalReport(ensureSuccess(data), normalizeMonthlyReport);
}

export async function getDepartmentReportPaged(
  filter: EmployeeEvaluationDepartmentReportFilterDto,
): Promise<ApiResult<PagedResult<DepartmentReportRowDto>>> {
  const { data } = await apiClient.get<
    ApiResult<PagedResult<DepartmentReportRowWireDto>>
  >("/employee-evaluations/reports/department", { params: filter });
  return normalizeRowResult(ensureSuccess(data), normalizeDepartmentRow);
}

export async function getOverviewCoverage(
  filter: OverviewCoverageFilterDto,
): Promise<ApiResult<OverviewCoverageDto>> {
  const { data } = await apiClient.get<ApiResult<OverviewCoverageDto>>(
    "/employee-evaluations/reports/overview/coverage",
    { params: filter },
  );
  return ensureSuccess(data);
}

export async function getOverviewSummary(
  filter: OverviewSummaryFilterDto,
): Promise<ApiResult<OverviewSummaryDto>> {
  const { data } = await apiClient.get<ApiResult<OverviewSummaryDto>>(
    "/employee-evaluations/reports/overview/summary",
    { params: filter },
  );
  return ensureSuccess(data);
}

export async function getOverviewDistribution(
  filter: OverviewDistributionFilterDto,
): Promise<ApiResult<OverviewDistributionBucketDto[]>> {
  const { data } = await apiClient.get<
    ApiResult<OverviewDistributionBucketDto[]>
  >("/employee-evaluations/reports/overview/distribution", {
    params: filter,
  });
  return ensureSuccess(data);
}
