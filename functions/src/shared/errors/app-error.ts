import { ErrorCode } from "./error-codes.js";

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly statusCode: number;
  readonly details: unknown[];

  constructor(
    code: ErrorCode,
    message: string,
    statusCode: number,
    details: unknown[] = [],
  ) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
  }

  static validation(message: string, details: unknown[] = []): AppError {
    return new AppError(ErrorCode.VALIDATION_ERROR, message, 400, details);
  }

  static notFound(code: ErrorCode, message: string): AppError {
    return new AppError(code, message, 404);
  }

  static unauthorized(message = "Authentication required"): AppError {
    return new AppError(ErrorCode.UNAUTHORIZED, message, 401);
  }

  static forbidden(message = "Access denied"): AppError {
    return new AppError(ErrorCode.FORBIDDEN, message, 403);
  }

  static conflict(message: string, details: unknown[] = []): AppError {
    return new AppError(ErrorCode.CONFLICT, message, 409, details);
  }

  static preconditionFailed(message: string): AppError {
    return new AppError(ErrorCode.PRECONDITION_FAILED, message, 412);
  }

  static internal(message = "An unexpected error occurred"): AppError {
    return new AppError(ErrorCode.INTERNAL_ERROR, message, 500);
  }
}
