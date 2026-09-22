import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function createHolidaySchema(t: TFunction) {
  return z
    .object({
      name: z
        .string()
        .min(1, t("common.required"))
        .max(200, t("common.stringMax", { max: "200" })),
      startDate: z.string().min(1, t("common.required")),
      endDate: z.string().min(1, t("common.required")),
      type: z.union([z.literal(1), z.literal(2), z.literal(3)]),
      isRecurring: z.boolean(),
      notes: z
        .string()
        .max(1000, t("common.stringMax", { max: "1000" }))
        .optional(),
    })
    .refine((data) => data.startDate <= data.endDate, {
      message: t("holiday.dateRangeInvalid"),
      path: ["endDate"],
    });
}

export type CreateHolidayFormData = z.infer<
  ReturnType<typeof createHolidaySchema>
>;

export function updateHolidaySchema(t: TFunction) {
  return z
    .object({
      name: z
        .string()
        .min(1, t("common.required"))
        .max(200, t("common.stringMax", { max: "200" }))
        .optional(),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
      type: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
      isRecurring: z.boolean().optional(),
      notes: z
        .string()
        .max(1000, t("common.stringMax", { max: "1000" }))
        .optional(),
    })
    .refine(
      (data) => {
        if (data.startDate && data.endDate) {
          return data.startDate <= data.endDate;
        }
        return true;
      },
      {
        message: t("holiday.dateRangeInvalid"),
        path: ["endDate"],
      },
    );
}

export type UpdateHolidayFormData = z.infer<
  ReturnType<typeof updateHolidaySchema>
>;
