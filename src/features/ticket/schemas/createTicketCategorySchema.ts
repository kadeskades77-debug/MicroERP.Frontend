import { z } from "zod";

type TFunction = (
  key: string,
  params?: Record<string, string>,
) => string;

export function createTicketCategorySchema(t: TFunction) {
  return z.object({
    name: z
      .string()
      .min(1, t("common.required"))
      .max(100, t("common.stringMax", { max: "100" })),
    description: z
      .string()
      .max(500, t("common.stringMax", { max: "500" }))
      .nullable()
      .optional(),
  });
}

export type CreateTicketCategoryFormData = z.infer<
  ReturnType<typeof createTicketCategorySchema>
>;
