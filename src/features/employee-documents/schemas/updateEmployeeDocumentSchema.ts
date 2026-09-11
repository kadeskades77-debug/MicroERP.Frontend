import { z } from "zod";

export const updateEmployeeDocumentSchema = z.object({
  name: z
    .string()
    .min(1, "Document name is required.")
    .max(200, "Document name must be at most 200 characters.")
    .optional()
    .or(z.literal("")),

  file: z
    .custom<File>((v) => v instanceof File, "Invalid file.")
    .optional(),

  issueDate: z
    .string()
    .max(10, "Invalid date.")
    .optional()
    .or(z.literal("")),

  expiryDate: z
    .string()
    .max(10, "Invalid date.")
    .optional()
    .or(z.literal("")),

  notes: z
    .string()
    .max(1000, "Notes must be at most 1000 characters.")
    .optional()
    .or(z.literal("")),
});

export type UpdateEmployeeDocumentFormData = z.infer<
  typeof updateEmployeeDocumentSchema
>;
