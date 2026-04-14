import { Router } from "express";
import { authMiddleware } from "../../../../shared/middleware/auth.middleware.js";
import { CategoriesController } from "../controllers/categories.controller.js";

const router = Router();

router.use(authMiddleware);

router.get("/", CategoriesController.list);
router.post("/", CategoriesController.create);
router.put("/:id", CategoriesController.update);
router.delete("/:id", CategoriesController.remove);

export const categoriesRoutes = router;
