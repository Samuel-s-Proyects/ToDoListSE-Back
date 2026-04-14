import { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/app-error.js";
import { ErrorCode } from "../errors/error-codes.js";
import { logger } from "../logger/logger.js";
import { AuthenticatedRequest } from "../types/request.js";
import { NormalizedError } from "../types/api-contracts.js";

export function errorHandlerMiddleware(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const traceId = (req as AuthenticatedRequest).traceId;

  if (err instanceof AppError) {
    const body: NormalizedError = {
      code: err.code,
      message: err.message,
      details: err.details,
      traceId,
    };

    if (err.statusCode >= 500) {
      logger.error("Server error", { code: err.code, message: err.message, traceId });
    }

    res.status(err.statusCode).json(body);
    return;
  }

  logger.error("Unhandled error", {
    message: err.message,
    stack: err.stack,
    traceId,
  });

  const body: NormalizedError = {
    code: ErrorCode.INTERNAL_ERROR,
    message: "An unexpected error occurred",
    details: [],
    traceId,
  };

  res.status(500).json(body);
}
