import { z } from "zod";

export const createEmployeeSchema = z.object({
  fullName: z
    .string()
    .min(1, "Full name is required.")
    .max(200, "Full name must be at most 200 characters."),

  email: z
    .string()
    .email("Invalid email address.")
    .max(256, "Email must be at most 256 characters.")
    .optional()
    .or(z.literal("")),

  phone: z
    .string()
    .min(1, "Phone is required.")
    .max(20, "Phone must be at most 20 characters."),

  salary: z
    .number({ message: "Salary is required." })
    .positive("Salary must be greater than 0."),

  departmentId: z
    .number({ message: "Department is required." })
    .positive("Department is required."),
});

export type CreateEmployeeFormData = z.infer<
  typeof createEmployeeSchema
>;