import type { TicketFilterDto } from "./types/ticket.types";

export const ticketKeys = {
  all: ["tickets"] as const,
  lists: () => [...ticketKeys.all, "list"] as const,
  list: (filters?: TicketFilterDto) =>
    [...ticketKeys.lists(), filters] as const,
  details: () => [...ticketKeys.all, "detail"] as const,
  detail: (id: number) => [...ticketKeys.details(), id] as const,
  categories: () => [...ticketKeys.all, "categories"] as const,
  category: (id: number) =>
    [...ticketKeys.categories(), id] as const,
  comments: () => [...ticketKeys.all, "comments"] as const,
  commentsList: (ticketId: number) =>
    [...ticketKeys.comments(), ticketId] as const,
  attachments: () => [...ticketKeys.all, "attachments"] as const,
  attachmentsList: (ticketId: number) =>
    [...ticketKeys.attachments(), ticketId] as const,
  assignments: () => [...ticketKeys.all, "assignments"] as const,
  assignmentsList: (ticketId: number) =>
    [...ticketKeys.assignments(), ticketId] as const,
  departmentEmployeeLookup: (departmentId: number) =>
    [...ticketKeys.all, "department-employee-lookup", departmentId] as const,
  ticketDepartmentLookup: () =>
    [...ticketKeys.all, "ticket-department-lookup"] as const,
  history: () => [...ticketKeys.all, "history"] as const,
  historyList: (ticketId: number) =>
    [...ticketKeys.history(), ticketId] as const,
} as const;
