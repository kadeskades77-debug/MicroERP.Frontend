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

export function createTicketSchema(t: TFunction) {
  return z.object({
    title: z
      .string()
      .min(1, t("common.required"))
      .max(200, t("common.stringMax", { max: "200" })),

    description: z
      .string()
      .min(1, t("common.required"))
      .max(5000, t("common.stringMax", { max: "5000" })),

    categoryId: z
      .number({ message: t("ticket.categoryRequired") })
      .positive(t("ticket.categoryRequired")),

    priority: z.enum(PRIORITIES, {
      message: t("ticket.priorityRequired"),
    }),

    dueOn: z
      .string()
      .nullable()
      .optional(),
  });
}

export type CreateTicketFormData = z.infer<
  ReturnType<typeof createTicketSchema>
>;
