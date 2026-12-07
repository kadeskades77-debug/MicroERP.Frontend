import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";

/**
 * Mirrors the backend `LeaveAttachmentDto`.
 *
 * The backend currently returns `id`, `fileName`, `filePath`,
 * `employeeLeaveId`, `employeeSpecialLeaveId`, `category` and `createdOn`.
 * The extra metadata fields are optional legacy/forward-compatible values:
 * the API does not guarantee them, so the UI must never assume they exist.
 */
export interface LeaveAttachmentDto {
  id: number;
  fileName: string;
  filePath?: string | null;
  employeeLeaveId?: number | null;
  employeeSpecialLeaveId?: number | null;
  category?: string | number | null;
  createdOn?: string | null;

  /** Optional metadata; not returned by the current backend. */
  name?: string | null;
  contentType?: string | null;
  fileSize?: number | null;
  /** Legacy alias for `createdOn`, accepted for compatibility. */
  uploadDate?: string | null;
}

export interface CreateLeaveAttachmentDto {
  name: string;
  file: File;
}

export async function getLeaveAttachments(
  leaveId: number,
): Promise<ApiResult<LeaveAttachmentDto[]>> {
  const { data } = await apiClient.get<ApiResult<LeaveAttachmentDto[]>>(
    `/LeaveAttachments/employee-leave/${leaveId}`,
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
    `/LeaveAttachments/employee-leave/${leaveId}`,
    formData,
  );

  return data;
}

export async function deleteLeaveAttachment(
  attachmentId: number,
): Promise<ApiResult<null>> {
  const { data } = await apiClient.delete<ApiResult<null>>(
    `/LeaveAttachments/employee-leave/${attachmentId}`,
  );
  return data;
}

export async function downloadLeaveAttachment(
  attachmentId: number,
): Promise<ApiResult<Blob>> {
  const { data } = await apiClient.get<
    ApiResult<Blob>
  >(`/LeaveAttachments/${attachmentId}/download`, {
    responseType: "blob",
  });
  return data;
}

/**
 * Special Leave attachments use the same backend DTO as regular leave
 * attachments; keep the alias so call sites stay type-safe.
 */
export type SpecialLeaveAttachmentDto = LeaveAttachmentDto;

export interface CreateSpecialLeaveAttachmentDto {
  name: string;
  file: File;
}

export async function getSpecialLeaveAttachments(
  leaveId: number,
): Promise<ApiResult<SpecialLeaveAttachmentDto[]>> {
  const { data } = await apiClient.get<ApiResult<SpecialLeaveAttachmentDto[]>>(
    `/LeaveAttachments/special-leave/${leaveId}`,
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
    `/LeaveAttachments/special-leave/${leaveId}`,
    formData,
  );

  return data;
}

export async function deleteSpecialLeaveAttachment(
  attachmentId: number,
): Promise<ApiResult<null>> {
  const { data } = await apiClient.delete<ApiResult<null>>(
    `/LeaveAttachments/special-leave/${attachmentId}`,
  );
  return data;
}

export async function downloadSpecialLeaveAttachment(
  attachmentId: number,
): Promise<ApiResult<Blob>> {
  const { data } = await apiClient.get<
    ApiResult<Blob>
  >(`/LeaveAttachments/special-leave/${attachmentId}/download`, {
    responseType: "blob",
  });
  return data;
}