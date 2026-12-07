import { hasPermission, permissions } from "../../../app/authorization";
import type { NotificationListDto } from "../types/notifications.types";

type NotificationTarget = Pick<
  NotificationListDto,
  "module" | "entityType" | "entityId"
>;

export function resolveNotificationLink(
  notification: NotificationTarget,
  userPermissions: string[] | null | undefined,
): string | null {
  const { module, entityType, entityId } = notification;

  if (!module || !entityType) {
    return null;
  }

  if (typeof entityId !== "number" || entityId <= 0) {
    return null;
  }

  const guarded = (path: string, permission: string): string | null =>
    hasPermission(userPermissions, permission) ? path : null;

  switch (`${module}/${entityType}`) {
    case "Ticket/Ticket":
      return guarded(`/tickets/${entityId}`, permissions.ticket.view);

    case "Leave/EmployeeLeave":
      return `/leave-requests/${entityId}`;

    case "Leave/EmployeeSpecialLeave":
      return `/special-leave/${entityId}`;

    case "Employee/Employee":
    case "Recruitment/Employee":
      return guarded(`/employees/${entityId}`, permissions.employee.view);

    case "Employee/Department":
    case "Department/Department":
      return `/admin/departments/${entityId}`;

    case "Evaluation/EmployeeEvaluation":
      return guarded(
        `/employee-evaluations/${entityId}`,
        permissions.employeeEvaluation.view,
      );

    case "Recruitment/JobVacancy":
      return guarded(
        `/recruitment/vacancies/${entityId}`,
        permissions.recruitment.jobVacancy.view,
      );

    case "Recruitment/Candidate":
      return guarded(
        `/recruitment/candidates/${entityId}`,
        permissions.recruitment.candidate.view,
      );

    case "Recruitment/JobApplication":
      return guarded(
        `/recruitment/applications/${entityId}`,
        permissions.recruitment.jobApplication.view,
      );

    case "Recruitment/Interview":
      return guarded(
        `/recruitment/interviews/${entityId}`,
        permissions.recruitment.interview.view,
      );

    case "Recruitment/JobOffer":
      return guarded(
        `/recruitment/offers/${entityId}`,
        permissions.recruitment.jobOffer.view,
      );

    case "Employee/Position":
    case "Department/Position":
    case "Recruitment/InterviewEvaluation":
    default:
      return null;
  }
}
