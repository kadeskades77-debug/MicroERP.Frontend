import { useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";

import { permissions, useHasPermission } from "../../../app/authorization";
import { getTicketCategories } from "../api/ticketCategoryApi";
import { ticketKeys } from "../query-keys";

interface UseTicketCategoriesOptions {
  enabled?: boolean;
}

function isClientError(error: unknown): boolean {
  if (!isAxiosError(error)) return false;
  const status = error.response?.status;
  return status !== undefined && status >= 400 && status < 500;
}

export function useTicketCategories(
  options?: UseTicketCategoriesOptions,
) {
  const canViewCategories = useHasPermission(
    permissions.ticket.categoryView,
  );

  return useQuery({
    queryKey: ticketKeys.categories(),
    queryFn: getTicketCategories,
    enabled: canViewCategories && (options?.enabled ?? true),
    retry: (failureCount, error) => {
      if (isClientError(error)) return false;
      return failureCount < 1;
    },
  });
}
