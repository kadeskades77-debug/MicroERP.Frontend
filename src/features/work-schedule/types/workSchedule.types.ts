export interface WorkScheduleDto {
  id: number;
  name: string;
  firstShiftStart: string;
  firstShiftEnd: string;
  secondShiftStart: string | null;
  secondShiftEnd: string | null;
  lateGraceMinutes: number;
  earlyLeaveGraceMinutes: number;
  minimumWorkMinutes: number;
  isDefault: boolean;
  employeeCount: number;
}

export interface CreateWorkScheduleDto {
  name: string;
  firstShiftStart: string;
  firstShiftEnd: string;
  secondShiftStart?: string;
  secondShiftEnd?: string;
  lateGraceMinutes: number;
  earlyLeaveGraceMinutes: number;
  minimumWorkMinutes: number;
  isDefault: boolean;
}

export interface UpdateWorkScheduleDto {
  name?: string;
  firstShiftStart?: string;
  firstShiftEnd?: string;
  secondShiftStart?: string;
  secondShiftEnd?: string;
  lateGraceMinutes?: number;
  earlyLeaveGraceMinutes?: number;
  minimumWorkMinutes?: number;
  isDefault?: boolean;
}

export interface WorkScheduleFilterDto {
  name?: string;
  isDefault?: boolean;
}
