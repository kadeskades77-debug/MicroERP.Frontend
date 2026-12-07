import type {
  AttendanceDashboardDto,
  AttendanceTrendDto,
  DepartmentAttendanceDashboardDto,
  TopPerformanceEmployeeDto,
} from "../../attendance/types/attendance.types";
import type { AuditLogDto } from "../../audit/types/audit.types";
import type { EmployeeReportsSummaryDto } from "../../employee/types/employee.types";
import type { EmployeeDocumentDashboardDto } from "../../employee-documents/types/employeeDocument.types";
import type {
  EmployeeEvaluationRankingDto,
  EmployeeEvaluationStatisticsDto,
} from "../../employee-evaluation/types/employeeEvaluation.types";
import type { EvaluationPeriodDto } from "../../evaluation-period/types/evaluationPeriod.types";
import type {
  LeaveBalanceSummaryDto,
  LeaveSummaryDto,
} from "../../leave/types/leave.types";
import type {
  PayrollPeriodDto,
  PayrollStatisticsDto,
  PayrollTrendDto,
} from "../../payroll/types/payroll.types";
import type {
  RecruitmentDashboardDto,
} from "../../recruitment/types/report.types";
import type { WorkforceHistoryItem } from "../../workforce-history/types/workforceHistory.types";

export interface DashboardQueryState<T> {
  data: T;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  isEmpty: boolean;
  refetch?: () => void;
}

export interface DashboardPermissions {
  employees: boolean;
  attendance: boolean;
  evaluation: boolean;
  leave: boolean;
  payroll: boolean;
  audit: boolean;
  documents: boolean;
  recruitment: boolean;
  tickets: boolean;
}

export interface DashboardDepartmentHeadcount {
  departmentName: string;
  departmentNameAr?: string;
  count: number;
}

export interface DashboardWorkforceSummary {
  total: number;
  active: number;
  inactive: number;
  byDepartment: DashboardDepartmentHeadcount[];
}

export interface DashboardWorkforceSection
  extends DashboardQueryState<EmployeeReportsSummaryDto | null> {
  summary: DashboardWorkforceSummary;
}

export type DashboardWorkforceHistorySection = DashboardQueryState<WorkforceHistoryItem[]>;

export interface DashboardAttendanceSection {
  today: DashboardQueryState<AttendanceDashboardDto | null>;
  trend: DashboardQueryState<AttendanceTrendDto[]>;
  departments: DashboardQueryState<DepartmentAttendanceDashboardDto[]>;
  topPerformance: DashboardQueryState<TopPerformanceEmployeeDto[]>;
  lowPerformance: DashboardQueryState<TopPerformanceEmployeeDto[]>;
}

export interface DashboardEvaluationSection {
  period: DashboardQueryState<EvaluationPeriodDto | null>;
  statistics: DashboardQueryState<EmployeeEvaluationStatisticsDto | null>;
  topRanking: DashboardQueryState<EmployeeEvaluationRankingDto[]>;
  lowRanking: DashboardQueryState<EmployeeEvaluationRankingDto[]>;
}

export interface DashboardLeaveSection {
  summary: DashboardQueryState<LeaveSummaryDto | null>;
  balanceSummary: DashboardQueryState<LeaveBalanceSummaryDto | null>;
}

export interface DashboardPayrollSection {
  periods: DashboardQueryState<PayrollPeriodDto[]>;
  selectedPeriod: PayrollPeriodDto | null;
  statistics: DashboardQueryState<PayrollStatisticsDto | null>;
  trend: DashboardQueryState<PayrollTrendDto[]>;
}

export interface DashboardRecruitmentSection {
  dashboard: DashboardQueryState<RecruitmentDashboardDto | null>;
}

export type DashboardNotificationsSection = DashboardQueryState<number | null>;

export type DashboardTicketsSection = DashboardQueryState<number | null>;

export type DashboardDocumentsSection = DashboardQueryState<EmployeeDocumentDashboardDto | null>;

export type DashboardActivitySection = DashboardQueryState<AuditLogDto[]>;

export interface DashboardData {
  permissions: DashboardPermissions;
  workforce: DashboardWorkforceSection;
  workforceHistory: DashboardWorkforceHistorySection;
  attendance: DashboardAttendanceSection;
  evaluation: DashboardEvaluationSection;
  leave: DashboardLeaveSection;
  payroll: DashboardPayrollSection;
  recruitment: DashboardRecruitmentSection;
  tickets: DashboardTicketsSection;
  documents: DashboardDocumentsSection;
  activity: DashboardActivitySection;
}
