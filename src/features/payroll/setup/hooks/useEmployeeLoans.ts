import { useQuery } from "@tanstack/react-query";
import { getEmployeeLoan, getEmployeeLoans } from "../api/employeeLoanApi";
import { employeeLoanKeys } from "../query-keys";
import type { EmployeeLoanFilterDto } from "../types/employeeLoan.types";

export function useEmployeeLoans(filter: EmployeeLoanFilterDto, enabled = true) {
  return useQuery({
    queryKey: employeeLoanKeys.list({
      employeeId: filter.employeeId,
      status: filter.status,
      search: filter.search,
      pageNumber: filter.pageNumber,
      pageSize: filter.pageSize,
    }),
    queryFn: () => getEmployeeLoans(filter),
    enabled,
  });
}

export function useEmployeeLoan(id: number, enabled = true) {
  const isValidId = Number.isFinite(id) && id > 0;
  return useQuery({
    queryKey: employeeLoanKeys.detail(id),
    queryFn: () => getEmployeeLoan(id),
    enabled: enabled && isValidId,
  });
}
