import { z } from "zod";

type TFunction = (key: string, params?: Record<string, string>) => string;

export function salarySchema(t: TFunction) {
  return z.object({
    salary: z
      .number({ message: t("common.required") })
      .positive(t("common.numberPositive")),
  });
}

export type SalaryFormData = z.infer<ReturnType<typeof salarySchema>>;
