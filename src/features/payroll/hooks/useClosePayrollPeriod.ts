import { useMutation, useQueryClient } from "@tanstack/react-query";

import { closePayrollPeriod } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";
import { employeeSalaryComponentKeys } from "../setup/query-keys";

export function useClosePayrollPeriod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (periodId: number) => closePayrollPeriod(periodId),
    onSuccess: () => {
      // D5/D6: closing a period changes which period the Dashboard/Overview
      // select (D1) and alters every payroll-derived cache (statistics,
      // trends, summaries, reports, payslips), so the payroll root and
      // employee salary components are invalidated together.
      void queryClient.invalidateQueries({ queryKey: payrollKeys.all });
      void queryClient.invalidateQueries({
        queryKey: employeeSalaryComponentKeys.all,
      });
    },
  });
}
