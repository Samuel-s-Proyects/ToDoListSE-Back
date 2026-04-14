import { AppError } from "./app-error";
import { ErrorCode } from "./error-codes";

describe("AppError", () => {
  it("should create a validation error with 400 status", () => {
    const error = AppError.validation("Invalid email", [
      { field: "email", message: "Must be a valid email" },
    ]);

    expect(error).toBeInstanceOf(AppError);
    expect(error.code).toBe(ErrorCode.VALIDATION_ERROR);
    expect(error.statusCode).toBe(400);
    expect(error.message).toBe("Invalid email");
    expect(error.details).toHaveLength(1);
  });

  it("should create a not found error with 404 status", () => {
    const error = AppError.notFound(ErrorCode.USER_NOT_FOUND, "User not found");

    expect(error.code).toBe(ErrorCode.USER_NOT_FOUND);
    expect(error.statusCode).toBe(404);
  });

  it("should create an unauthorized error with 401 status", () => {
    const error = AppError.unauthorized();

    expect(error.code).toBe(ErrorCode.UNAUTHORIZED);
    expect(error.statusCode).toBe(401);
  });

  it("should create a conflict error with 409 status", () => {
    const error = AppError.conflict("Version mismatch");

    expect(error.code).toBe(ErrorCode.CONFLICT);
    expect(error.statusCode).toBe(409);
  });

  it("should create an internal error with 500 status", () => {
    const error = AppError.internal();

    expect(error.code).toBe(ErrorCode.INTERNAL_ERROR);
    expect(error.statusCode).toBe(500);
    expect(error.message).toBe("An unexpected error occurred");
  });

  it("should be an instance of Error", () => {
    const error = AppError.validation("test");
    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe("AppError");
  });
});
