import { z } from "zod";

export const updateEmployeeSchema = z.object({
  fullName: z
    .string()
    .max(200, "Full name must be at most 200 characters.")
    .optional(),

  email: z
    .string()
    .email("Invalid email address.")
    .max(256, "Email must be at most 256 characters.")
    .optional()
    .or(z.literal("")),

  phone: z
    .string()
    .max(20, "Phone must be at most 20 characters.")
    .optional(),
});

export type UpdateEmployeeFormData = z.infer<
  typeof updateEmployeeSchema
>;
