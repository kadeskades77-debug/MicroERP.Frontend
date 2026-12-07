import { useMutation } from "@tanstack/react-query";

import { runAttendanceSeeder } from "../api/attendanceSeederApi";

export function useRunAttendanceSeeder() {
  return useMutation({
    mutationFn: () => runAttendanceSeeder(),
  });
}
