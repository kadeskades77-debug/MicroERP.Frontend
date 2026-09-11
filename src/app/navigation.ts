import type { SvgIconProps } from "@mui/material/SvgIcon";

export interface NavItem {
  labelKey: string;
  path: string;
  permission?: string;
  icon: React.ComponentType<SvgIconProps>;
  disabled?: boolean;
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
            path: "/departments",
            permission: "HR.Department.View",
            icon: icons.Business,
            disabled: true,
          },
          {
            labelKey: "navigation.positions",
            path: "/positions",
            icon: icons.Work,
            disabled: true,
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
            labelKey: "navigation.leaveRequests",
            path: "/leave-requests",
            permission: "HR.EmployeeLeave.View",
            icon: icons.EventNote,
            disabled: true,
          },
          {
            labelKey: "navigation.leaveBalances",
            path: "/leave-balances",
            permission: "HR.EmployeeLeaveBalance.View",
            icon: icons.Balance,
            disabled: true,
          },
          {
            labelKey: "navigation.leavePolicies",
            path: "/leave-policies",
            icon: icons.Policy,
            disabled: true,
          },
          {
            labelKey: "navigation.specialLeave",
            path: "/special-leave",
            icon: icons.Star,
            disabled: true,
          },
          {
            labelKey: "navigation.attendance",
            path: "/attendance",
            permission: "HR.Attendance.View",
            icon: icons.AccessTime,
            disabled: true,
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
            path: "/payroll",
            permission: "HR.Payroll.View",
            icon: icons.Receipt,
            disabled: true,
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
            disabled: true,
          },
          {
            labelKey: "navigation.roles",
            path: "/admin/roles",
            permission: "RolePermission.Role.View",
            icon: icons.Security,
            disabled: true,
          },
          {
            labelKey: "navigation.permissions",
            path: "/admin/permissions",
            permission: "RolePermission.Permission.View",
            icon: icons.Shield,
            disabled: true,
          },
          {
            labelKey: "navigation.permissionGroups",
            path: "/admin/permission-groups",
            permission: "RolePermission.PermissionGroup.View",
            icon: icons.Category,
            disabled: true,
          },
          {
            labelKey: "navigation.auditLogs",
            path: "/admin/audit-logs",
            icon: icons.History,
            disabled: true,
          },
          {
            labelKey: "navigation.settings",
            path: "/admin/settings",
            icon: icons.Settings,
            disabled: true,
          },
        ],
      },
    ],
  };
}
