import type { SvgIconProps } from "@mui/material/SvgIcon";

export interface NavItem {
  labelKey: string;
  path: string;
  permission?: string;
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
            icon: icons.EventNote,
            children: [
              {
                labelKey: "navigation.leaveRequests",
                path: "/leave-requests",
                permission: "HR.EmployeeLeave.View",
                icon: icons.EventNote,
              },
              {
                labelKey: "navigation.myLeave",
                path: "/my-leave-balance",
                permission: "Leave.MyBalance",
                icon: icons.Balance,
              },
              {
                labelKey: "navigation.leaveBalances",
                path: "/leave-balances",
                permission: "HR.EmployeeLeaveBalance.View",
                icon: icons.Balance,
              },
              {
                labelKey: "navigation.specialLeave",
                path: "/special-leave",
                permission: "HR.EmployeeSpecialLeave.View",
                icon: icons.Star,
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
                labelKey: "navigation.attendanceRecords",
                path: "/attendance",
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
                permission: "HR.Attendance.View",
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
                labelKey: "navigation.overtimeReport",
                path: "/attendance/reports/overtime",
                permission: "HR.Overtime.View",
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
            labelKey: "navigation.leavePolicies",
            path: "/leave-policies",
            permission: "HR.LeavePolicy.View",
            icon: icons.Policy,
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
            labelKey: "navigation.myEvaluation",
            path: "/my-evaluation",
            permission: "HR.EmployeeEvaluation.SelfEvaluate",
            icon: icons.Assessment,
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
            permission: "EmployeeDocuments.View",
            icon: icons.Description,
          },
        ],
      },
      {
        labelKey: "navSections.payroll",
        items: [
          {
            labelKey: "navigation.payroll",
            path: "/payroll/periods",
            permission: "HR.Payroll.View",
            icon: icons.Receipt,
          },
          {
            labelKey: "navigation.reconciliation",
            path: "/payroll/reconciliation",
            permission: "HR.Payroll.View",
            icon: icons.Balance,
          },
          {
            labelKey: "navigation.payrollComparison",
            path: "/payroll/comparison",
            permission: "HR.Payroll.View",
            icon: icons.Assessment,
          },
          {
            labelKey: "navigation.payrollProcessingHistory",
            path: "/payroll/processing-history",
            permission: "Audit.View",
            icon: icons.History,
          },
          {
            labelKey: "navigation.salaries",
            path: "/salaries",
            icon: icons.Payments,
            disabled: true,
          },
          {
            labelKey: "navigation.payslips",
            path: "/payslips",
            icon: icons.ReceiptLong,
            disabled: true,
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
