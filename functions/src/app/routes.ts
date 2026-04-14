import { Router } from "express";
import { authRoutes } from "../modules/auth/presentation/routes/auth.routes.js";
import { categoriesRoutes } from "../modules/categories/presentation/routes/categories.routes.js";
import { tasksRoutes } from "../modules/tasks/presentation/routes/tasks.routes.js";

export function registerRoutes(router: Router): void {
  router.use("/auth", authRoutes);
  router.use("/categories", categoriesRoutes);
  router.use("/tasks", tasksRoutes);
}
