import { useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";

import { permissions, useHasPermission } from "../../../app/authorization";
import { getEmployeeProfilePhoto } from "../api/employeeApi";
import { employeeKeys } from "../query-keys";

function isClientError(error: unknown): boolean {
  if (!isAxiosError(error)) return false;
  const status = error.response?.status;
  return status !== undefined && status >= 400 && status < 500;
}

export function useEmployeeProfilePhoto(id: number) {
  const canView = useHasPermission(permissions.employee.view);

  return useQuery({
    queryKey: employeeKeys.profilePhoto(id),
    queryFn: async (): Promise<Blob | null> => {
      try {
        return await getEmployeeProfilePhoto(id);
      } catch (error) {
        // 404 means the employee has no profile photo yet.
        if (
          isAxiosError(error) &&
          error.response?.status === 404
        ) {
          return null;
        }
        throw error;
      }
    },
    enabled: id > 0 && canView,
    retry: (failureCount, error) => {
      if (isClientError(error)) return false;
      return failureCount < 1;
    },
  });
}
