import { useQuery } from "@tanstack/react-query";
import { getSalaryComponents } from "../api/salaryComponentApi";
import { salaryComponentKeys } from "../query-keys";

export function useSalaryComponents(enabled = true) {
  return useQuery({
    queryKey: salaryComponentKeys.lists(),
    queryFn: getSalaryComponents,
    enabled,
  });
}
