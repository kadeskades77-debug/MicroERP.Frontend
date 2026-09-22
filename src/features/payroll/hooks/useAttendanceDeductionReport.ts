import { useQuery } from "@tanstack/react-query";

import { getAttendanceDeductionReport } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";
import type { AttendanceDeductionReportFilterDto } from "../types/payroll.types";

export function useAttendanceDeductionReport(filter: AttendanceDeductionReportFilterDto) {
  return useQuery({
    queryKey: payrollKeys.attendanceDeductionsReport(filter),
    queryFn: () => getAttendanceDeductionReport(filter),
    enabled: filter.payrollPeriodId > 0,
  });
}
