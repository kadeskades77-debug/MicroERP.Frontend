export interface AuditHistoryLogDto {
  id: number;
  userId: string | null;
  userName: string | null;
  action: string;
  entityName: string;
  entityId: string | null;
  createdOn: string;
}

export interface AuditHistoryLogDetailsDto {
  id: number;
  userId: string | null;
  userName: string | null;
  action: string;
  entityName: string;
  entityId: string | null;
  oldValues: string | null;
  newValues: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdOn: string;
}

export interface AuditHistoryFilterDto {
  userId?: string;
  action?: string;
  entityName?: string;
  entityId?: string;
  fromDate?: string;
  toDate?: string;
  pageNumber: number;
  pageSize: number;
}
