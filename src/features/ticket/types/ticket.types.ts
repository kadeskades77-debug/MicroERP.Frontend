// The API serialises enums as strings via JsonStringEnumConverter
// ("Open", "InProgress", "Critical"). The frontend constants mirror the
// wire contract exactly so comparisons and request payloads match.
export const TicketStatus = {
  Open: "Open",
  Assigned: "Assigned",
  InProgress: "InProgress",
  Pending: "Pending",
  Resolved: "Resolved",
  Closed: "Closed",
  Cancelled: "Cancelled",
} as const;

export type TicketStatus =
  (typeof TicketStatus)[keyof typeof TicketStatus];

export const TicketPriority = {
  Low: "Low",
  Medium: "Medium",
  High: "High",
  Critical: "Critical",
} as const;

export type TicketPriority =
  (typeof TicketPriority)[keyof typeof TicketPriority];

export interface TicketDto {
  id: number;
  ticketNumber: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  categoryId: number;
  categoryName: string;
  createdByName: string | null;
  assignedToEmployeeId: number | null;
  assignedToEmployeeName: string | null;
  assignedDepartmentId: number | null;
  assignedDepartmentName: string | null;
  dueOn: string | null;
  resolvedOn: string | null;
  closedOn: string | null;
  createdOn: string;
}

export interface CreateTicketDto {
  title: string;
  description: string;
  categoryId: number;
  priority: TicketPriority;
  assignedToEmployeeId?: number | null;
  assignedDepartmentId?: number | null;
  dueOn?: string | null;
}

export interface UpdateTicketDto {
  title?: string;
  description?: string;
  categoryId?: number;
  priority?: TicketPriority;
  dueOn?: string | null;
}

export interface TicketFilterDto {
  search?: string;
  status?: TicketStatus | null;
  priority?: TicketPriority | null;
  categoryId?: number | null;
  assignedToEmployeeId?: number | null;
  assignedDepartmentId?: number | null;
  fromDate?: string | null;
  toDate?: string | null;
  awaitingTriage?: boolean | null;
  myDepartment?: boolean | null;
  pageNumber: number;
  pageSize: number;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

export interface TicketCategoryDto {
  id: number;
  name: string;
  description: string | null;
  isActive: boolean;
}

export interface CreateTicketCategoryDto {
  name: string;
  description?: string | null;
}

export interface UpdateTicketCategoryDto {
  name?: string;
  description?: string | null;
  isActive?: boolean;
}

export interface TicketCommentDto {
  id: number;
  ticketId: number;
  employeeId: number;
  employeeName: string;
  comment: string;
  createdOn: string;
  modifiedOn: string | null;
}

export interface AddTicketCommentDto {
  ticketId: number;
  comment: string;
}

export interface UpdateTicketCommentDto {
  comment: string;
}

export interface ChangeTicketStatusDto {
  ticketId: number;
  status: TicketStatus;
  notes?: string | null;
}

export interface ChangeTicketPriorityDto {
  ticketId: number;
  priority: TicketPriority;
  notes?: string | null;
}

export interface TicketActionDto {
  ticketId: number;
  notes?: string | null;
}

const TICKET_STATUS_BY_NUMBER: Record<number, TicketStatus> = {
  0: TicketStatus.Open,
  1: TicketStatus.Assigned,
  2: TicketStatus.InProgress,
  3: TicketStatus.Pending,
  4: TicketStatus.Resolved,
  5: TicketStatus.Closed,
  6: TicketStatus.Cancelled,
};

const TICKET_PRIORITY_BY_NUMBER: Record<number, TicketPriority> = {
  0: TicketPriority.Low,
  1: TicketPriority.Medium,
  2: TicketPriority.High,
  3: TicketPriority.Critical,
};

const TICKET_STATUS_PARAM_BY_NAME: Partial<Record<TicketStatus, number>> =
  Object.fromEntries(
    Object.entries(TICKET_STATUS_BY_NUMBER).map(([value, status]) => [
      status,
      Number(value),
    ]),
  );

const TICKET_PRIORITY_PARAM_BY_NAME: Partial<Record<TicketPriority, number>> =
  Object.fromEntries(
    Object.entries(TICKET_PRIORITY_BY_NUMBER).map(([value, priority]) => [
      priority,
      Number(value),
    ]),
  );

export function toTicketStatusParam(
  value?: TicketStatus | null,
): number | TicketStatus | undefined {
  if (value == null) return undefined;
  return TICKET_STATUS_PARAM_BY_NAME[value] ?? value;
}

export function toTicketPriorityParam(
  value?: TicketPriority | null,
): number | TicketPriority | undefined {
  if (value == null) return undefined;
  return TICKET_PRIORITY_PARAM_BY_NAME[value] ?? value;
}

// Unknown values resolve to null and render through the unknown-value
// pattern instead of silently falling back to a real status/priority
// (same pattern as attendance status helpers).
function resolveTicketStatus(
  value: string | number | null | undefined,
): TicketStatus | null {
  if (value == null) return null;

  if (typeof value === "number") {
    return TICKET_STATUS_BY_NUMBER[value] ?? null;
  }

  const trimmed = value.trim();
  if (trimmed === "") return null;

  if (Object.prototype.hasOwnProperty.call(TicketStatus, trimmed)) {
    return trimmed as TicketStatus;
  }

  const numeric = Number(trimmed);
  if (Number.isFinite(numeric)) {
    return TICKET_STATUS_BY_NUMBER[numeric] ?? null;
  }

  return null;
}

function resolveTicketPriority(
  value: string | number | null | undefined,
): TicketPriority | null {
  if (value == null) return null;

  if (typeof value === "number") {
    return TICKET_PRIORITY_BY_NUMBER[value] ?? null;
  }

  const trimmed = value.trim();
  if (trimmed === "") return null;

  if (Object.prototype.hasOwnProperty.call(TicketPriority, trimmed)) {
    return trimmed as TicketPriority;
  }

  const numeric = Number(trimmed);
  if (Number.isFinite(numeric)) {
    return TICKET_PRIORITY_BY_NUMBER[numeric] ?? null;
  }

  return null;
}

export function getStatusVariant(
  status: string | number | null | undefined,
) {
  switch (resolveTicketStatus(status)) {
    case TicketStatus.Open:
      return "info" as const;
    case TicketStatus.Assigned:
      return "warning" as const;
    case TicketStatus.InProgress:
      return "active" as const;
    case TicketStatus.Pending:
      return "warning" as const;
    case TicketStatus.Resolved:
      return "success" as const;
    case TicketStatus.Closed:
      return "default" as const;
    case TicketStatus.Cancelled:
      return "danger" as const;
    default:
      return "default" as const;
  }
}

export function getStatusLabel(
  status: string | number | null | undefined,
  t: (key: string) => string,
) {
  switch (resolveTicketStatus(status)) {
    case TicketStatus.Open:
      return t("ticket.statusOpen");
    case TicketStatus.Assigned:
      return t("ticket.statusAssigned");
    case TicketStatus.InProgress:
      return t("ticket.statusInProgress");
    case TicketStatus.Pending:
      return t("ticket.statusPending");
    case TicketStatus.Resolved:
      return t("ticket.statusResolved");
    case TicketStatus.Closed:
      return t("ticket.statusClosed");
    case TicketStatus.Cancelled:
      return t("ticket.statusCancelled");
    default:
      return t("ticket.statusUnknown");
  }
}

export function getPriorityLabel(
  priority: string | number | null | undefined,
  t: (key: string) => string,
) {
  switch (resolveTicketPriority(priority)) {
    case TicketPriority.Low:
      return t("ticket.priorityLow");
    case TicketPriority.Medium:
      return t("ticket.priorityMedium");
    case TicketPriority.High:
      return t("ticket.priorityHigh");
    case TicketPriority.Critical:
      return t("ticket.priorityCritical");
    default:
      return t("ticket.priorityUnknown");
  }
}

export function getPriorityVariant(
  priority: string | number | null | undefined,
) {
  switch (resolveTicketPriority(priority)) {
    case TicketPriority.Low:
      return "default" as const;
    case TicketPriority.Medium:
      return "info" as const;
    case TicketPriority.High:
      return "warning" as const;
    case TicketPriority.Critical:
      return "danger" as const;
    default:
      return "default" as const;
  }
}

export interface TicketAttachmentDto {
  id: number;
  ticketId: number;
  fileName: string;
  filePath: string;
  contentType: string;
  fileSize: number;
  createdOn: string;
}

export interface AssignTicketDto {
  ticketId: number;
  departmentId?: number | null;
  employeeId?: number | null;
  notes?: string | null;
}

export interface UnassignTicketDto {
  ticketId: number;
  notes?: string | null;
}

export interface TicketAssignmentDto {
  id: number;
  ticketId: number;
  employeeId: number;
  employeeName: string;
  departmentId: number | null;
  departmentName: string | null;
  isCurrent: boolean;
  createdOn: string;
  unassignedOn: string | null;
}

export interface TicketHistoryDto {
  id: number;
  ticketId: number;
  action: string;
  oldValue: string | null;
  newValue: string | null;
  notes: string | null;
  performedBy: string | null;
  createdOn: string;
}
