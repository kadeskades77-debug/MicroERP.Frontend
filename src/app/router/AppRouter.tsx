import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import { AppLayout } from "../layouts/AppLayout";
import { LoginPage } from "../../features/auth/pages/LoginPage";
import { DashboardPage } from "../../features/dashboard/pages/DashboardPage";
import { EmployeeListPage } from "../../features/employee/pages/EmployeeListPage";
import { DeletedEmployeeListPage } from "../../features/employee/pages/DeletedEmployeeListPage";
import { EmployeeDetailPage } from "../../features/employee/pages/EmployeeDetailPage";
import { CreateEmployeePage } from "../../features/employee/pages/CreateEmployeePage";
import { UpdateEmployeePage } from "../../features/employee/pages/UpdateEmployeePage";

import { AttendanceListPage } from "../../features/attendance/pages/AttendanceListPage";
import { AttendanceDetailPage } from "../../features/attendance/pages/AttendanceDetailPage";
import { AttendanceCorrectionsPage } from "../../features/attendance/pages/AttendanceCorrectionsPage";
import { AttendancePerformancePage } from "../../features/attendance/pages/AttendancePerformancePage";
import { AttendanceEmployeePerformancePage } from "../../features/attendance/pages/AttendanceEmployeePerformancePage";
import { AttendanceDepartmentPerformancePage } from "../../features/attendance/pages/AttendanceDepartmentPerformancePage";
import { AttendanceDeviceListPage } from "../../features/attendance/pages/AttendanceDeviceListPage";
import { CreateAttendanceDevicePage } from "../../features/attendance/pages/CreateAttendanceDevicePage";
import { UpdateAttendanceDevicePage } from "../../features/attendance/pages/UpdateAttendanceDevicePage";
import { AttendanceDeviceEmployeesPage } from "../../features/attendance/pages/AttendanceDeviceEmployeesPage";
import { ReceiveAttendanceLogsPage } from "../../features/attendance/pages/ReceiveAttendanceLogsPage";
import { AttendancePoliciesPage } from "../../features/attendance/pages/AttendancePoliciesPage";
import { CreateAttendancePolicyPage } from "../../features/attendance/pages/CreateAttendancePolicyPage";
import { UpdateAttendancePolicyPage } from "../../features/attendance/pages/UpdateAttendancePolicyPage";
import { AttendancePerformanceReportsPage } from "../../features/attendance/pages/AttendancePerformanceReportsPage";
import { AttendanceEmployeePerformanceHistoryPage } from "../../features/attendance/pages/AttendanceEmployeePerformanceHistoryPage";
import { AttendancePerformancePeriodDetailPage } from "../../features/attendance/pages/AttendancePerformancePeriodDetailPage";
import { ReportsIndexPage } from "../../features/attendance/pages/ReportsIndexPage";
import { AttendanceReportsPage } from "../../features/attendance/pages/AttendanceReportsPage";
import { TopLateAbsentEmployeesPage } from "../../features/attendance/pages/TopLateAbsentEmployeesPage";
import { OvertimeReportsPage } from "../../features/attendance/pages/OvertimeReportsPage";
import { WorkScheduleListPage } from "../../features/work-schedule/pages/WorkScheduleListPage";
import { CreateWorkSchedulePage } from "../../features/work-schedule/pages/CreateWorkSchedulePage";
import { UpdateWorkSchedulePage } from "../../features/work-schedule/pages/UpdateWorkSchedulePage";
import { WorkScheduleDetailPage } from "../../features/work-schedule/pages/WorkScheduleDetailPage";
import { UserListPage } from "../../features/access-management/users/pages/UserListPage";
import { UserDetailPage } from "../../features/access-management/users/pages/UserDetailPage";
import { CreateUserPage } from "../../features/access-management/users/pages/CreateUserPage";
import { UpdateUserPage } from "../../features/access-management/users/pages/UpdateUserPage";
import { RoleListPage } from "../../features/access-management/roles/pages/RoleListPage";
import { RoleDetailPage } from "../../features/access-management/roles/pages/RoleDetailPage";
import { CreateRolePage } from "../../features/access-management/roles/pages/CreateRolePage";
import { UpdateRolePage } from "../../features/access-management/roles/pages/UpdateRolePage";
import { PermissionGroupListPage } from "../../features/access-management/permission-groups/pages/PermissionGroupListPage";
import { PermissionGroupDetailPage } from "../../features/access-management/permission-groups/pages/PermissionGroupDetailPage";
import { CreatePermissionGroupPage } from "../../features/access-management/permission-groups/pages/CreatePermissionGroupPage";
import { UpdatePermissionGroupPage } from "../../features/access-management/permission-groups/pages/UpdatePermissionGroupPage";
import { PermissionListPage } from "../../features/access-management/permissions/pages/PermissionListPage";
import { PermissionDetailPage } from "../../features/access-management/permissions/pages/PermissionDetailPage";
import { UpdatePermissionPage } from "../../features/access-management/permissions/pages/UpdatePermissionPage";
import { AuditLogListPage } from "../../features/audit/pages/AuditLogListPage";
import { DepartmentListPage } from "../../features/department/pages/DepartmentListPage";
import { DepartmentDetailPage } from "../../features/department/pages/DepartmentDetailPage";
import { CreateDepartmentPage } from "../../features/department/pages/CreateDepartmentPage";
import { UpdateDepartmentPage } from "../../features/department/pages/UpdateDepartmentPage";
import { DeletedDepartmentListPage } from "../../features/department/pages/DeletedDepartmentListPage";
import { LeaveListPage } from "../../features/leave/pages/LeaveListPage";
import { CreateLeavePage } from "../../features/leave/pages/CreateLeavePage";
import { LeaveDetailPage } from "../../features/leave/pages/LeaveDetailPage";
import { UpdateLeavePage } from "../../features/leave/pages/UpdateLeavePage";
import { MyLeaveBalancePage } from "../../features/leave/pages/MyLeaveBalancePage";
import { LeaveBalanceListPage } from "../../features/leave/pages/LeaveBalanceListPage";
import { CreateLeaveBalancePage } from "../../features/leave/pages/CreateLeaveBalancePage";
import { UpdateLeaveBalancePage } from "../../features/leave/pages/UpdateLeaveBalancePage";
import { LeaveReportsPage } from "../../features/leave/pages/LeaveReportsPage";
import { LeaveBalanceReportsPage } from "../../features/leave/pages/LeaveBalanceReportsPage";
import { SpecialLeaveReportsPage } from "../../features/leave/pages/SpecialLeaveReportsPage";
import { SpecialLeaveListPage } from "../../features/leave/pages/SpecialLeaveListPage";
import { SpecialLeaveDetailPage } from "../../features/leave/pages/SpecialLeaveDetailPage";
import { CreateSpecialLeavePage } from "../../features/leave/pages/CreateSpecialLeavePage";
import { LeavePoliciesPage } from "../../features/leave/pages/LeavePoliciesPage";
import { CreateLeavePolicyPage } from "../../features/leave/pages/CreateLeavePolicyPage";
import { UpdateLeavePolicyPage } from "../../features/leave/pages/UpdateLeavePolicyPage";
import { HolidayListPage } from "../../features/holiday/pages/HolidayListPage";
import { HolidayDetailPage } from "../../features/holiday/pages/HolidayDetailPage";
import { CreateHolidayPage } from "../../features/holiday/pages/CreateHolidayPage";
import { UpdateHolidayPage } from "../../features/holiday/pages/UpdateHolidayPage";
import { HolidayCalendarPage } from "../../features/holiday/pages/HolidayCalendarPage";
import { PositionListPage } from "../../features/position/pages/PositionListPage";
import { DeletedPositionListPage } from "../../features/position/pages/DeletedPositionListPage";
import { PositionDetailPage } from "../../features/position/pages/PositionDetailPage";
import { CreatePositionPage } from "../../features/position/pages/CreatePositionPage";
import { UpdatePositionPage } from "../../features/position/pages/UpdatePositionPage";
import { EvaluationPeriodListPage } from "../../features/evaluation-period/pages/EvaluationPeriodListPage";
import { CreateEvaluationPeriodPage } from "../../features/evaluation-period/pages/CreateEvaluationPeriodPage";
import { UpdateEvaluationPeriodPage } from "../../features/evaluation-period/pages/UpdateEvaluationPeriodPage";
import { EvaluationTemplateListPage } from "../../features/evaluation-template/pages/EvaluationTemplateListPage";
import { CreateEvaluationTemplatePage } from "../../features/evaluation-template/pages/CreateEvaluationTemplatePage";
import { UpdateEvaluationTemplatePage } from "../../features/evaluation-template/pages/UpdateEvaluationTemplatePage";
import { EvaluationTemplateDetailPage } from "../../features/evaluation-template/pages/EvaluationTemplateDetailPage";
import { BulkCreateEmployeeEvaluationPage } from "../../features/employee-evaluation/pages/BulkCreateEmployeeEvaluationPage";
import { EmployeeEvaluationListPage } from "../../features/employee-evaluation/pages/EmployeeEvaluationListPage";
import { EmployeeEvaluationDetailPage } from "../../features/employee-evaluation/pages/EmployeeEvaluationDetailPage";
import { CreateEmployeeEvaluationPage } from "../../features/employee-evaluation/pages/CreateEmployeeEvaluationPage";
import { UpdateEmployeeEvaluationPage } from "../../features/employee-evaluation/pages/UpdateEmployeeEvaluationPage";
import { SelfEvaluationPage } from "../../features/employee-evaluation/pages/SelfEvaluationPage";
import { EmployeeEvaluationReportsPage } from "../../features/employee-evaluation/pages/EmployeeEvaluationReportsPage";
import { PayrollPeriodsPage } from "../../features/payroll/pages/PayrollPeriodsPage";
import { PayrollListPage } from "../../features/payroll/pages/PayrollListPage";
import { PayrollDetailsPage } from "../../features/payroll/pages/PayrollDetailsPage";
import { PayrollComparisonPage } from "../../features/payroll/pages/PayrollComparisonPage";
import { PayrollProcessingHistoryPage } from "../../features/payroll/pages/PayrollProcessingHistoryPage";
import { PayrollReconciliationPage } from "../../features/payroll/pages/PayrollReconciliationPage";
import {
  ApplicationDetailPage,
  ApplicationListPage,
  CandidateDetailPage,
  CandidateListPage,
  CreateApplicationPage,
  CreateCandidatePage,
  CreateVacancyPage,
  DeletedCandidateListPage,
  DeletedVacancyListPage,
  InterviewDetailPage,
  InterviewListPage,
  OfferDetailPage,
  OfferListPage,
  RecruitmentReportsPage,
  UpdateCandidatePage,
  UpdateVacancyPage,
  VacancyDetailPage,
  VacancyListPage,
} from "../../features/recruitment/pages";
import { ProtectedRoute } from "./ProtectedRoute";

declare module "react-router" {
  interface PathRouteProps {
    permission?: string;
  }
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={<LoginPage />}
        />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route
              path="/dashboard"
              element={<DashboardPage />}
            />
            <Route
              path="/employees"
              element={<EmployeeListPage />}
            />
            <Route
              path="/employees/deleted"
              element={<DeletedEmployeeListPage />}
            />
            <Route
              path="/employees/new"
              element={<CreateEmployeePage />}
            />
            <Route
              path="/employees/:id"
              element={<EmployeeDetailPage />}
            />
            <Route
              path="/employees/:id/edit"
              element={<UpdateEmployeePage />}
            />
            <Route
              path="/admin/users"
              element={<UserListPage />}
            />
            <Route
              path="/admin/users/new"
              element={<CreateUserPage />}
            />
            <Route
              path="/admin/users/:userId"
              element={<UserDetailPage />}
            />
            <Route
              path="/admin/users/:userId/edit"
              element={<UpdateUserPage />}
            />
            <Route
              path="/admin/roles"
              element={<RoleListPage />}
            />
            <Route
              path="/admin/roles/new"
              element={<CreateRolePage />}
            />
            <Route
              path="/admin/roles/:roleId"
              element={<RoleDetailPage />}
            />
            <Route
              path="/admin/roles/:roleId/edit"
              element={<UpdateRolePage />}
            />
            <Route
              path="/admin/permission-groups"
              element={<PermissionGroupListPage />}
            />
            <Route
              path="/admin/permission-groups/new"
              element={<CreatePermissionGroupPage />}
            />
            <Route
              path="/admin/permission-groups/:groupId"
              element={<PermissionGroupDetailPage />}
            />
            <Route
              path="/admin/permission-groups/:groupId/edit"
              element={<UpdatePermissionGroupPage />}
            />
            <Route
              path="/admin/permissions"
              element={<PermissionListPage />}
            />
            <Route
              path="/admin/permissions/:permissionId"
              element={<PermissionDetailPage />}
            />
            <Route
              path="/admin/permissions/:permissionId/edit"
              element={<UpdatePermissionPage />}
            />
            <Route
              path="/admin/audit-logs"
              element={<AuditLogListPage />}
            />
            <Route
              path="/admin/departments"
              element={<DepartmentListPage />}
            />
            <Route
              path="/admin/departments/new"
              element={<CreateDepartmentPage />}
            />
            <Route
              path="/admin/departments/deleted"
              element={<DeletedDepartmentListPage />}
            />
            <Route
              path="/admin/departments/:id"
              element={<DepartmentDetailPage />}
            />
            <Route
              path="/admin/departments/:id/edit"
              element={<UpdateDepartmentPage />}
            />
            <Route
              path="/positions"
              element={<PositionListPage />}
            />
            <Route
              path="/positions/deleted"
              element={<DeletedPositionListPage />}
            />
            <Route
              path="/positions/new"
              element={<CreatePositionPage />}
            />
            <Route
              path="/positions/:id"
              element={<PositionDetailPage />}
            />
            <Route
              path="/positions/:id/edit"
              element={<UpdatePositionPage />}
            />
            <Route
              path="/leave-requests"
              element={<LeaveListPage />}
            />
            <Route
              path="/leave-requests/new"
              element={<CreateLeavePage />}
            />
            <Route
              path="/leave-requests/:id"
              element={<LeaveDetailPage />}
            />
            <Route
              path="/leave-requests/:id/edit"
              element={<UpdateLeavePage />}
            />
            <Route
              path="/my-leave-balance"
              element={<MyLeaveBalancePage />}
            />
            <Route
              path="/leave-balances"
              element={<LeaveBalanceListPage />}
            />
            <Route
              path="/leave-balances/employee/:employeeId"
              element={<LeaveBalanceListPage />}
            />
            <Route
              path="/leave-balances/employee/:employeeId/new"
              element={<CreateLeaveBalancePage />}
            />
            <Route
              path="/leave-balances/employee/:employeeId/:id/edit"
              element={<UpdateLeaveBalancePage />}
            />
            <Route
              path="/leave-reports"
              element={<LeaveReportsPage />}
            />
            <Route
              path="/leave-balance-reports"
              element={<LeaveBalanceReportsPage />}
            />
            <Route
              path="/special-leave-reports"
              element={<SpecialLeaveReportsPage />}
            />
            <Route
              path="/special-leave"
              element={<SpecialLeaveListPage />}
            />
            <Route
              path="/special-leave/new"
              element={<CreateSpecialLeavePage />}
            />
            <Route
              path="/special-leave/:id"
              element={<SpecialLeaveDetailPage />}
            />
            <Route
              path="/leave-policies"
              element={<LeavePoliciesPage />}
              permission="HR.LeavePolicy.View"
            />
            <Route
              path="/leave-policies/new"
              element={<CreateLeavePolicyPage />}
              permission="HR.LeavePolicy.Create"
            />
            <Route
              path="/leave-policies/:id/edit"
              element={<UpdateLeavePolicyPage />}
              permission="HR.LeavePolicy.Update"
            />
            <Route
              path="/holidays"
              element={<HolidayListPage />}
            />
            <Route
              path="/holidays/calendar"
              element={<HolidayCalendarPage />}
            />
            <Route
              path="/holidays/new"
              element={<CreateHolidayPage />}
            />
            <Route
              path="/holidays/:id"
              element={<HolidayDetailPage />}
            />
            <Route
              path="/holidays/:id/edit"
              element={<UpdateHolidayPage />}
            />
            <Route
              path="/work-schedules"
              element={<WorkScheduleListPage />}
              permission="HR.WorkSchedule.View"
            />
            <Route
              path="/work-schedules/new"
              element={<CreateWorkSchedulePage />}
              permission="HR.WorkSchedule.Create"
            />
            <Route
              path="/work-schedules/:id"
              element={<WorkScheduleDetailPage />}
              permission="HR.WorkSchedule.View"
            />
            <Route
              path="/work-schedules/:id/edit"
              element={<UpdateWorkSchedulePage />}
              permission="HR.WorkSchedule.Update"
            />
            <Route
              path="/attendance"
              element={<AttendanceListPage />}
              permission="HR.Attendance.View"
            />
            <Route
              path="/attendance/:id"
              element={<AttendanceDetailPage />}
              permission="HR.Attendance.View"
            />
            <Route
              path="/attendance/corrections"
              element={<AttendanceCorrectionsPage />}
              permission="HR.AttendanceCorrection.View"
            />
            <Route
              path="/attendance/performance"
              element={<AttendancePerformancePage />}
              permission="HR.Attendance.View"
            />
            <Route
              path="/attendance/performance/employee/:employeeId"
              element={<AttendanceEmployeePerformancePage />}
              permission="HR.Attendance.View"
            />
            <Route
              path="/attendance/performance/employee/:employeeId/history"
              element={<AttendanceEmployeePerformanceHistoryPage />}
              permission="HR.Attendance.View"
            />
            <Route
              path="/attendance/performance/employee/:employeeId/history/:year/:month"
              element={<AttendancePerformancePeriodDetailPage />}
              permission="HR.Attendance.View"
            />
            <Route
              path="/attendance/performance/department/:departmentId"
              element={<AttendanceDepartmentPerformancePage />}
              permission="HR.Attendance.View"
            />
            <Route
              path="/attendance/performance/reports"
              element={<AttendancePerformanceReportsPage />}
              permission="HR.Attendance.View"
            />
            <Route
              path="/attendance/devices"
              element={<AttendanceDeviceListPage />}
              permission="HR.Attendance.Device.View"
            />
            <Route
              path="/attendance/devices/new"
              element={<CreateAttendanceDevicePage />}
              permission="HR.Attendance.Device.Create"
            />
            <Route
              path="/attendance/devices/:id/edit"
              element={<UpdateAttendanceDevicePage />}
              permission="HR.Attendance.Device.Update"
            />
            <Route
              path="/attendance/devices/:id/employees"
              element={<AttendanceDeviceEmployeesPage />}
              permission="HR.Attendance.Device.View"
            />
            <Route
              path="/attendance/devices/receive-logs"
              element={<ReceiveAttendanceLogsPage />}
              permission="HR.Attendance.Device.ReceiveLogs"
            />
            <Route
              path="/attendance/policies"
              element={<AttendancePoliciesPage />}
              permission="HR.Attendance.View"
            />
            <Route
              path="/attendance/policies/new"
              element={<CreateAttendancePolicyPage />}
              permission="HR.Attendance.Create"
            />
            <Route
              path="/attendance/policies/:id/edit"
              element={<UpdateAttendancePolicyPage />}
              permission="HR.Attendance.Update"
            />
            <Route
              path="/attendance/reports"
              element={<ReportsIndexPage />}
              permission="HR.Attendance.View"
            />
            <Route
              path="/attendance/reports/attendance"
              element={<AttendanceReportsPage />}
              permission="HR.Attendance.View"
            />
            <Route
              path="/attendance/reports/top-employees"
              element={<TopLateAbsentEmployeesPage />}
              permission="HR.Attendance.View"
            />
            <Route
              path="/attendance/reports/overtime"
              element={<OvertimeReportsPage />}
              permission="HR.Overtime.View"
            />
            <Route
              path="/evaluation-periods"
              element={<EvaluationPeriodListPage />}
              permission="HR.EmployeeEvaluation.View"
            />
            <Route
              path="/evaluation-periods/new"
              element={<CreateEvaluationPeriodPage />}
              permission="HR.EmployeeEvaluation.Create"
            />
            <Route
              path="/evaluation-periods/:id/edit"
              element={<UpdateEvaluationPeriodPage />}
              permission="HR.EmployeeEvaluation.Update"
            />
            <Route
              path="/evaluation-templates"
              element={<EvaluationTemplateListPage />}
              permission="HR.EmployeeEvaluation.View"
            />
            <Route
              path="/evaluation-templates/new"
              element={<CreateEvaluationTemplatePage />}
              permission="HR.EmployeeEvaluation.Create"
            />
            <Route
              path="/evaluation-templates/:id"
              element={<EvaluationTemplateDetailPage />}
              permission="HR.EmployeeEvaluation.View"
            />
            <Route
              path="/evaluation-templates/:id/edit"
              element={<UpdateEvaluationTemplatePage />}
              permission="HR.EmployeeEvaluation.Update"
            />
            <Route
              path="/employee-evaluations"
              element={<EmployeeEvaluationListPage />}
              permission="HR.EmployeeEvaluation.View"
            />
            <Route
              path="/employee-evaluations/new"
              element={<CreateEmployeeEvaluationPage />}
              permission="HR.EmployeeEvaluation.Create"
            />
            <Route
              path="/employee-evaluations/:id"
              element={<EmployeeEvaluationDetailPage />}
              permission="HR.EmployeeEvaluation.View"
            />
            <Route
              path="/employee-evaluations/:id/edit"
              element={<UpdateEmployeeEvaluationPage />}
              permission="HR.EmployeeEvaluation.Update"
            />
            <Route
              path="/bulk-evaluations"
              element={<BulkCreateEmployeeEvaluationPage />}
              permission="HR.EmployeeEvaluation.Create"
            />
            <Route
              path="/my-evaluation"
              element={<SelfEvaluationPage />}
              permission="HR.EmployeeEvaluation.SelfEvaluate"
            />
            <Route
              path="/employee-evaluations/reports"
              element={<EmployeeEvaluationReportsPage />}
              permission="HR.EmployeeEvaluation.View"
            />
            <Route
              path="/payroll/periods"
              element={<PayrollPeriodsPage />}
              permission="HR.Payroll.View"
            />
            <Route
              path="/payroll/periods/:periodId"
              element={<PayrollListPage />}
              permission="HR.Payroll.View"
            />
            <Route
              path="/payroll/periods/:periodId/:payrollId"
              element={<PayrollDetailsPage />}
              permission="HR.Payroll.View"
            />
            <Route
              path="/payroll/processing-history"
              element={<PayrollProcessingHistoryPage />}
              permission="Audit.View"
            />
            <Route
              path="/payroll/comparison"
              element={<PayrollComparisonPage />}
              permission="HR.Payroll.View"
            />
            <Route
              path="/payroll/reconciliation"
              element={<PayrollReconciliationPage />}
              permission="HR.Payroll.View"
            />
            <Route
              path="/recruitment"
              element={
                <Navigate to="/recruitment/vacancies" replace />
              }
            />
            <Route
              path="/recruitment/vacancies"
              element={<VacancyListPage />}
              permission="Recruitment.JobVacancy.View"
            />
            <Route
              path="/recruitment/vacancies/new"
              element={<CreateVacancyPage />}
              permission="Recruitment.JobVacancy.Create"
            />
            <Route
              path="/recruitment/vacancies/deleted"
              element={<DeletedVacancyListPage />}
              permission="Recruitment.JobVacancy.Delete"
            />
            <Route
              path="/recruitment/vacancies/:id"
              element={<VacancyDetailPage />}
              permission="Recruitment.JobVacancy.View"
            />
            <Route
              path="/recruitment/vacancies/:id/edit"
              element={<UpdateVacancyPage />}
              permission="Recruitment.JobVacancy.Update"
            />
            <Route
              path="/recruitment/candidates"
              element={<CandidateListPage />}
              permission="Recruitment.Candidate.View"
            />
            <Route
              path="/recruitment/candidates/new"
              element={<CreateCandidatePage />}
              permission="Recruitment.Candidate.Create"
            />
            <Route
              path="/recruitment/candidates/deleted"
              element={<DeletedCandidateListPage />}
              permission="Recruitment.Candidate.Delete"
            />
            <Route
              path="/recruitment/candidates/:id"
              element={<CandidateDetailPage />}
              permission="Recruitment.Candidate.View"
            />
            <Route
              path="/recruitment/candidates/:id/edit"
              element={<UpdateCandidatePage />}
              permission="Recruitment.Candidate.Update"
            />
            <Route
              path="/recruitment/applications"
              element={<ApplicationListPage />}
              permission="Recruitment.JobApplication.View"
            />
            <Route
              path="/recruitment/applications/new"
              element={<CreateApplicationPage />}
              permission="Recruitment.JobApplication.Apply"
            />
            <Route
              path="/recruitment/applications/:id"
              element={<ApplicationDetailPage />}
              permission="Recruitment.JobApplication.View"
            />
            <Route
              path="/recruitment/interviews"
              element={<InterviewListPage />}
              permission="Recruitment.Interview.View"
            />
            <Route
              path="/recruitment/interviews/:id"
              element={<InterviewDetailPage />}
              permission="Recruitment.Interview.View"
            />
            <Route
              path="/recruitment/offers"
              element={<OfferListPage />}
              permission="Recruitment.JobOffer.View"
            />
            <Route
              path="/recruitment/offers/:id"
              element={<OfferDetailPage />}
              permission="Recruitment.JobOffer.View"
            />
            <Route
              path="/recruitment/reports"
              element={<RecruitmentReportsPage />}
              permission="Recruitment.RecruitmentReport.View"
            />
          </Route>
        </Route>

        <Route
          path="/"
          element={<Navigate to="/dashboard" replace />}
        />

        <Route
          path="*"
          element={<Navigate to="/dashboard" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}
