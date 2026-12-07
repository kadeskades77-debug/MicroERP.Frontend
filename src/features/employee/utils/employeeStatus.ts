import { EmployeeStatus } from "../types/employee.types";

type TFunction = (key: string, params?: Record<string, string>) => string;

export type EmployeeStatusVariant =
  | "active"
  | "warning"
  | "danger"
  | "info"
  | "default";

export function getEmployeeStatusVariant(
  status: EmployeeStatus,
): EmployeeStatusVariant {
  switch (status) {
    case EmployeeStatus.Active:
      return "active";
    case EmployeeStatus.Suspended:
      return "warning";
    case EmployeeStatus.Resigned:
      return "danger";
    case EmployeeStatus.OnLeave:
      return "info";
    default:
      return "default";
  }
}

export function getEmployeeStatusLabel(
  status: EmployeeStatus,
  t: TFunction,
): string {
  switch (status) {
    case EmployeeStatus.Active:
      return t("employee.statusActive");
    case EmployeeStatus.OnLeave:
      return t("employee.statusOnLeave");
    case EmployeeStatus.Deactivated:
      return t("employee.statusDeactivated");
    case EmployeeStatus.Suspended:
      return t("employee.statusSuspended");
    case EmployeeStatus.Resigned:
      return t("employee.statusResigned");
    default:
      return "—";
  }
}
