export const AttendanceSeederBlockReason = {
  ConfigurationDisabled: "ConfigurationDisabled",
  MissingDevice: "MissingDevice",
  ConcurrencyConflict: "ConcurrencyConflict",
} as const;

export type AttendanceSeederBlockReason =
  (typeof AttendanceSeederBlockReason)[keyof typeof AttendanceSeederBlockReason];

export interface AttendanceSeederStatusDto {
  runtimeEnabled: boolean;
  isRunning: boolean;
}

export interface AttendanceSeederPreflightDto {
  runtimeEnabled: boolean;
  devicePresent: boolean;
  isRunning: boolean;
  readyToRun: boolean;
  blockReason: AttendanceSeederBlockReason | null;
}
