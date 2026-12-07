import { useQuery } from "@tanstack/react-query";

import {
  permissions,
  useHasPermission,
} from "../../../app/authorization";
import { getEmployeeBankAccounts } from "../api/employeeBankAccountApi";
import { employeeBankAccountKeys } from "../query-keys";

export function useEmployeeBankAccounts(employeeId: number) {
  const canView = useHasPermission(
    permissions.employeeBankAccount.view,
  );

  return useQuery({
    queryKey: employeeBankAccountKeys.lists(employeeId),
    queryFn: () => getEmployeeBankAccounts(employeeId),
    enabled: employeeId > 0 && canView,
  });
}
