import { z } from "zod";

export const createEmployeeDocumentSchema = z.object({
  name: z
    .string()
    .min(1, "Document name is required.")
    .max(200, "Document name must be at most 200 characters."),

  file: z
    .custom<File>((v) => v instanceof File, "File is required.")
    .refine((f) => f.size > 0, "File is required."),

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

export type CreateEmployeeDocumentFormData = z.infer<
  typeof createEmployeeDocumentSchema
>;
