import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import { permissions } from "../authorization";
import { AppLayout } from "../layouts/AppLayout";
import { LoginPage } from "../../features/auth/pages/LoginPage";
import { DashboardPage } from "../../features/dashboard/pages/DashboardPage";
import { EmployeeListPage } from "../../features/employee/pages/EmployeeListPage";
import { DeletedEmployeeListPage } from "../../features/employee/pages/DeletedEmployeeListPage";
import { EmployeeDetailPage } from "../../features/employee/pages/EmployeeDetailPage";
import { CreateEmployeePage } from "../../features/employee/pages/CreateEmployeePage";
import { UpdateEmployeePage } from "../../features/employee/pages/UpdateEmployeePage";
import { MyProfilePage } from "../../features/profile/pages/MyProfilePage";

import { AttendanceOverviewPage } from "../../features/attendance/pages/AttendanceOverviewPage";
import { AttendanceListPage } from "../../features/attendance/pages/AttendanceListPage";
import { AttendanceDetailPage } from "../../features/attendance/pages/AttendanceDetailPage";
import { AttendanceCorrectionsPage } from "../../features/attendance/pages/AttendanceCorrectionsPage";
import { CreateAttendanceCorrectionPage } from "../../features/attendance/pages/CreateAttendanceCorrectionPage";
import { CreateAttendanceRecordPage } from "../../features/attendance/pages/CreateAttendanceRecordPage";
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
import { OvertimeListPage } from "../../features/attendance/pages/OvertimeListPage";
import { OvertimeDetailPage } from "../../features/attendance/pages/OvertimeDetailPage";
import { CreateOvertimePage } from "../../features/attendance/pages/CreateOvertimePage";
import { UpdateOvertimePage } from "../../features/attendance/pages/UpdateOvertimePage";
import { MyAttendancePage } from "../../features/attendance/pages/MyAttendancePage";
import { MyPerformancePage } from "../../features/attendance/pages/MyPerformancePage";
import { WorkScheduleListPage } from "../../features/work-schedule/pages/WorkScheduleListPage";
import { CreateWorkSchedulePage } from "../../features/work-schedule/pages/CreateWorkSchedulePage";
import { UpdateWorkSchedulePage } from "../../features/work-schedule/pages/UpdateWorkSchedulePage";
import { WorkScheduleDetailPage } from "../../features/work-schedule/pages/WorkScheduleDetailPage";
import { UserListPage } from "../../features/access-management/users/pages/UserListPage";
import { UserDetailPage } from "../../features/access-management/users/pages/UserDetailPage";
import { UserPermissionGroupsPage } from "../../features/access-management/users/pages/UserPermissionGroupsPage";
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
import { MyActivityPage } from "../../features/audit/pages/MyActivityPage";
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
import { LeaveCarryForwardListPage } from "../../features/leave/pages/LeaveCarryForwardListPage";
import { SpecialLeaveReportsPage } from "../../features/leave/pages/SpecialLeaveReportsPage";
import { SpecialLeaveListPage } from "../../features/leave/pages/SpecialLeaveListPage";
import { SpecialLeaveDetailPage } from "../../features/leave/pages/SpecialLeaveDetailPage";
import { CreateSpecialLeavePage } from "../../features/leave/pages/CreateSpecialLeavePage";
import { LeavePoliciesPage } from "../../features/leave/pages/LeavePoliciesPage";
import { CreateLeavePolicyPage } from "../../features/leave/pages/CreateLeavePolicyPage";
import { LeavePolicyDetailPage } from "../../features/leave/pages/LeavePolicyDetailPage";
import { UpdateLeavePolicyPage } from "../../features/leave/pages/UpdateLeavePolicyPage";
import { HolidayListPage } from "../../features/holiday/pages/HolidayListPage";
import { HolidayDetailPage } from "../../features/holiday/pages/HolidayDetailPage";
import { CreateHolidayPage } from "../../features/holiday/pages/CreateHolidayPage";
import { UpdateHolidayPage } from "../../features/holiday/pages/UpdateHolidayPage";
import { HolidayCalendarPage } from "../../features/holiday/pages/HolidayCalendarPage";
import { OvertimePolicyListPage } from "../../features/overtime-policy/pages/OvertimePolicyListPage";
import { CreateOvertimePolicyPage } from "../../features/overtime-policy/pages/CreateOvertimePolicyPage";
import { OvertimePolicyDetailPage } from "../../features/overtime-policy/pages/OvertimePolicyDetailPage";
import { UpdateOvertimePolicyPage } from "../../features/overtime-policy/pages/UpdateOvertimePolicyPage";
import { PayrollPolicyListPage } from "../../features/payroll-policy/pages/PayrollPolicyListPage";
import { CreatePayrollPolicyPage } from "../../features/payroll-policy/pages/CreatePayrollPolicyPage";
import { PayrollPolicyDetailPage } from "../../features/payroll-policy/pages/PayrollPolicyDetailPage";
import { UpdatePayrollPolicyPage } from "../../features/payroll-policy/pages/UpdatePayrollPolicyPage";
import { PositionListPage } from "../../features/position/pages/PositionListPage";
import { DeletedPositionListPage } from "../../features/position/pages/DeletedPositionListPage";
import { PositionDetailPage } from "../../features/position/pages/PositionDetailPage";
import { CreatePositionPage } from "../../features/position/pages/CreatePositionPage";
import { UpdatePositionPage } from "../../features/position/pages/UpdatePositionPage";
import { EvaluationPeriodListPage } from "../../features/evaluation-period/pages/EvaluationPeriodListPage";
import { EvaluationPeriodDetailPage } from "../../features/evaluation-period/pages/EvaluationPeriodDetailPage";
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
import { EmployeeEvaluationOverviewPage } from "../../features/employee-evaluation/pages/EmployeeEvaluationOverviewPage";
import { PayrollOverviewPage } from "../../features/payroll/pages/PayrollOverviewPage";
import { PayrollPeriodsPage } from "../../features/payroll/pages/PayrollPeriodsPage";
import { PayrollListPage } from "../../features/payroll/pages/PayrollListPage";
import { PayrollDetailsPage } from "../../features/payroll/pages/PayrollDetailsPage";
import { PayrollComparisonPage } from "../../features/payroll/pages/PayrollComparisonPage";
import { PayrollProcessingHistoryPage } from "../../features/payroll/pages/PayrollProcessingHistoryPage";
import { PayrollReconciliationPage } from "../../features/payroll/pages/PayrollReconciliationPage";
import { AdjustmentsReportPage } from "../../features/payroll/pages/reports/AdjustmentsReportPage";
import { AttendanceDeductionsReportPage } from "../../features/payroll/pages/reports/AttendanceDeductionsReportPage";
import { BankTransferReportPage } from "../../features/payroll/pages/reports/BankTransferReportPage";
import { EmployeePayrollHistoryReportPage } from "../../features/payroll/pages/reports/EmployeePayrollHistoryReportPage";
import { PayrollDetailsReportPage } from "../../features/payroll/pages/reports/PayrollDetailsReportPage";
import { PayrollStatisticsReportPage } from "../../features/payroll/pages/reports/PayrollStatisticsReportPage";
import { PayrollSummaryReportPage } from "../../features/payroll/pages/reports/PayrollSummaryReportPage";
import { PayrollTrendReportPage } from "../../features/payroll/pages/reports/PayrollTrendReportPage";
import { SalaryComponentsReportPage } from "../../features/payroll/pages/reports/SalaryComponentsReportPage";
import { PayslipPage } from "../../features/payroll/pages/PayslipPage";
import { MyPayslipsPage } from "../../features/payroll/pages/MyPayslipsPage";
import { MyPayslipPage } from "../../features/payroll/pages/MyPayslipPage";
import { SalariesPage } from "../../features/payroll/pages/SalariesPage";
import { PayslipsPage } from "../../features/payroll/pages/PayslipsPage";
import { BatchAdjustmentPage } from "../../features/payroll/setup/pages/BatchAdjustmentPage";
import { CreateEmployeeLoanPage } from "../../features/payroll/setup/pages/CreateEmployeeLoanPage";
import { CreatePayrollAdjustmentPage } from "../../features/payroll/setup/pages/CreatePayrollAdjustmentPage";
import { CreateSalaryComponentPage } from "../../features/payroll/setup/pages/CreateSalaryComponentPage";
import { EmployeeLoanDetailPage } from "../../features/payroll/setup/pages/EmployeeLoanDetailPage";
import { EmployeeSalaryComponentsPage } from "../../features/payroll/setup/pages/EmployeeSalaryComponentsPage";
import { EmployeeLoanListPage } from "../../features/payroll/setup/pages/EmployeeLoanListPage";
import { PayrollAdjustmentListPage } from "../../features/payroll/setup/pages/PayrollAdjustmentListPage";
import { SalaryComponentListPage } from "../../features/payroll/setup/pages/SalaryComponentListPage";
import { UpdateSalaryComponentPage } from "../../features/payroll/setup/pages/UpdateSalaryComponentPage";
import { TicketListPage } from "../../features/ticket/pages/TicketListPage";
import { TicketDetailPage } from "../../features/ticket/pages/TicketDetailPage";
import { CreateTicketPage } from "../../features/ticket/pages/CreateTicketPage";
import { UpdateTicketPage } from "../../features/ticket/pages/UpdateTicketPage";
import { TicketCategoryListPage } from "../../features/ticket/pages/TicketCategoryListPage";
import { CreateTicketCategoryPage } from "../../features/ticket/pages/CreateTicketCategoryPage";
import { UpdateTicketCategoryPage } from "../../features/ticket/pages/UpdateTicketCategoryPage";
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
import { PublicCareersLayout } from "../../features/public-careers/components/PublicCareersLayout";
import { PublicVacancyListPage } from "../../features/public-careers/pages/PublicVacancyListPage";
import { PublicVacancyDetailPage } from "../../features/public-careers/pages/PublicVacancyDetailPage";
import { PublicApplyPage } from "../../features/public-careers/pages/PublicApplyPage";
import { PublicTrackPage } from "../../features/public-careers/pages/PublicTrackPage";
import {
  AttendanceSeederPage,
  AuditHistoryPage,
  RequireSuperAdmin,
  SuperAdminHomePage,
  SuperAdminLayout,
  SuperAdminPromotionPage,
} from "../../features/superadmin";
import { ProtectedRoute } from "./ProtectedRoute";
import { RequirePermission } from "./RequirePermission";

declare module "react-router" {
  interface PathRouteProps {
    permission?: string | readonly string[];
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

        <Route path="/careers" element={<PublicCareersLayout />}>
          <Route index element={<PublicVacancyListPage />} />
          <Route
            path="vacancies/:id"
            element={<PublicVacancyDetailPage />}
          />
          <Route
            path="vacancies/:id/apply"
            element={<PublicApplyPage />}
          />
          <Route path="track" element={<PublicTrackPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/superadmin" element={<SuperAdminLayout />}>
            <Route element={<RequireSuperAdmin />}>
              <Route index element={<SuperAdminHomePage />} />
              <Route
                path="attendance-seeder"
                element={<AttendanceSeederPage />}
              />
              <Route
                path="audit-history"
                element={<AuditHistoryPage />}
              />
              <Route
                path="promotion"
                element={<SuperAdminPromotionPage />}
              />
            </Route>
          </Route>
          <Route element={<AppLayout />}>
            <Route
              path="/dashboard"
              element={<DashboardPage />}
            />
            <Route
              path="/profile"
              element={
                <RequirePermission
                  permission={
                    permissions.profile.viewProfile
                  }
                >
                  <MyProfilePage />
                </RequirePermission>
              }
            />
            <Route
              path="/employees"
              permission={permissions.employee.view}
              element={
                <RequirePermission permission={permissions.employee.view}>
                  <EmployeeListPage />
                </RequirePermission>
              }
            />
            <Route
              path="/employees/deleted"
              permission={permissions.employee.delete}
              element={
                <RequirePermission permission={permissions.employee.delete}>
                  <DeletedEmployeeListPage />
                </RequirePermission>
              }
            />
            <Route
              path="/employees/new"
              permission={permissions.employee.create}
              element={
                <RequirePermission permission={permissions.employee.create}>
                  <CreateEmployeePage />
                </RequirePermission>
              }
            />
            <Route
              path="/employees/:id"
              permission={permissions.employee.view}
              element={
                <RequirePermission permission={permissions.employee.view}>
                  <EmployeeDetailPage />
                </RequirePermission>
              }
            />
            <Route
              path="/employees/:id/edit"
              permission={permissions.employee.update}
              element={
                <RequirePermission permission={permissions.employee.update}>
                  <UpdateEmployeePage />
                </RequirePermission>
              }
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
              path="/admin/users/:userId/permission-groups"
              element={<UserPermissionGroupsPage />}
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
              element={
                <RequirePermission
                  permission={
                    permissions.employeeLeave.myBalance
                  }
                >
                  <MyLeaveBalancePage />
                </RequirePermission>
              }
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
              path="/leave-carry-forwards"
              element={
                <RequirePermission
                  permission={
                    permissions.employeeLeave.carryForwardApprove
                  }
                >
                  <LeaveCarryForwardListPage />
                </RequirePermission>
              }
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
              element={
                <RequirePermission permission="HR.LeavePolicy.View">
                  <LeavePoliciesPage />
                </RequirePermission>
              }
            />
            <Route
              path="/leave-policies/new"
              element={
                <RequirePermission permission="HR.LeavePolicy.Create">
                  <CreateLeavePolicyPage />
                </RequirePermission>
              }
            />
            <Route
              path="/leave-policies/:id"
              element={
                <RequirePermission permission="HR.LeavePolicy.View">
                  <LeavePolicyDetailPage />
                </RequirePermission>
              }
            />
            <Route
              path="/leave-policies/:id/edit"
              element={
                <RequirePermission permission="HR.LeavePolicy.Update">
                  <UpdateLeavePolicyPage />
                </RequirePermission>
              }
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
              path="/overtime-policies"
              element={
                <RequirePermission permission={permissions.overtimePolicy.view}>
                  <OvertimePolicyListPage />
                </RequirePermission>
              }
              permission={permissions.overtimePolicy.view}
            />
            <Route
              path="/overtime-policies/new"
              element={
                <RequirePermission
                  permission={permissions.overtimePolicy.create}
                >
                  <CreateOvertimePolicyPage />
                </RequirePermission>
              }
              permission={permissions.overtimePolicy.create}
            />
            <Route
              path="/overtime-policies/:id"
              element={
                <RequirePermission permission={permissions.overtimePolicy.view}>
                  <OvertimePolicyDetailPage />
                </RequirePermission>
              }
              permission={permissions.overtimePolicy.view}
            />
            <Route
              path="/overtime-policies/:id/edit"
              element={
                <RequirePermission
                  permission={permissions.overtimePolicy.update}
                >
                  <UpdateOvertimePolicyPage />
                </RequirePermission>
              }
              permission={permissions.overtimePolicy.update}
            />
            <Route
              path="/work-schedules"
              element={
                <RequirePermission permission="HR.WorkSchedule.View">
                  <WorkScheduleListPage />
                </RequirePermission>
              }
              permission="HR.WorkSchedule.View"
            />
            <Route
              path="/work-schedules/new"
              element={<CreateWorkSchedulePage />}
              permission="HR.WorkSchedule.Create"
            />
            <Route
              path="/work-schedules/:id"
              element={
                <RequirePermission permission="HR.WorkSchedule.View">
                  <WorkScheduleDetailPage />
                </RequirePermission>
              }
              permission="HR.WorkSchedule.View"
            />
            <Route
              path="/work-schedules/:id/edit"
              element={<UpdateWorkSchedulePage />}
              permission="HR.WorkSchedule.Update"
            />
            <Route
              path="/my-attendance"
              element={
                <RequirePermission
                  permission={permissions.profile.attendanceMy}
                >
                  <MyAttendancePage />
                </RequirePermission>
              }
            />
            <Route
              path="/my-performance"
              element={
                <RequirePermission
                  permission={permissions.profile.attendanceMy}
                >
                  <MyPerformancePage />
                </RequirePermission>
              }
            />
            <Route
              path="/my-activity"
              element={
                <RequirePermission
                  permission={permissions.profile.myActivity}
                >
                  <MyActivityPage />
                </RequirePermission>
              }
            />
            <Route
              path="/my-payslips"
              element={
                <RequirePermission
                  permission={permissions.payroll.myPayslips}
                >
                  <MyPayslipsPage />
                </RequirePermission>
              }
            />
            <Route
              path="/my-payslips/:payrollId"
              element={
                <RequirePermission
                  permission={permissions.payroll.myPayslips}
                >
                  <MyPayslipPage />
                </RequirePermission>
              }
            />
            <Route
              path="/attendance"
              element={
                <RequirePermission permission="HR.Attendance.View">
                  <AttendanceOverviewPage />
                </RequirePermission>
              }
              permission="HR.Attendance.View"
            />
            <Route
              path="/attendance/records"
              element={
                <RequirePermission permission="HR.Attendance.View">
                  <AttendanceListPage />
                </RequirePermission>
              }
              permission="HR.Attendance.View"
            />
            <Route
              path="/attendance/new"
              element={
                <RequirePermission permission="HR.Attendance.Create">
                  <CreateAttendanceRecordPage />
                </RequirePermission>
              }
              permission="HR.Attendance.Create"
            />
            <Route
              path="/attendance/:id"
              element={
                <RequirePermission permission="HR.Attendance.View">
                  <AttendanceDetailPage />
                </RequirePermission>
              }
              permission="HR.Attendance.View"
            />
            <Route
              path="/attendance/corrections"
              element={
                <RequirePermission permission="HR.AttendanceCorrection.View">
                  <AttendanceCorrectionsPage />
                </RequirePermission>
              }
              permission="HR.AttendanceCorrection.View"
            />
            <Route
              path="/attendance/corrections/new"
              element={
                <RequirePermission permission="HR.AttendanceCorrection.Create">
                  <CreateAttendanceCorrectionPage />
                </RequirePermission>
              }
              permission="HR.AttendanceCorrection.Create"
            />
            <Route
              path="/attendance/performance"
              element={
                <RequirePermission permission="HR.AttendancePerformance.View">
                  <AttendancePerformancePage />
                </RequirePermission>
              }
              permission="HR.AttendancePerformance.View"
            />
            <Route
              path="/attendance/performance/employee/:employeeId"
              element={
                <RequirePermission permission="HR.AttendancePerformance.View">
                  <AttendanceEmployeePerformancePage />
                </RequirePermission>
              }
              permission="HR.AttendancePerformance.View"
            />
            <Route
              path="/attendance/performance/employee/:employeeId/history"
              element={
                <RequirePermission permission="HR.AttendancePerformance.View">
                  <AttendanceEmployeePerformanceHistoryPage />
                </RequirePermission>
              }
              permission="HR.AttendancePerformance.View"
            />
            <Route
              path="/attendance/performance/employee/:employeeId/history/:year/:month"
              element={
                <RequirePermission permission="HR.AttendancePerformance.View">
                  <AttendancePerformancePeriodDetailPage />
                </RequirePermission>
              }
              permission="HR.AttendancePerformance.View"
            />
            <Route
              path="/attendance/performance/department/:departmentId"
              element={
                <RequirePermission permission="HR.AttendancePerformance.View">
                  <AttendanceDepartmentPerformancePage />
                </RequirePermission>
              }
              permission="HR.AttendancePerformance.View"
            />
            <Route
              path="/attendance/performance/reports"
              element={
                <RequirePermission permission="HR.AttendancePerformance.View">
                  <AttendancePerformanceReportsPage />
                </RequirePermission>
              }
              permission="HR.AttendancePerformance.View"
            />
            <Route
              path="/attendance/devices"
              element={
                <RequirePermission permission="HR.Attendance.Device.View">
                  <AttendanceDeviceListPage />
                </RequirePermission>
              }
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
              element={
                <RequirePermission permission="HR.Attendance.Device.View">
                  <AttendanceDeviceEmployeesPage />
                </RequirePermission>
              }
              permission="HR.Attendance.Device.View"
            />
            <Route
              path="/attendance/devices/receive-logs"
              element={
                <RequirePermission permission="HR.Attendance.Device.ReceiveLogs">
                  <ReceiveAttendanceLogsPage />
                </RequirePermission>
              }
              permission="HR.Attendance.Device.ReceiveLogs"
            />
            <Route
              path="/attendance/policies"
              element={
                <RequirePermission permission="HR.Attendance.View">
                  <AttendancePoliciesPage />
                </RequirePermission>
              }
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
              path="/attendance/overtime"
              element={
                <RequirePermission permission="HR.Overtime.View">
                  <OvertimeListPage mode="all" />
                </RequirePermission>
              }
              permission="HR.Overtime.View"
            />
            <Route
              path="/attendance/overtime/pending"
              element={
                <RequirePermission permission="HR.Overtime.View">
                  <OvertimeListPage mode="pending" />
                </RequirePermission>
              }
              permission="HR.Overtime.View"
            />
            <Route
              path="/attendance/overtime/unpaid"
              element={
                <RequirePermission permission="HR.Overtime.View">
                  <OvertimeListPage mode="unpaid" />
                </RequirePermission>
              }
              permission="HR.Overtime.View"
            />
            <Route
              path="/attendance/overtime/new"
              element={
                <RequirePermission permission="HR.Overtime.Create">
                  <CreateOvertimePage />
                </RequirePermission>
              }
              permission="HR.Overtime.Create"
            />
            <Route
              path="/attendance/overtime/employee/:employeeId"
              element={
                <RequirePermission permission="HR.Overtime.View">
                  <OvertimeListPage mode="employee" />
                </RequirePermission>
              }
              permission="HR.Overtime.View"
            />
            <Route
              path="/attendance/overtime/:id"
              element={
                <RequirePermission permission="HR.Overtime.View">
                  <OvertimeDetailPage />
                </RequirePermission>
              }
              permission="HR.Overtime.View"
            />
            <Route
              path="/attendance/overtime/:id/edit"
              element={
                <RequirePermission permission="HR.Overtime.Update">
                  <UpdateOvertimePage />
                </RequirePermission>
              }
              permission="HR.Overtime.Update"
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
              element={
                <RequirePermission permission="HR.Overtime.View">
                  <OvertimeReportsPage />
                </RequirePermission>
              }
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
              path="/evaluation-periods/:id"
              element={<EvaluationPeriodDetailPage />}
              permission="HR.EmployeeEvaluation.View"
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
              element={
                <RequirePermission
                  permission={permissions.employeeEvaluation.selfEvaluate}
                >
                  <SelfEvaluationPage />
                </RequirePermission>
              }
              permission="HR.EmployeeEvaluation.SelfEvaluate"
            />
            <Route
              path="/employee-evaluations/reports"
              element={<EmployeeEvaluationReportsPage />}
              permission="HR.EmployeeEvaluation.View"
            />
            <Route
              path="/employee-evaluations/overview"
              element={
                <RequirePermission permission={permissions.employeeEvaluation.view}>
                  <EmployeeEvaluationOverviewPage />
                </RequirePermission>
              }
              permission="HR.EmployeeEvaluation.View"
            />
            <Route
              path="/salaries"
              permission={permissions.payroll.view}
              element={
                <RequirePermission permission={permissions.payroll.view}>
                  <SalariesPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payslips"
              permission={permissions.payroll.view}
              element={
                <RequirePermission permission={permissions.payroll.view}>
                  <PayslipsPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payroll"
              element={<Navigate to="/payroll/overview" replace />}
            />
            <Route
              path="/payroll/overview"
              permission={permissions.payroll.view}
              element={
                <RequirePermission permission={permissions.payroll.view}>
                  <PayrollOverviewPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payroll/periods"
              permission={permissions.payroll.view}
              element={
                <RequirePermission permission={permissions.payroll.view}>
                  <PayrollPeriodsPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payroll/periods/:periodId"
              permission={permissions.payroll.view}
              element={
                <RequirePermission permission={permissions.payroll.view}>
                  <PayrollListPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payroll/periods/:periodId/:payrollId"
              permission={permissions.payroll.view}
              element={
                <RequirePermission permission={permissions.payroll.view}>
                  <PayrollDetailsPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payroll/processing-history"
              permission={[permissions.audit.view, permissions.payroll.view]}
              element={
                <RequirePermission
                  permission={[permissions.audit.view, permissions.payroll.view]}
                >
                  <PayrollProcessingHistoryPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payroll-policies"
              element={
                <RequirePermission permission={permissions.payrollPolicy.view}>
                  <PayrollPolicyListPage />
                </RequirePermission>
              }
              permission={permissions.payrollPolicy.view}
            />
            <Route
              path="/payroll-policies/new"
              element={
                <RequirePermission
                  permission={permissions.payrollPolicy.create}
                >
                  <CreatePayrollPolicyPage />
                </RequirePermission>
              }
              permission={permissions.payrollPolicy.create}
            />
            <Route
              path="/payroll-policies/:id"
              element={
                <RequirePermission permission={permissions.payrollPolicy.view}>
                  <PayrollPolicyDetailPage />
                </RequirePermission>
              }
              permission={permissions.payrollPolicy.view}
            />
            <Route
              path="/payroll-policies/:id/edit"
              element={
                <RequirePermission
                  permission={permissions.payrollPolicy.update}
                >
                  <UpdatePayrollPolicyPage />
                </RequirePermission>
              }
              permission={permissions.payrollPolicy.update}
            />
            <Route
              path="/payroll/comparison"
              permission={permissions.payroll.view}
              element={
                <RequirePermission permission={permissions.payroll.view}>
                  <PayrollComparisonPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payroll/reconciliation"
              permission={permissions.payroll.view}
              element={
                <RequirePermission permission={permissions.payroll.view}>
                  <PayrollReconciliationPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payroll/adjustments"
              permission={permissions.payroll.view}
              element={
                <RequirePermission permission={permissions.payroll.view}>
                  <PayrollAdjustmentListPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payroll/adjustments/new"
              permission={permissions.payroll.create}
              element={
                <RequirePermission permission={permissions.payroll.create}>
                  <CreatePayrollAdjustmentPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payroll/adjustments/batch"
              permission={permissions.payroll.create}
              element={
                <RequirePermission permission={permissions.payroll.create}>
                  <BatchAdjustmentPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payroll/loans"
              permission={permissions.payrollLoan.view}
              element={
                <RequirePermission permission={permissions.payrollLoan.view}>
                  <EmployeeLoanListPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payroll/loans/new"
              permission={permissions.payrollLoan.create}
              element={
                <RequirePermission permission={permissions.payrollLoan.create}>
                  <CreateEmployeeLoanPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payroll/loans/:id"
              permission={permissions.payrollLoan.view}
              element={
                <RequirePermission permission={permissions.payrollLoan.view}>
                  <EmployeeLoanDetailPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payroll/salary-components"
              permission={permissions.payroll.view}
              element={
                <RequirePermission permission={permissions.payroll.view}>
                  <SalaryComponentListPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payroll/salary-components/new"
              permission={permissions.payroll.create}
              element={
                <RequirePermission permission={permissions.payroll.create}>
                  <CreateSalaryComponentPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payroll/salary-components/:id/edit"
              permission={permissions.payroll.update}
              element={
                <RequirePermission permission={permissions.payroll.update}>
                  <UpdateSalaryComponentPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payroll/employee-salary-components/:employeeId"
              permission={permissions.payroll.view}
              element={
                <RequirePermission permission={permissions.payroll.view}>
                  <EmployeeSalaryComponentsPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payroll/:id/payslip"
              permission={permissions.payroll.view}
              element={
                <RequirePermission permission={permissions.payroll.view}>
                  <PayslipPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payroll/reports/summary"
              permission={permissions.payroll.view}
              element={
                <RequirePermission permission={permissions.payroll.view}>
                  <PayrollSummaryReportPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payroll/reports/details"
              permission={permissions.payroll.view}
              element={
                <RequirePermission permission={permissions.payroll.view}>
                  <PayrollDetailsReportPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payroll/reports/statistics"
              permission={permissions.payroll.view}
              element={
                <RequirePermission permission={permissions.payroll.view}>
                  <PayrollStatisticsReportPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payroll/reports/trend"
              permission={permissions.payroll.view}
              element={
                <RequirePermission permission={permissions.payroll.view}>
                  <PayrollTrendReportPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payroll/reports/salary-components"
              permission={permissions.payroll.view}
              element={
                <RequirePermission permission={permissions.payroll.view}>
                  <SalaryComponentsReportPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payroll/reports/adjustments"
              permission={permissions.payroll.view}
              element={
                <RequirePermission permission={permissions.payroll.view}>
                  <AdjustmentsReportPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payroll/reports/attendance-deductions"
              permission={permissions.payroll.view}
              element={
                <RequirePermission permission={permissions.payroll.view}>
                  <AttendanceDeductionsReportPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payroll/reports/bank-transfer"
              permission={permissions.payroll.view}
              element={
                <RequirePermission permission={permissions.payroll.view}>
                  <BankTransferReportPage />
                </RequirePermission>
              }
            />
            <Route
              path="/payroll/reports/employee-payroll-history"
              permission={permissions.payroll.view}
              element={
                <RequirePermission permission={permissions.payroll.view}>
                  <EmployeePayrollHistoryReportPage />
                </RequirePermission>
              }
            />
            <Route
              path="/tickets"
              element={
                <RequirePermission permission="Ticket.View">
                  <TicketListPage />
                </RequirePermission>
              }
              permission="Ticket.View"
            />
            <Route
              path="/tickets/new"
              element={
                <RequirePermission permission="Ticket.Create">
                  <CreateTicketPage />
                </RequirePermission>
              }
              permission="Ticket.Create"
            />
            <Route
              path="/tickets/categories"
              element={
                <RequirePermission permission="TicketCategory.View">
                  <TicketCategoryListPage />
                </RequirePermission>
              }
              permission="TicketCategory.View"
            />
            <Route
              path="/tickets/categories/new"
              element={
                <RequirePermission permission="TicketCategory.Create">
                  <CreateTicketCategoryPage />
                </RequirePermission>
              }
              permission="TicketCategory.Create"
            />
            <Route
              path="/tickets/categories/:id/edit"
              element={
                <RequirePermission permission="TicketCategory.Update">
                  <UpdateTicketCategoryPage />
                </RequirePermission>
              }
              permission="TicketCategory.Update"
            />
            <Route
              path="/tickets/:id"
              element={
                <RequirePermission permission="Ticket.View">
                  <TicketDetailPage />
                </RequirePermission>
              }
              permission="Ticket.View"
            />
            <Route
              path="/tickets/:id/edit"
              element={
                <RequirePermission permission="Ticket.Update">
                  <UpdateTicketPage />
                </RequirePermission>
              }
              permission="Ticket.Update"
            />
            <Route
              path="/recruitment"
              element={
                <Navigate to="/recruitment/vacancies" replace />
              }
            />
            <Route
              path="/recruitment/vacancies"
              element={
                <RequirePermission permission="Recruitment.JobVacancy.View">
                  <VacancyListPage />
                </RequirePermission>
              }
              permission="Recruitment.JobVacancy.View"
            />
            <Route
              path="/recruitment/vacancies/new"
              element={<CreateVacancyPage />}
              permission="Recruitment.JobVacancy.Create"
            />
            <Route
              path="/recruitment/vacancies/deleted"
              element={
                <RequirePermission permission="Recruitment.JobVacancy.Delete">
                  <DeletedVacancyListPage />
                </RequirePermission>
              }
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
              element={
                <RequirePermission permission="Recruitment.Candidate.View">
                  <CandidateListPage />
                </RequirePermission>
              }
              permission="Recruitment.Candidate.View"
            />
            <Route
              path="/recruitment/candidates/new"
              element={<CreateCandidatePage />}
              permission="Recruitment.Candidate.Create"
            />
            <Route
              path="/recruitment/candidates/deleted"
              element={
                <RequirePermission permission="Recruitment.Candidate.Delete">
                  <DeletedCandidateListPage />
                </RequirePermission>
              }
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
              element={
                <RequirePermission permission="Recruitment.JobApplication.View">
                  <ApplicationListPage />
                </RequirePermission>
              }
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
              element={
                <RequirePermission permission="Recruitment.Interview.View">
                  <InterviewListPage />
                </RequirePermission>
              }
              permission="Recruitment.Interview.View"
            />
            <Route
              path="/recruitment/interviews/:id"
              element={<InterviewDetailPage />}
              permission="Recruitment.Interview.View"
            />
            <Route
              path="/recruitment/offers"
              element={
                <RequirePermission permission="Recruitment.JobOffer.View">
                  <OfferListPage />
                </RequirePermission>
              }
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
