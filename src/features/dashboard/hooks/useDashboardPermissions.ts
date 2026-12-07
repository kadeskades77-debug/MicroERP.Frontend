import { hasPermission, permissions } from "../../../app/authorization";
import { useAuthStore } from "../../auth/store/authStore";
import type { DashboardPermissions } from "../types/dashboard.types";

export function useDashboardPermissions(): DashboardPermissions {
  const { currentUser } = useAuthStore();
  const userPermissions = currentUser?.permissions;

  return {
    employees: hasPermission(userPermissions, permissions.employee.view),
    attendance: hasPermission(userPermissions, permissions.attendance.view),
    evaluation: hasPermission(
      userPermissions,
      permissions.employeeEvaluation.view,
    ),
    leave: hasPermission(userPermissions, permissions.employeeLeave.view),
    payroll: hasPermission(userPermissions, permissions.payroll.view),
    audit: hasPermission(userPermissions, permissions.audit.view),
    documents: hasPermission(
      userPermissions,
      permissions.employeeDocuments.view,
    ),
    recruitment: hasPermission(
      userPermissions,
      permissions.recruitment.report.view,
    ),
    tickets: hasPermission(userPermissions, permissions.ticket.view),
  };
}
