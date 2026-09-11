import type { ApiResult } from "../../../services/api/types";

export interface EmployeeDocumentDto {
  id: number;
  employeeId: number;
  name: string;
  fileName: string;
  contentType: string;
  fileSize: number;
  filePath: string;
  issueDate: string | null;
  expiryDate: string | null;
  notes: string | null;
}

export interface CreateEmployeeDocumentDto {
  name: string;
  file: File;
  issueDate?: string | null;
  expiryDate?: string | null;
  notes?: string | null;
}

export interface UpdateEmployeeDocumentDto {
  name?: string | null;
  file?: File | null;
  issueDate?: string | null;
  expiryDate?: string | null;
  notes?: string | null;
}

export type EmployeeDocumentListResponse =
  ApiResult<EmployeeDocumentDto[]>;
export type EmployeeDocumentDetailsResponse =
  ApiResult<EmployeeDocumentDto>;

export interface EmployeeDocumentDashboardDto {
  totalDocuments: number;
  expiredDocuments: number;
  expiringSoonDocuments: number;
  validDocuments: number;
  noExpiryDocuments: number;
  attentionList: EmployeeDocumentAttentionItem[];
}

export interface EmployeeDocumentAttentionItem {
  id: number;
  employeeId: number;
  employeeName: string;
  documentName: string;
  expiryDate: string | null;
  expirationStatus: string;
}
