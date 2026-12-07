import { z } from "zod";

type TFunction = (
  key: string,
  params?: Record<string, string>,
) => string;

export function createTicketCommentSchema(t: TFunction) {
  return z.object({
    comment: z
      .string()
      .min(1, t("common.required"))
      .max(5000, t("common.stringMax", { max: "5000" })),
  });
}

export type CreateTicketCommentFormData = z.infer<
  ReturnType<typeof createTicketCommentSchema>
>;

export function updateTicketCommentSchema(t: TFunction) {
  return z.object({
    comment: z
      .string()
      .min(1, t("common.required"))
      .max(5000, t("common.stringMax", { max: "5000" })),
  });
}

export type UpdateTicketCommentFormData = z.infer<
  ReturnType<typeof updateTicketCommentSchema>
>;
