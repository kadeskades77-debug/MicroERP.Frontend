import { useQuery } from "@tanstack/react-query";

import { getAuditLogs } from "../../audit/api/auditApi";
import { payrollKeys } from "../query-keys";
import type { AuditLogFilterDto } from "../../audit/types/audit.types";

const PAYROLL_ENTITY_NAMES = [
  "Payroll",
  "PayrollPeriod",
  "PayrollAdjustment",
  "SalaryComponent",
  "EmployeeSalaryComponent",
  "EmployeeLoan",
];

export function usePayrollAuditLogs(filter: Omit<AuditLogFilterDto, "entityName"> & { entityName?: string }, enabled = true) {
  const queryFilter: AuditLogFilterDto = {
    ...filter,
    entityName: filter.entityName || undefined,
  };

  return useQuery({
    queryKey: payrollKeys.auditHistory({
      pageNumber: filter.pageNumber,
      pageSize: filter.pageSize,
      action: filter.action,
      entityName: filter.entityName,
      fromDate: filter.fromDate,
      toDate: filter.toDate,
    }),
    queryFn: () => getAuditLogs(queryFilter),
    enabled,
  });
}

export { PAYROLL_ENTITY_NAMES };
