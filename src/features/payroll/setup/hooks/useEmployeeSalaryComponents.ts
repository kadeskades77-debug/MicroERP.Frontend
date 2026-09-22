import { useQuery } from "@tanstack/react-query";
import { getEmployeeSalaryComponents } from "../api/employeeSalaryComponentApi";
import { employeeSalaryComponentKeys } from "../query-keys";

export function useEmployeeSalaryComponents(employeeId: number) {
  return useQuery({
    queryKey: employeeSalaryComponentKeys.byEmployee(employeeId),
    queryFn: () => getEmployeeSalaryComponents(employeeId),
    enabled: employeeId > 0,
  });
}
