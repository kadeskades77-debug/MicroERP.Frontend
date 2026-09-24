export interface PageFilter {
  search?: string;
  pageNumber: number;
  pageSize: number;
}

export interface RecruitmentPagedResult<T> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}
