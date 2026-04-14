import { Request, Response, NextFunction } from "express";
import { getEnvironment } from "../../config/environment.js";
import { AppError } from "../errors/app-error.js";

export function apiKeyMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const apiKey = req.headers["x-api-key"] as string | undefined;
  const { apiKey: expectedKey } = getEnvironment();

  if (!apiKey || apiKey !== expectedKey) {
    next(AppError.unauthorized("Invalid or missing API key"));
    return;
  }

  next();
}
