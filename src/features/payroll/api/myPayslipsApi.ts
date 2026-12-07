import { apiClient } from "../../../services/api/apiClient";

import type { MyPayslipDto, MyPayslipListItemDto } from "../types/myPayslip.types";

export async function getMyPayslips(): Promise<MyPayslipListItemDto[]> {
  const { data } = await apiClient.get<MyPayslipListItemDto[]>(
    "/my-employee/payslips",
  );
  return data;
}

export async function getMyPayslip(payrollId: number): Promise<MyPayslipDto> {
  const { data } = await apiClient.get<MyPayslipDto>(
    `/my-employee/payslips/${payrollId}`,
  );
  return data;
}

export async function exportMyPayslipPdf(payrollId: number): Promise<Blob> {
  const { data } = await apiClient.get<Blob>(
    `/my-employee/payslips/${payrollId}/pdf`,
    { responseType: "blob" },
  );
  return data;
}
