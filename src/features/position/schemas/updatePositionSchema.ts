import { z } from "zod";

import { PositionAssignmentType } from "../types/position.types";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function updatePositionSchema(t: TFunction) {
  return z.object({
    code: z
      .string()
      .max(50, t("common.stringMax", { max: "50" }))
      .optional()
      .or(z.literal("")),
    nameAr: z
      .string()
      .max(150, t("common.stringMax", { max: "150" }))
      .optional()
      .or(z.literal("")),
    nameEn: z
      .string()
      .max(150, t("common.stringMax", { max: "150" }))
      .optional()
      .or(z.literal("")),
    assignmentType: z.nativeEnum(PositionAssignmentType).optional(),
    description: z
      .string()
      .max(500, t("common.stringMax", { max: "500" }))
      .optional()
      .or(z.literal("")),
  });
}

export type UpdatePositionFormData = z.infer<
  ReturnType<typeof updatePositionSchema>
>;
