import { useQuery } from "@tanstack/react-query";
import { getEmployeeLoans } from "../api/employeeLoanApi";
import { employeeLoanKeys } from "../query-keys";
import type { EmployeeLoanFilterDto } from "../types/employeeLoan.types";

export function useEmployeeLoans(filter: EmployeeLoanFilterDto) {
  return useQuery({
    queryKey: employeeLoanKeys.list({
      employeeId: filter.employeeId,
      status: filter.status,
      search: filter.search,
      pageNumber: filter.pageNumber,
      pageSize: filter.pageSize,
    }),
    queryFn: () => getEmployeeLoans(filter),
  });
}
