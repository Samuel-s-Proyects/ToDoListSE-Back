import { Request, Response, NextFunction } from "express";
import { v4 as uuidv4 } from "uuid";
import { AuthenticatedRequest } from "../types/request.js";

export function correlationIdMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const authReq = req as AuthenticatedRequest;
  authReq.traceId = (req.headers["x-trace-id"] as string) || uuidv4();
  next();
}
