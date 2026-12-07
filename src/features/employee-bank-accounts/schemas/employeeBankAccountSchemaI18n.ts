import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function employeeBankAccountSchema(t: TFunction) {
  return z.object({
    bankName: z
      .string()
      .trim()
      .min(1, t("common.required"))
      .max(100, t("common.stringMax", { max: "100" })),

    branchName: z
      .string()
      .trim()
      .max(100, t("common.stringMax", { max: "100" }))
      .optional()
      .or(z.literal("")),

    accountNumber: z
      .string()
      .trim()
      .min(1, t("common.required"))
      .max(50, t("common.stringMax", { max: "50" })),

    iban: z
      .string()
      .trim()
      .max(50, t("common.stringMax", { max: "50" }))
      .optional()
      .or(z.literal("")),

    isPrimary: z.boolean(),

    removeIban: z.boolean(),
  });
}

export type EmployeeBankAccountFormData = z.infer<
  ReturnType<typeof employeeBankAccountSchema>
>;
