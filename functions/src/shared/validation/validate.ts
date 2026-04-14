import { ZodError, ZodSchema } from "zod";
import { AppError } from "../errors/app-error.js";

export interface ValidationErrorDetail {
  field: string;
  message: string;
}

export function validateSchema<T>(schema: ZodSchema<T>, data: unknown): T {
  try {
    return schema.parse(data);
  } catch (err) {
    if (err instanceof ZodError) {
      const details: ValidationErrorDetail[] = err.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));
      throw AppError.validation("Invalid input", details);
    }
    throw err;
  }
}
