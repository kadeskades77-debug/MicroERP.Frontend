export const employeeDocumentKeys = {
  all: (employeeId: number) =>
    ["employeeDocuments", employeeId] as const,
  lists: (employeeId: number) =>
    [...employeeDocumentKeys.all(employeeId), "list"] as const,
  details: (employeeId: number) =>
    [...employeeDocumentKeys.all(employeeId), "detail"] as const,
  detail: (employeeId: number, id: number) =>
    [...employeeDocumentKeys.details(employeeId), id] as const,
  dashboard: ["employeeDocuments", "dashboard"] as const,
} as const;
