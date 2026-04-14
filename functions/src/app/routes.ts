import { Express } from "express";
import { authRoutes } from "../modules/auth/presentation/routes/auth.routes.js";
import { categoriesRoutes } from "../modules/categories/presentation/routes/categories.routes.js";
import { tasksRoutes } from "../modules/tasks/presentation/routes/tasks.routes.js";

export function registerRoutes(app: Express): void {
  app.use("/auth", authRoutes);
  app.use("/categories", categoriesRoutes);
  app.use("/tasks", tasksRoutes);
}
