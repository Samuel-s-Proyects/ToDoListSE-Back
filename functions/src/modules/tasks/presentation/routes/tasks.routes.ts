import { Router } from "express";
import { authMiddleware } from "../../../../shared/middleware/auth.middleware.js";
import { TasksController } from "../controllers/tasks.controller.js";

const router = Router();

router.use(authMiddleware);

router.get("/", TasksController.list);
router.get("/:id", TasksController.getById);
router.post("/", TasksController.create);
router.put("/:id", TasksController.update);
router.patch("/:id/toggle", TasksController.toggle);
router.delete("/:id", TasksController.remove);

export const tasksRoutes = router;
