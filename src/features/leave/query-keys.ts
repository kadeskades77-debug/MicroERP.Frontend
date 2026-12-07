export const leaveKeys = {
  all: ["leave"] as const,
  lists: () => [...leaveKeys.all, "list"] as const,
  list: (employeeId: number) =>
    [...leaveKeys.lists(), employeeId] as const,
  details: () => [...leaveKeys.all, "detail"] as const,
  detail: (id: number) => [...leaveKeys.details(), id] as const,
  summary: (filter: {
    year?: number;
    employeeId?: number;
    departmentId?: number;
  }) => [...leaveKeys.all, "summary", filter] as const,
  balanceSummary: (filter: {
    year?: number;
    employeeId?: number;
    departmentId?: number;
  }) => [...leaveKeys.all, "balanceSummary", filter] as const,
  balanceReports: (filter: {
    year?: number;
    employeeId?: number;
    departmentId?: number;
    leaveType?: number;
  }) => [...leaveKeys.all, "balanceReports", filter] as const,
  employeeBalances: (employeeId: number, year?: number) =>
    year === undefined
      ? ([...leaveKeys.all, "employeeBalances", employeeId] as const)
      : ([...leaveKeys.all, "employeeBalances", employeeId, year] as const),
  employeeBalance: (employeeId: number, year: number) =>
    [...leaveKeys.all, "employeeBalance", employeeId, year] as const,
  myEmployee: () => [...leaveKeys.all, "myEmployee"] as const,
  myBalance: (year: number) =>
    [...leaveKeys.all, "myBalance", year] as const,
  reports: (filter: {
    year?: number;
    month?: number;
    employeeId?: number;
    departmentId?: number;
  }) => [...leaveKeys.all, "reports", filter] as const,
  specialLeaves: () => [...leaveKeys.all, "specialLeaves"] as const,
  specialLeave: (id: number) =>
    [...leaveKeys.all, "specialLeave", id] as const,
  specialLeaveReports: (filter: {
    year?: number;
    employeeId?: number;
    departmentId?: number;
    type?: number;
    status?: number;
  }) => [...leaveKeys.all, "specialLeaveReports", filter] as const,
  specialLeaveSummary: (filter: {
    year?: number;
    employeeId?: number;
    departmentId?: number;
    type?: number;
    status?: number;
  }) => [...leaveKeys.all, "specialLeaveSummary", filter] as const,
  leaveAttachments: (leaveId: number) =>
    [...leaveKeys.all, "leaveAttachments", leaveId] as const,
  leaveAttachment: (leaveId: number, attachmentId: number) =>
    [...leaveKeys.leaveAttachments(leaveId), attachmentId] as const,
  specialLeaveAttachments: (leaveId: number) =>
    [...leaveKeys.all, "specialLeaveAttachments", leaveId] as const,
  specialLeaveAttachment: (
    leaveId: number,
    attachmentId: number,
  ) => [...leaveKeys.specialLeaveAttachments(leaveId), attachmentId] as const,
  policies: {
    all: () => [...leaveKeys.all, "policies", "all"] as const,
    detail: (id: number) => [...leaveKeys.all, "policies", "detail", id] as const,
  },
  carryForwards: (filter: {
    statusId?: number;
    sourceYear?: number;
    employeeId?: number;
  }) => [...leaveKeys.all, "carryForwards", filter] as const,
  carryForward: (id: number) =>
    [...leaveKeys.all, "carryForward", id] as const,
} as const;
