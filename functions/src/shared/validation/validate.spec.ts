import { z } from "zod";
import { validateSchema } from "./validate";
import { AppError } from "../errors/app-error";

describe("validateSchema", () => {
  const testSchema = z.object({
    email: z.string().email(),
    name: z.string().min(2),
  });

  it("should return parsed data for valid input", () => {
    const input = { email: "test@example.com", name: "John" };
    const result = validateSchema(testSchema, input);

    expect(result).toEqual(input);
  });

  it("should throw AppError for invalid input", () => {
    const input = { email: "not-an-email", name: "" };

    expect(() => validateSchema(testSchema, input)).toThrow(AppError);
  });

  it("should include field-level details in validation error", () => {
    const input = { email: "bad", name: "" };

    try {
      validateSchema(testSchema, input);
      fail("Expected AppError");
    } catch (err) {
      const appError = err as AppError;
      expect(appError.code).toBe("VALIDATION_ERROR");
      expect(appError.statusCode).toBe(400);
      expect(appError.details.length).toBeGreaterThan(0);
    }
  });
});
