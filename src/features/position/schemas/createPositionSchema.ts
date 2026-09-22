import { z } from "zod";

import { PositionAssignmentType } from "../types/position.types";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function createPositionSchema(t: TFunction) {
  return z.object({
    code: z
      .string()
      .min(1, t("common.required"))
      .max(50, t("common.stringMax", { max: "50" })),
    nameAr: z
      .string()
      .min(1, t("common.required"))
      .max(150, t("common.stringMax", { max: "150" })),
    nameEn: z
      .string()
      .min(1, t("common.required"))
      .max(150, t("common.stringMax", { max: "150" })),
    assignmentType: z.nativeEnum(PositionAssignmentType, {
      errorMap: () => ({ message: t("common.required") }),
    }),
    description: z
      .string()
      .max(500, t("common.stringMax", { max: "500" }))
      .optional()
      .or(z.literal("")),
  });
}

export type CreatePositionFormData = z.infer<
  ReturnType<typeof createPositionSchema>
>;
