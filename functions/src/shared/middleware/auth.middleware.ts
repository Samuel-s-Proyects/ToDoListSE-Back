import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../auth/jwt.js";
import { AppError } from "../errors/app-error.js";
import { AuthenticatedRequest } from "../types/request.js";

export function authMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    next(AppError.unauthorized("Missing or invalid authorization header"));
    return;
  }

  const token = authHeader.substring(7);

  try {
    const payload = verifyToken(token);
    const authReq = req as AuthenticatedRequest;
    authReq.userId = payload.userId;
    authReq.userEmail = payload.email;
    next();
  } catch {
    next(AppError.unauthorized("Invalid or expired token"));
  }
}
