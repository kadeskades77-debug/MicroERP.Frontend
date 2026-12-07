import type { DashboardData } from "../types/dashboard.types";
import { useDashboardActivity } from "./useDashboardActivity";
import { useDashboardAttendance } from "./useDashboardAttendance";
import { useDashboardDocuments } from "./useDashboardDocuments";
import { useDashboardEvaluation } from "./useDashboardEvaluation";
import { useDashboardLeave } from "./useDashboardLeave";
import { useDashboardPayroll } from "./useDashboardPayroll";
import { useDashboardPendingTickets } from "./useDashboardPendingTickets";
import { useDashboardPermissions } from "./useDashboardPermissions";
import { useDashboardRecruitment } from "./useDashboardRecruitment";
import { useDashboardWorkforce } from "./useDashboardWorkforce";
import { useDashboardWorkforceHistory } from "./useDashboardWorkforceHistory";

export function useDashboardData(): DashboardData {
  const permissions = useDashboardPermissions();

  return {
    permissions,
    workforce: useDashboardWorkforce(permissions.employees),
    workforceHistory: useDashboardWorkforceHistory(permissions.employees),
    attendance: useDashboardAttendance(permissions.attendance),
    evaluation: useDashboardEvaluation(permissions.evaluation),
    leave: useDashboardLeave(permissions.leave),
    payroll: useDashboardPayroll(permissions.payroll),
    recruitment: useDashboardRecruitment(permissions.recruitment),
    tickets: useDashboardPendingTickets(permissions.tickets),
    documents: useDashboardDocuments(permissions.documents),
    activity: useDashboardActivity(permissions.audit),
  };
}
