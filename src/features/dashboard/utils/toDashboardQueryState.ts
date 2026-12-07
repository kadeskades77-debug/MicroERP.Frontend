import type { DashboardQueryState } from "../types/dashboard.types";

interface QueryStateSource {
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch?: () => void;
}

export function toDashboardQueryState<T>(
  query: QueryStateSource,
  data: T,
  isEmpty: boolean,
): DashboardQueryState<T> {
  return {
    data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    isEmpty,
    refetch: query.refetch,
  };
}
