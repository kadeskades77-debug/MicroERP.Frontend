import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function updateEmployeeDocumentSchema(t: TFunction) {
  return z.object({
    name: z
      .string()
      .min(1, t("common.required"))
      .max(200, t("common.stringMax", { max: "200" }))
      .optional()
      .or(z.literal("")),

    file: z
      .custom<File>((v) => v instanceof File, t("common.fileRequired"))
      .optional(),

    issueDate: z
      .string()
      .max(10, t("common.dateInvalid"))
      .optional()
      .or(z.literal("")),

    expiryDate: z
      .string()
      .max(10, t("common.dateInvalid"))
      .optional()
      .or(z.literal("")),

    notes: z
      .string()
      .max(1000, t("common.stringMax", { max: "1000" }))
      .optional()
      .or(z.literal("")),
  });
}

export type UpdateEmployeeDocumentFormData = z.infer<
  ReturnType<typeof updateEmployeeDocumentSchema>
>;
