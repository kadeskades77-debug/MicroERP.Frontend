import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  CreateEmployeeDocumentDto,
  EmployeeDocumentDashboardDto,
  EmployeeDocumentDto,
  UpdateEmployeeDocumentDto,
} from "../types/employeeDocument.types";

export async function getEmployeeDocuments(
  employeeId: number,
): Promise<ApiResult<EmployeeDocumentDto[]>> {
  const response = await apiClient.get<
    ApiResult<EmployeeDocumentDto[]>
  >(`/employees/${employeeId}/documents`);
  return response.data;
}

export async function getEmployeeDocumentById(
  employeeId: number,
  id: number,
): Promise<ApiResult<EmployeeDocumentDto>> {
  const response = await apiClient.get<
    ApiResult<EmployeeDocumentDto>
  >(`/employees/${employeeId}/documents/${id}`);
  return response.data;
}

export async function downloadEmployeeDocument(
  employeeId: number,
  id: number,
): Promise<Blob> {
  const response = await apiClient.get(
    `/employees/${employeeId}/documents/${id}/download`,
    { responseType: "blob" },
  );
  return response.data;
}

export async function createEmployeeDocument(
  employeeId: number,
  request: CreateEmployeeDocumentDto,
): Promise<ApiResult<EmployeeDocumentDto>> {
  const formData = new FormData();
  formData.append("Name", request.name);
  formData.append("File", request.file);

  if (request.issueDate != null) {
    formData.append("IssueDate", request.issueDate);
  }

  if (request.expiryDate != null) {
    formData.append("ExpiryDate", request.expiryDate);
  }

  if (request.notes != null) {
    formData.append("Notes", request.notes);
  }

  const response = await apiClient.post<
    ApiResult<EmployeeDocumentDto>
  >(`/employees/${employeeId}/documents`, formData);

  return response.data;
}

export async function updateEmployeeDocument(
  employeeId: number,
  id: number,
  request: UpdateEmployeeDocumentDto,
): Promise<ApiResult<EmployeeDocumentDto>> {
  const formData = new FormData();

  if (request.name != null) {
    formData.append("Name", request.name);
  }

  if (request.file != null) {
    formData.append("File", request.file);
  }

  if (request.issueDate != null) {
    formData.append("IssueDate", request.issueDate);
  }

  if (request.expiryDate != null) {
    formData.append("ExpiryDate", request.expiryDate);
  }

  if (request.notes != null) {
    formData.append("Notes", request.notes);
  }

  const response = await apiClient.put<
    ApiResult<EmployeeDocumentDto>
  >(`/employees/${employeeId}/documents/${id}`, formData);

  return response.data;
}

export async function deleteEmployeeDocument(
  employeeId: number,
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(
    `/employees/${employeeId}/documents/${id}`,
  );
  return response.data;
}

export async function getEmployeeDocumentDashboard(): Promise<
  ApiResult<EmployeeDocumentDashboardDto>
> {
  const response = await apiClient.get<
    ApiResult<EmployeeDocumentDashboardDto>
  >("/employee-documents/dashboard");
  return response.data;
}
