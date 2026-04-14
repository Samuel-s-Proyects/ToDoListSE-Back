import express, { Express } from "express";
import cors from "cors";
import { getEnvironment } from "../config/environment.js";
import { correlationIdMiddleware } from "../shared/middleware/correlation-id.middleware.js";
import { apiKeyMiddleware } from "../shared/middleware/api-key.middleware.js";
import { errorHandlerMiddleware } from "../shared/middleware/error-handler.middleware.js";
import { registerRoutes } from "./routes.js";

export function createApp(): Express {
  const app = express();

  app.use(cors({
    origin: (_origin, callback) => {
      const { corsOrigin } = getEnvironment();
      callback(null, corsOrigin);
    },
    credentials: true,
  }));

  app.use(express.json());

  app.use(correlationIdMiddleware);

  app.use(apiKeyMiddleware);

  app.get("/health", (_req, res) => {
    res.status(200).json({ ok: true, service: "ToDoListSE API" });
  });

  registerRoutes(app);

  app.use(errorHandlerMiddleware);

  return app;
}
