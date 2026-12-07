export interface ApiResult<T> {
  success: boolean;
  message: string;
  data: T | null;
}

export interface PagedResult<T> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

/**
 * Flat paged envelope for endpoints that return the page itself in `data`
 * and expose pagination metadata alongside it. The metadata is optional
 * because non-paged or failed responses omit it.
 */
export interface PagedApiResult<T> extends ApiResult<T> {
  totalCount?: number;
  pageNumber?: number;
  pageSize?: number;
  totalPages?: number;
}
