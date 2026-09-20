import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";

export interface LeaveAttachmentDto {
  id: number;
  name: string;
  fileName: string;
  contentType: string;
  fileSize: number;
  uploadDate: string;
}

export interface CreateLeaveAttachmentDto {
  name: string;
  file: File;
}

export async function getLeaveAttachments(
  leaveId: number,
): Promise<ApiResult<LeaveAttachmentDto[]>> {
  const { data } = await apiClient.get<ApiResult<LeaveAttachmentDto[]>>(
    `/api/LeaveAttachments/employee-leave/${leaveId}`,
  );
  return data;
}

export async function createLeaveAttachment(
  leaveId: number,
  file: File,
): Promise<ApiResult<LeaveAttachmentDto>> {
  const formData = new FormData();
  formData.append("name", file.name);
  formData.append("file", file);

  const { data } = await apiClient.post<ApiResult<LeaveAttachmentDto>>(
    `/api/LeaveAttachments/employee-leave/${leaveId}`,
    formData,
  );

  return data;
}

export async function deleteLeaveAttachment(
  attachmentId: number,
): Promise<ApiResult<null>> {
  const { data } = await apiClient.delete<ApiResult<null>>(
    `/api/LeaveAttachments/employee-leave/${attachmentId}`,
  );
  return data;
}

export async function downloadLeaveAttachment(
  attachmentId: number,
): Promise<ApiResult<Blob>> {
  const { data } = await apiClient.get<
    ApiResult<Blob>
  >(`/api/LeaveAttachments/${attachmentId}/download`, {
    responseType: "blob",
  });
  return data;
}

export interface SpecialLeaveAttachmentDto {
  id: number;
  name: string;
  fileName: string;
  contentType: string;
  fileSize: number;
  uploadDate: string;
}

export interface CreateSpecialLeaveAttachmentDto {
  name: string;
  file: File;
}

export async function getSpecialLeaveAttachments(
  leaveId: number,
): Promise<ApiResult<SpecialLeaveAttachmentDto[]>> {
  const { data } = await apiClient.get<ApiResult<SpecialLeaveAttachmentDto[]>>(
    `/api/LeaveAttachments/special-leave/${leaveId}`,
  );
  return data;
}

export async function createSpecialLeaveAttachment(
  leaveId: number,
  file: File,
): Promise<ApiResult<SpecialLeaveAttachmentDto>> {
  const formData = new FormData();
  formData.append("name", file.name);
  formData.append("file", file);

  const { data } = await apiClient.post<ApiResult<SpecialLeaveAttachmentDto>>(
    `/api/LeaveAttachments/special-leave/${leaveId}`,
    formData,
  );

  return data;
}

export async function deleteSpecialLeaveAttachment(
  attachmentId: number,
): Promise<ApiResult<null>> {
  const { data } = await apiClient.delete<ApiResult<null>>(
    `/api/LeaveAttachments/special-leave/${attachmentId}`,
  );
  return data;
}

export async function downloadSpecialLeaveAttachment(
  attachmentId: number,
): Promise<ApiResult<Blob>> {
  const { data } = await apiClient.get<
    ApiResult<Blob>
  >(`/api/LeaveAttachments/special-leave/${attachmentId}/download`, {
    responseType: "blob",
  });
  return data;
}