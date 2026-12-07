import { useQuery } from "@tanstack/react-query";

import { getAttendanceSeederPreflight } from "../api/attendanceSeederStatusApi";
import { attendanceSeederKeys } from "../query-keys";

/**
 * User-triggered preflight check. The query starts `enabled: false` so it
 * never fetches on mount; the panel calls `refetch()` from the
 * "Check readiness" button. State map for consumers:
 *
 *   idle     → `isPending && !isFetching` (never checked yet)
 *   checking → `isFetching` (a check is in flight)
 *   error    → `isError`
 *   success  → `isSuccess` (envelope still needs `success`/`data` inspection)
 */
export function useAttendanceSeederPreflight() {
  return useQuery({
    queryKey: attendanceSeederKeys.preflight(),
    queryFn: () => getAttendanceSeederPreflight(),
    enabled: false,
  });
}
