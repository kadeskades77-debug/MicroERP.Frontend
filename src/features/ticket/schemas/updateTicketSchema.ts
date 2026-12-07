import { z } from "zod";

import { TicketPriority } from "../types/ticket.types";

type TFunction = (
  key: string,
  params?: Record<string, string>,
) => string;

const PRIORITIES = Object.values(TicketPriority) as [
  TicketPriority,
  ...TicketPriority[],
];

export function updateTicketSchema(t: TFunction) {
  return z.object({
    title: z
      .string()
      .min(1, t("common.required"))
      .max(200, t("common.stringMax", { max: "200" }))
      .optional(),

    description: z
      .string()
      .min(1, t("common.required"))
      .max(5000, t("common.stringMax", { max: "5000" }))
      .optional(),

    categoryId: z
      .number()
      .positive(t("ticket.categoryRequired"))
      .optional(),

    priority: z.enum(PRIORITIES).optional(),

    dueOn: z
      .string()
      .nullable()
      .optional(),
  });
}

export type UpdateTicketFormData = z.infer<
  ReturnType<typeof updateTicketSchema>
>;
