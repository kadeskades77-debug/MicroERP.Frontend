import type { SvgIconProps } from "@mui/material/SvgIcon";

import { permissions } from "./authorization/permissions";

export interface NavItem {
  labelKey: string;
  path: string;
  permission?: string | readonly string[];
  icon: React.ComponentType<SvgIconProps>;
  disabled?: boolean;
  children?: NavItem[];
}

export interface NavSection {
  labelKey: string;
  items: NavItem[];
}

export interface NavigationConfig {
  sections: NavSection[];
}

export function createNavigationConfig(icons: Record<string, React.ComponentType<SvgIconProps>>): NavigationConfig {
  return {
    sections: [
      {
        labelKey: "",
        items: [
          {
            labelKey: "navigation.dashboard",
            path: "/dashboard",
            icon: icons.Dashboard,
          },
        ],
      },
      {
        labelKey: "navSections.selfService",
        items: [
          {
            labelKey: "myProfile.title",
            path: "/profile",
            permission: "Profile.ViewProfile",
            icon: icons.People,
          },
          {
            labelKey: "navigation.myAttendance",
            path: "/my-attendance",
            permission: "Attendance.My",
            icon: icons.AccessTime,
          },
          {
            labelKey: "navigation.myPerformance",
            path: "/my-performance",
            permission: "Attendance.My",
            icon: icons.Assessment,
          },
          {
            labelKey: "navigation.myLeave",
            path: "/my-leave-balance",
            permission: "Leave.MyBalance",
            icon: icons.Balance,
          },
          {
            labelKey: "navigation.myPayslips",
            path: "/my-payslips",
            permission: "Payroll.MyPayslip",
            icon: icons.ReceiptLong,
          },
          {
            labelKey: "navigation.myActivity",
            path: "/my-activity",
            permission: "Profile.MyActivity",
            icon: icons.History,
          },
          {
            labelKey: "navigation.myEvaluation",
            path: "/my-evaluation",
            permission: "HR.EmployeeEvaluation.SelfEvaluate",
            icon: icons.Assessment,
          },
        ],
      },
      {
        labelKey: "navSections.organization",
        items: [
          {
            labelKey: "navigation.employees",
            path: "/employees",
            permission: "HR.Employee.View",
            icon: icons.People,
          },
          {
            labelKey: "navigation.departments",
            path: "/admin/departments",
            permission: "HR.Department.View",
            icon: icons.Business,
          },
          {
            labelKey: "navigation.positions",
            path: "/positions",
            permission: "HR.Employee.View",
            icon: icons.Work,
          },
          {
            labelKey: "navigation.organizationChart",
            path: "/organization-chart",
            icon: icons.AccountTree,
            disabled: true,
          },
        ],
      },
      {
        labelKey: "navSections.timeAndLeave",
        items: [
          {
            labelKey: "navigation.leave",
            path: "/leave-requests",
            permission: "HR.EmployeeLeave.View",
            icon: icons.EventNote,
            children: [
              {
                labelKey: "navigation.leaveRequests",
                path: "/leave-requests",
                permission: "HR.EmployeeLeave.View",
                icon: icons.EventNote,
              },
              {
                labelKey: "navigation.leaveBalances",
                path: "/leave-balances",
                permission: "HR.EmployeeLeaveBalance.View",
                icon: icons.Balance,
              },
              {
                labelKey: "navigation.carryForwards",
                path: "/leave-carry-forwards",
                permission: permissions.employeeLeave.carryForwardApprove,
                icon: icons.EventAvailable,
              },
              {
                labelKey: "navigation.specialLeave",
                path: "/special-leave",
                permission: "HR.EmployeeSpecialLeave.View",
                icon: icons.Star,
              },
              {
                labelKey: "navigation.leavePolicies",
                path: "/leave-policies",
                permission: "HR.LeavePolicy.View",
                icon: icons.Policy,
              },
            ],
          },
          {
            labelKey: "navigation.attendance",
            path: "/attendance",
            permission: "HR.Attendance.View",
            icon: icons.AccessTime,
            children: [
              {
                labelKey: "navigation.attendanceOverview",
                path: "/attendance",
                permission: "HR.Attendance.View",
                icon: icons.Dashboard,
              },
              {
                labelKey: "navigation.attendanceRecords",
                path: "/attendance/records",
                permission: "HR.Attendance.View",
                icon: icons.AccessTime,
              },
              {
                labelKey: "navigation.corrections",
                path: "/attendance/corrections",
                permission: "HR.AttendanceCorrection.View",
                icon: icons.Assessment,
              },
              {
                labelKey: "navigation.performance",
                path: "/attendance/performance",
                permission: "HR.AttendancePerformance.View",
                icon: icons.Assessment,
              },
            ],
          },
          {
            labelKey: "attendance.devicesTitle",
            path: "/attendance/devices",
            permission: "HR.Attendance.Device.View",
            icon: icons.AccessTime,
            children: [
              {
                labelKey: "attendance.receiveLogs.title",
                path: "/attendance/devices/receive-logs",
                permission: "HR.Attendance.Device.ReceiveLogs",
                icon: icons.FileDownload,
              },
            ],
          },
          {
            labelKey: "attendance.policiesTitle",
            path: "/attendance/policies",
            permission: "HR.Attendance.View",
            icon: icons.Policy,
          },
          {
            labelKey: "navigation.overtime",
            path: "/attendance/overtime",
            permission: "HR.Overtime.View",
            icon: icons.AccessTime,
            children: [
              {
                labelKey: "navigation.overtimeList",
                path: "/attendance/overtime",
                permission: "HR.Overtime.View",
                icon: icons.AccessTime,
              },
              {
                labelKey: "navigation.overtimePending",
                path: "/attendance/overtime/pending",
                permission: "HR.Overtime.View",
                icon: icons.Assessment,
              },
              {
                labelKey: "navigation.overtimeUnpaid",
                path: "/attendance/overtime/unpaid",
                permission: "HR.Overtime.View",
                icon: icons.Assessment,
              },
              {
                labelKey: "navigation.overtimeReport",
                path: "/attendance/reports/overtime",
                permission: "HR.Overtime.View",
                icon: icons.Assessment,
              },
              {
                labelKey: "navigation.overtimePolicies",
                path: "/overtime-policies",
                permission: "HR.OvertimePolicy.View",
                icon: icons.Policy,
              },
            ],
          },
          {
            labelKey: "navigation.reports",
            path: "/attendance/reports",
            permission: "HR.Attendance.View",
            icon: icons.Assessment,
            children: [
              {
                labelKey: "navigation.attendanceReport",
                path: "/attendance/reports/attendance",
                permission: "HR.Attendance.View",
                icon: icons.Assessment,
              },
              {
                labelKey: "navigation.topLateAbsent",
                path: "/attendance/reports/top-employees",
                permission: "HR.Attendance.View",
                icon: icons.Assessment,
              },
              {
                labelKey: "navigation.leaveReport",
                path: "/leave-reports",
                permission: "HR.EmployeeLeave.View",
                icon: icons.Assessment,
              },
              {
                labelKey: "navigation.leaveBalanceReport",
                path: "/leave-balance-reports",
                permission: "HR.EmployeeLeave.View",
                icon: icons.Balance,
              },
              {
                labelKey: "navigation.specialLeaveReport",
                path: "/special-leave-reports",
                permission: "HR.EmployeeSpecialLeave.View",
                icon: icons.Assessment,
              },
            ],
          },
          {
            labelKey: "navigation.workSchedules",
            path: "/work-schedules",
            permission: "HR.WorkSchedule.View",
            icon: icons.Schedule,
          },
          {
            labelKey: "navigation.holidays",
            path: "/holidays",
            permission: "HR.Holiday.View",
            icon: icons.EventNote,
          },
        ],
      },
      {
        labelKey: "navSections.evaluation",
        items: [
          {
            labelKey: "navigation.evaluationOverview",
            path: "/employee-evaluations/overview",
            permission: "HR.EmployeeEvaluation.View",
            icon: icons.Dashboard,
          },
          {
            labelKey: "navigation.employeeEvaluations",
            path: "/employee-evaluations",
            permission: "HR.EmployeeEvaluation.View",
            icon: icons.Assessment,
          },
          {
            labelKey: "navigation.evaluationPeriods",
            path: "/evaluation-periods",
            permission: "HR.EmployeeEvaluation.View",
            icon: icons.EventNote,
          },
          {
            labelKey: "navigation.evaluationTemplates",
            path: "/evaluation-templates",
            permission: "HR.EmployeeEvaluation.View",
            icon: icons.Description,
          },
          {
            labelKey: "navigation.bulkEvaluations",
            path: "/bulk-evaluations",
            permission: "HR.EmployeeEvaluation.Create",
            icon: icons.Assessment,
          },
          {
            labelKey: "navigation.evaluationReports",
            path: "/employee-evaluations/reports",
            permission: "HR.EmployeeEvaluation.View",
            icon: icons.Assessment,
          },
        ],
      },
      {
        labelKey: "navSections.recruitment",
        items: [
          {
            labelKey: "navigation.vacancies",
            path: "/recruitment/vacancies",
            permission: "Recruitment.JobVacancy.View",
            icon: icons.Assignment,
          },
          {
            labelKey: "navigation.candidates",
            path: "/recruitment/candidates",
            permission: "Recruitment.Candidate.View",
            icon: icons.PersonSearch,
          },
          {
            labelKey: "navigation.applications",
            path: "/recruitment/applications",
            permission: "Recruitment.JobApplication.View",
            icon: icons.Description,
          },
          {
            labelKey: "navigation.interviews",
            path: "/recruitment/interviews",
            permission: "Recruitment.Interview.View",
            icon: icons.EventAvailable,
          },
          {
            labelKey: "navigation.offers",
            path: "/recruitment/offers",
            permission: "Recruitment.JobOffer.View",
            icon: icons.RequestQuote,
          },
          {
            labelKey: "navigation.recruitmentReports",
            path: "/recruitment/reports",
            permission: "Recruitment.RecruitmentReport.View",
            icon: icons.Assessment,
          },
        ],
      },
      {
        labelKey: "navSections.documents",
        items: [
          {
            labelKey: "navigation.employeeDocuments",
            path: "/employees",
            permission: ["EmployeeDocuments.View", "HR.Employee.View"],
            icon: icons.Description,
          },
        ],
      },
      {
        labelKey: "navSections.payroll",
        items: [
          {
            labelKey: "navigation.payroll",
            path: "/payroll",
            permission: permissions.payroll.view,
            icon: icons.Receipt,
          },
          {
            labelKey: "navigation.payrollOverview",
            path: "/payroll/overview",
            permission: permissions.payroll.view,
            icon: icons.Dashboard,
          },
          {
            labelKey: "navigation.payrollPeriods",
            path: "/payroll/periods",
            permission: permissions.payroll.view,
            icon: icons.EventNote,
          },
          {
            labelKey: "navigation.reconciliation",
            path: "/payroll/reconciliation",
            permission: permissions.payroll.view,
            icon: icons.Balance,
          },
          {
            labelKey: "navigation.payrollComparison",
            path: "/payroll/comparison",
            permission: permissions.payroll.view,
            icon: icons.Assessment,
          },
          {
            labelKey: "navigation.payrollProcessingHistory",
            path: "/payroll/processing-history",
            permission: [permissions.audit.view, permissions.payroll.view],
            icon: icons.History,
          },
          {
            labelKey: "adjustment.title",
            path: "/payroll/adjustments",
            permission: permissions.payroll.view,
            icon: icons.Payments,
          },
          {
            labelKey: "loan.title",
            path: "/payroll/loans",
            permission: permissions.payrollLoan.view,
            icon: icons.RequestQuote,
          },
          {
            labelKey: "salaryComponent.title",
            path: "/payroll/salary-components",
            permission: permissions.payroll.view,
            icon: icons.AccountBalance,
          },
          {
            labelKey: "navigation.payrollPolicies",
            path: "/payroll-policies",
            permission: permissions.payrollPolicy.view,
            icon: icons.Policy,
          },
          {
            labelKey: "payrollReports.title",
            path: "/payroll/reports/summary",
            permission: permissions.payroll.view,
            icon: icons.Assessment,
            children: [
              {
                labelKey: "payrollReports.summaryTitle",
                path: "/payroll/reports/summary",
                permission: permissions.payroll.view,
                icon: icons.Assessment,
              },
              {
                labelKey: "payrollReports.detailsTitle",
                path: "/payroll/reports/details",
                permission: permissions.payroll.view,
                icon: icons.Assessment,
              },
              {
                labelKey: "payrollReports.statisticsTitle",
                path: "/payroll/reports/statistics",
                permission: permissions.payroll.view,
                icon: icons.Assessment,
              },
              {
                labelKey: "payrollReports.trendTitle",
                path: "/payroll/reports/trend",
                permission: permissions.payroll.view,
                icon: icons.Assessment,
              },
              {
                labelKey: "payrollReports.salaryComponentsTitle",
                path: "/payroll/reports/salary-components",
                permission: permissions.payroll.view,
                icon: icons.Assessment,
              },
              {
                labelKey: "payrollReports.adjustmentsTitle",
                path: "/payroll/reports/adjustments",
                permission: permissions.payroll.view,
                icon: icons.Assessment,
              },
              {
                labelKey: "payrollReports.attendanceDeductionsTitle",
                path: "/payroll/reports/attendance-deductions",
                permission: permissions.payroll.view,
                icon: icons.Assessment,
              },
              {
                labelKey: "payrollReports.bankTransferTitle",
                path: "/payroll/reports/bank-transfer",
                permission: permissions.payroll.view,
                icon: icons.Assessment,
              },
              {
                labelKey: "payrollReports.employeeHistoryTitle",
                path: "/payroll/reports/employee-payroll-history",
                permission: permissions.payroll.view,
                icon: icons.Assessment,
              },
            ],
          },
          {
            labelKey: "navigation.salaries",
            path: "/salaries",
            icon: icons.Payments,
            permission: permissions.payroll.view,
          },
          {
            labelKey: "navigation.payslips",
            path: "/payslips",
            icon: icons.ReceiptLong,
            permission: permissions.payroll.view,
          },
        ],
      },
      {
        labelKey: "navSections.operations",
        items: [
          {
            labelKey: "navigation.products",
            path: "/products",
            icon: icons.Inventory,
            disabled: true,
          },
          {
            labelKey: "navigation.warehouses",
            path: "/warehouses",
            icon: icons.Warehouse,
            disabled: true,
          },
          {
            labelKey: "navigation.purchasing",
            path: "/purchasing",
            icon: icons.ShoppingCart,
            disabled: true,
          },
          {
            labelKey: "navigation.suppliers",
            path: "/suppliers",
            icon: icons.LocalShipping,
            disabled: true,
          },
          {
            labelKey: "navigation.sales",
            path: "/sales",
            icon: icons.Storefront,
            disabled: true,
          },
          {
            labelKey: "navigation.customers",
            path: "/customers",
            icon: icons.PeopleAlt,
            disabled: true,
          },
        ],
      },
      {
        labelKey: "navSections.finance",
        items: [
          {
            labelKey: "navigation.accounting",
            path: "/accounting",
            icon: icons.AccountBalance,
            disabled: true,
          },
          {
            labelKey: "navigation.invoices",
            path: "/invoices",
            icon: icons.Receipt,
            disabled: true,
          },
          {
            labelKey: "navigation.expenses",
            path: "/expenses",
            icon: icons.MoneyOff,
            disabled: true,
          },
          {
            labelKey: "navigation.payments",
            path: "/payments",
            icon: icons.CreditCard,
            disabled: true,
          },
        ],
      },
      {
        labelKey: "navSections.ticketing",
        items: [
          {
            labelKey: "navigation.tickets",
            path: "/tickets",
            permission: "Ticket.View",
            icon: icons.ConfirmationNumber,
          },
          {
            labelKey: "navigation.ticketCategories",
            path: "/tickets/categories",
            permission: "TicketCategory.View",
            icon: icons.Category,
          },
        ],
      },
      {
        labelKey: "navSections.administration",
        items: [
          {
            labelKey: "navigation.users",
            path: "/admin/users",
            permission: "Identity.User.View",
            icon: icons.AdminPanelSettings,
          },
          {
            labelKey: "navigation.roles",
            path: "/admin/roles",
            permission: "RolePermission.Role.View",
            icon: icons.Security,
          },
          {
            labelKey: "navigation.permissions",
            path: "/admin/permissions",
            permission: "RolePermission.Permission.View",
            icon: icons.Shield,
          },
          {
            labelKey: "navigation.permissionGroups",
            path: "/admin/permission-groups",
            permission: "RolePermission.PermissionGroup.View",
            icon: icons.Category,
          },
          {
            labelKey: "navigation.auditLogs",
            path: "/admin/audit-logs",
            permission: "Audit.View",
            icon: icons.History,
          },
        ],
      },
    ],
  };
}
