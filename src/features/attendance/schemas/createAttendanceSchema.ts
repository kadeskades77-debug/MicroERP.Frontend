import { z } from "zod";

import {
  AttendanceStatus,
  ShiftNumber,
} from "../types/attendance.types";

type TFunction = (key: string, params?: Record<string, string>) => string;

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const TIME_ONLY = /^([01]\d|2[0-3]):[0-5]\d$/;

const STATUSES: number[] = Object.values(AttendanceStatus);

export interface CreateAttendanceSchedule {
  firstShiftStart: string;
  firstShiftEnd: string;
  secondShiftStart: string | null;
  secondShiftEnd: string | null;
}

type TimeFieldName =
  | "firstShiftCheckIn"
  | "firstShiftCheckOut"
  | "secondShiftCheckIn"
  | "secondShiftCheckOut";

export function createAttendanceSchema(
  t: TFunction,
  schedule: CreateAttendanceSchedule | null,
) {
  return z
    .object({
      employeeId: z
        .number({ message: t("common.required") })
        .int(t("common.required"))
        .min(1, t("common.required")),
      date: z
        .string()
        .min(1, t("common.required"))
        .regex(DATE_ONLY, t("common.required")),
      status: z.union([z.number(), z.literal("")]),
      partialShift: z.union([z.number(), z.literal("")]),
      firstShiftCheckIn: z.string().optional().or(z.literal("")),
      firstShiftCheckOut: z.string().optional().or(z.literal("")),
      secondShiftCheckIn: z.string().optional().or(z.literal("")),
      secondShiftCheckOut: z.string().optional().or(z.literal("")),
      notes: z
        .string()
        .max(500, t("attendance.notesMaxLength"))
        .optional()
        .or(z.literal("")),
    })
    .superRefine((data, ctx) => {
      if (data.status === "" || !STATUSES.includes(data.status)) {
        ctx.addIssue({
          code: "custom",
          path: ["status"],
          message: t("common.required"),
        });
        return;
      }

      const isPresent = data.status === AttendanceStatus.Present;
      const isPartial = data.status === AttendanceStatus.PartialAttendance;

      if (!isPresent && !isPartial) {
        return;
      }

      if (!schedule) {
        ctx.addIssue({
          code: "custom",
          path: ["status"],
          message: t("employee.noWorkSchedule"),
        });
        return;
      }

      const checkFormat = (name: TimeFieldName) => {
        const value = data[name];

        if (value && !TIME_ONLY.test(value)) {
          ctx.addIssue({
            code: "custom",
            path: [name],
            message: t("attendance.timeInvalid"),
          });
          return false;
        }

        return true;
      };

      const validatePair = (
        inName: TimeFieldName,
        outName: TimeFieldName,
        shiftStart: string,
      ) => {
        const checkIn = data[inName];
        const checkOut = data[outName];

        if (!checkIn || !checkOut) {
          ctx.addIssue({
            code: "custom",
            path: [inName],
            message: t("attendance.shiftTimesRequired"),
          });
          return;
        }

        if (!checkFormat(inName) || !checkFormat(outName)) {
          return;
        }

        if (checkIn < shiftStart) {
          ctx.addIssue({
            code: "custom",
            path: [inName],
            message: t("attendance.checkInBeforeShiftStart"),
          });
        }

        if (checkOut <= checkIn) {
          ctx.addIssue({
            code: "custom",
            path: [outName],
            message: t("attendance.checkOutAfterCheckIn"),
          });
        }
      };

      if (isPresent) {
        if (!data.firstShiftCheckIn || !data.firstShiftCheckOut) {
          ctx.addIssue({
            code: "custom",
            path: ["firstShiftCheckIn"],
            message: t("attendance.bothShiftsTimesRequired"),
          });
        } else {
          validatePair(
            "firstShiftCheckIn",
            "firstShiftCheckOut",
            schedule.firstShiftStart,
          );
        }

        if (schedule.secondShiftStart && schedule.secondShiftEnd) {
          if (!data.secondShiftCheckIn || !data.secondShiftCheckOut) {
            ctx.addIssue({
              code: "custom",
              path: ["secondShiftCheckIn"],
              message: t("attendance.bothShiftsTimesRequired"),
            });
          } else {
            validatePair(
              "secondShiftCheckIn",
              "secondShiftCheckOut",
              schedule.secondShiftStart,
            );
          }
        }

        return;
      }

      const partialShift = data.partialShift;

      if (
        partialShift !== ShiftNumber.First &&
        partialShift !== ShiftNumber.Second
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["partialShift"],
          message: t("common.required"),
        });
        return;
      }

      if (partialShift === ShiftNumber.Second) {
        if (!schedule.secondShiftStart || !schedule.secondShiftEnd) {
          ctx.addIssue({
            code: "custom",
            path: ["partialShift"],
            message: t("attendance.shiftUnavailable"),
          });
          return;
        }

        validatePair(
          "secondShiftCheckIn",
          "secondShiftCheckOut",
          schedule.secondShiftStart,
        );
        return;
      }

      validatePair(
        "firstShiftCheckIn",
        "firstShiftCheckOut",
        schedule.firstShiftStart,
      );
    });
}

export type CreateAttendanceFormData = z.infer<
  ReturnType<typeof createAttendanceSchema>
>;
