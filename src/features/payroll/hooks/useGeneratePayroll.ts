import { useMutation, useQueryClient } from "@tanstack/react-query";

import { generatePayroll } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";
import { employeeSalaryComponentKeys } from "../setup/query-keys";

export function useGeneratePayroll() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (periodId: number) => generatePayroll(periodId),
    onSuccess: () => {
      // D5/D6: generating payroll changes every cached figure derived from
      // payroll records (periods, statistics, trends, summaries, reports,
      // payslips, dashboard views), so the payroll root is invalidated and
      // employee salary components refresh alongside it.
      void queryClient.invalidateQueries({ queryKey: payrollKeys.all });
      void queryClient.invalidateQueries({
        queryKey: employeeSalaryComponentKeys.all,
      });
    },
  });
}
