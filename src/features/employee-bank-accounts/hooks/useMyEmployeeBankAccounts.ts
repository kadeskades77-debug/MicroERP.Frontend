import { useQuery } from "@tanstack/react-query";

import {
  permissions,
  useHasPermission,
} from "../../../app/authorization";
import { getMyBankAccounts } from "../api/employeeBankAccountApi";
import { employeeBankAccountKeys } from "../query-keys";

export function useMyEmployeeBankAccounts() {
  const canView = useHasPermission(
    permissions.employeeBankAccount.my,
  );

  return useQuery({
    queryKey: employeeBankAccountKeys.my,
    queryFn: getMyBankAccounts,
    enabled: canView,
  });
}
