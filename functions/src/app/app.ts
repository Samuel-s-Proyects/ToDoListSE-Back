import express, { Express, Request, Response, NextFunction } from "express";
import cors from "cors";
import { getEnvironment } from "../config/environment.js";
import { correlationIdMiddleware } from "../shared/middleware/correlation-id.middleware.js";
import { apiKeyMiddleware } from "../shared/middleware/api-key.middleware.js";
import { errorHandlerMiddleware } from "../shared/middleware/error-handler.middleware.js";
import { registerRoutes } from "./routes.js";

function securityHeadersMiddleware(_req: Request, res: Response, next: NextFunction): void {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
}

export function createApp(): Express {
  const app = express();

  app.disable("x-powered-by");

  app.use(cors({
    origin: (_origin, callback) => {
      const { corsOrigin } = getEnvironment();
      callback(null, corsOrigin);
    },
    credentials: true,
  }));

  app.use(express.json());
  app.use(securityHeadersMiddleware);
  app.use(correlationIdMiddleware);
  app.use(apiKeyMiddleware);

  const router = express.Router();

  router.get("/health", (_req, res) => {
    res.status(200).json({ ok: true, service: "ToDoListSE API" });
  });

  registerRoutes(router);

  app.use("/", router);
  app.use("/api", router);

  app.use(errorHandlerMiddleware);

  return app;
}
