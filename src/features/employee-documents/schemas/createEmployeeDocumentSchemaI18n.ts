import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function createEmployeeDocumentSchema(t: TFunction) {
  return z.object({
    name: z
      .string()
      .min(1, t("common.required"))
      .max(200, t("common.stringMax", { max: "200" })),

    file: z
      .custom<File>((v) => v instanceof File, t("employeeDocuments.fileRequired"))
      .refine((f) => f.size > 0, t("employeeDocuments.fileRequired")),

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

export type CreateEmployeeDocumentFormData = z.infer<
  ReturnType<typeof createEmployeeDocumentSchema>
>;
