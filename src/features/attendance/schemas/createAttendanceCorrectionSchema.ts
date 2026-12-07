import { z } from "zod";

import { ShiftNumber } from "../types/attendance.types";

type TFunction = (key: string, params?: Record<string, string>) => string;

const TIME_ONLY = /^([01]\d|2[0-3]):[0-5]\d$/;

const MINUTES_PER_DAY = 24 * 60;

export interface CorrectionSchedule {
  firstShiftStart: string;
  firstShiftEnd: string;
  secondShiftStart: string | null;
  secondShiftEnd: string | null;
}

const toMinutes = (value: string): number => {
  const [hours, minutes] = value.split(":");
  return Number(hours) * 60 + Number(minutes);
};

const overlapsShift = (
  intervalStart: number,
  intervalEnd: number,
  shiftStart: number,
  shiftEnd: number,
): boolean => intervalStart < shiftEnd && intervalEnd > shiftStart;

export function createAttendanceCorrectionSchema(
  t: TFunction,
  schedule: CorrectionSchedule | null,
) {
  return z
    .object({
      date: z.string().min(1, t("common.required")),
      attendanceRecordId: z
        .number()
        .min(1, t("attendance.correctionRecordRequired")),
      newCheckIn: z
        .string()
        .max(10, t("common.stringMax", { max: "10" }))
        .optional()
        .or(z.literal("")),
      newCheckOut: z
        .string()
        .max(10, t("common.stringMax", { max: "10" }))
        .optional()
        .or(z.literal("")),
      shiftNumber: z.nativeEnum(ShiftNumber, {
        message: t("common.required"),
      }),
      newStatus: z.union([z.number(), z.literal("")]),
      reason: z
        .string()
        .trim()
        .min(1, t("common.required"))
        .max(500, t("common.stringMax", { max: "500" })),
    })
    .superRefine((data, ctx) => {
      if (
        !(
          Boolean(data.newCheckIn) ||
          Boolean(data.newCheckOut) ||
          data.newStatus !== ""
        )
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["newCheckIn"],
          message: t("attendance.correctionChangeRequired"),
        });
      }

      const timeFields = ["newCheckIn", "newCheckOut"] as const;

      let formatValid = true;

      for (const field of timeFields) {
        const value = data[field];

        if (value && !TIME_ONLY.test(value)) {
          ctx.addIssue({
            code: "custom",
            path: [field],
            message: t("attendance.timeInvalid"),
          });
          formatValid = false;
        }
      }

      if (!formatValid) {
        return;
      }

      if (
        !data.newCheckIn &&
        !data.newCheckOut &&
        data.newStatus !== ""
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["newCheckIn"],
          message: t("attendance.correctionStatusOnly"),
        });
        return;
      }

      const isAdditionalTime = data.shiftNumber === ShiftNumber.None;

      if (!isAdditionalTime && (!data.newCheckIn || !data.newCheckOut)) {
        ctx.addIssue({
          code: "custom",
          path: [data.newCheckIn ? "newCheckOut" : "newCheckIn"],
          message: t("attendance.shiftTimesRequired"),
        });
        return;
      }

      if (!data.newCheckIn && !data.newCheckOut) {
        return;
      }

      if (
        data.shiftNumber === ShiftNumber.First ||
        data.shiftNumber === ShiftNumber.Second
      ) {
        if (schedule) {
          const isSecond = data.shiftNumber === ShiftNumber.Second;
          const shiftStart = isSecond
            ? schedule.secondShiftStart
            : schedule.firstShiftStart;
          const shiftEnd = isSecond
            ? schedule.secondShiftEnd
            : schedule.firstShiftEnd;

          if (!shiftStart || !shiftEnd) {
            ctx.addIssue({
              code: "custom",
              path: ["shiftNumber"],
              message: t("attendance.shiftUnavailable"),
            });
            return;
          }

          const shiftStartMinutes = toMinutes(shiftStart);
          const shiftEndMinutes = toMinutes(shiftEnd);

          if (shiftEndMinutes <= shiftStartMinutes) {
            let windowValid = true;

            for (const field of timeFields) {
              const value = data[field];

              if (!value) {
                continue;
              }

              const minutes = toMinutes(value);

              if (
                minutes < shiftStartMinutes &&
                minutes > shiftEndMinutes
              ) {
                ctx.addIssue({
                  code: "custom",
                  path: [field],
                  message: t("attendance.correctionTimeOutsideShift"),
                });
                windowValid = false;
              }
            }

            if (windowValid) {
              const overnightCheckIn = data.newCheckIn
                ? toMinutes(data.newCheckIn)
                : null;
              const overnightCheckOut = data.newCheckOut
                ? toMinutes(data.newCheckOut)
                : null;

              if (
                overnightCheckIn !== null &&
                overnightCheckOut !== null
              ) {
                const checkInOffset =
                  (overnightCheckIn -
                    shiftStartMinutes +
                    MINUTES_PER_DAY) %
                  MINUTES_PER_DAY;
                const checkOutOffset =
                  (overnightCheckOut -
                    shiftStartMinutes +
                    MINUTES_PER_DAY) %
                  MINUTES_PER_DAY;

                if (checkOutOffset <= checkInOffset) {
                  ctx.addIssue({
                    code: "custom",
                    path: ["newCheckOut"],
                    message: t("attendance.checkOutAfterCheckIn"),
                  });
                }
              }
            }

            return;
          }

          for (const field of timeFields) {
            const value = data[field];

            if (!value) {
              continue;
            }

            const minutes = toMinutes(value);

            if (minutes < shiftStartMinutes || minutes > shiftEndMinutes) {
              ctx.addIssue({
                code: "custom",
                path: [field],
                message: t("attendance.correctionTimeOutsideShift"),
              });
            }
          }
        }

        const checkInMinutes = data.newCheckIn
          ? toMinutes(data.newCheckIn)
          : null;
        const checkOutMinutes = data.newCheckOut
          ? toMinutes(data.newCheckOut)
          : null;

        if (
          checkInMinutes !== null &&
          checkOutMinutes !== null &&
          checkOutMinutes <= checkInMinutes
        ) {
          ctx.addIssue({
            code: "custom",
            path: ["newCheckOut"],
            message: t("attendance.checkOutAfterCheckIn"),
          });
        }

        return;
      }

      if (isAdditionalTime) {
        const additionalCheckIn = data.newCheckIn
          ? toMinutes(data.newCheckIn)
          : null;
        const additionalCheckOut = data.newCheckOut
          ? toMinutes(data.newCheckOut)
          : null;

        if (
          additionalCheckIn !== null &&
          additionalCheckOut !== null &&
          additionalCheckOut < additionalCheckIn
        ) {
          ctx.addIssue({
            code: "custom",
            path: ["newCheckOut"],
            message: t("attendance.checkOutAfterCheckIn"),
          });
          return;
        }
      }

      if (!schedule) {
        return;
      }

      const checkInMinutes = data.newCheckIn
        ? toMinutes(data.newCheckIn)
        : null;
      const checkOutMinutes = data.newCheckOut
        ? toMinutes(data.newCheckOut)
        : null;

      const intervalStart = checkInMinutes ?? checkOutMinutes;
      const intervalEnd = checkOutMinutes ?? checkInMinutes;

      if (intervalStart === null || intervalEnd === null) {
        return;
      }

      const shifts: Array<[string, string]> = [
        [schedule.firstShiftStart, schedule.firstShiftEnd],
      ];

      if (schedule.secondShiftStart && schedule.secondShiftEnd) {
        shifts.push([schedule.secondShiftStart, schedule.secondShiftEnd]);
      }

      for (const [shiftStart, shiftEnd] of shifts) {
        let shiftEndMinutes = toMinutes(shiftEnd);
        const shiftStartMinutes = toMinutes(shiftStart);

        if (shiftEndMinutes <= shiftStartMinutes) {
          shiftEndMinutes += MINUTES_PER_DAY;
        }

        if (
          overlapsShift(
            intervalStart,
            intervalEnd,
            shiftStartMinutes,
            shiftEndMinutes,
          )
        ) {
          ctx.addIssue({
            code: "custom",
            path: [data.newCheckIn ? "newCheckIn" : "newCheckOut"],
            message: t("attendance.correctionOvertimeOverlap"),
          });
          return;
        }
      }
    });
}

export type CreateAttendanceCorrectionFormData = z.infer<
  ReturnType<typeof createAttendanceCorrectionSchema>
>;
