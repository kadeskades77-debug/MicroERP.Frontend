import { useMutation, useQueryClient } from "@tanstack/react-query";

import { reopenPayrollPeriod } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";
import { employeeSalaryComponentKeys } from "../setup/query-keys";

export function useReopenPayrollPeriod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (periodId: number) => reopenPayrollPeriod(periodId),
    onSuccess: () => {
      // D5/D6: reopening was missing statistics/trend invalidation before;
      // the payroll root now covers periods, statistics, trends, summaries,
      // reports and payslips, with employee salary components refreshed too.
      void queryClient.invalidateQueries({ queryKey: payrollKeys.all });
      void queryClient.invalidateQueries({
        queryKey: employeeSalaryComponentKeys.all,
      });
    },
  });
}
