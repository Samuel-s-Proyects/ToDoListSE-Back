import { Request, Response, NextFunction } from "express";
import { ListCategoriesUseCase } from "../../application/use-cases/list-categories.use-case.js";
import { CreateCategoryUseCase } from "../../application/use-cases/create-category.use-case.js";
import { UpdateCategoryUseCase } from "../../application/use-cases/update-category.use-case.js";
import { DeleteCategoryUseCase } from "../../application/use-cases/delete-category.use-case.js";
import { createCategorySchema, updateCategorySchema } from "../../application/dto/category.dto.js";
import { validateSchema } from "../../../../shared/validation/validate.js";
import { FirestoreCategoryRepository } from "../../infrastructure/repositories/firestore-category.repository.js";
import { CachedCategoryRepository } from "../../infrastructure/repositories/cached-category.repository.js";
import { AuthenticatedRequest } from "../../../../shared/types/request.js";
import { logger } from "../../../../shared/logger/logger.js";

const firestoreRepo = new FirestoreCategoryRepository();
const categoryRepository = new CachedCategoryRepository(firestoreRepo);
const listCategoriesUseCase = new ListCategoriesUseCase(categoryRepository);
const createCategoryUseCase = new CreateCategoryUseCase(categoryRepository);
const updateCategoryUseCase = new UpdateCategoryUseCase(categoryRepository);
const deleteCategoryUseCase = new DeleteCategoryUseCase(categoryRepository);

export class CategoriesController {
  static async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authReq = req as AuthenticatedRequest;
      const categories = await listCategoriesUseCase.execute(authReq.userId!);
      res.status(200).json(categories);
    } catch (err) {
      next(err);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authReq = req as AuthenticatedRequest;
      const dto = validateSchema(createCategorySchema, req.body);
      const category = await createCategoryUseCase.execute(authReq.userId!, dto);

      logger.info("Category created", {
        categoryId: category.id,
        userId: authReq.userId,
        traceId: authReq.traceId,
      });

      res.status(201).json(category);
    } catch (err) {
      next(err);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authReq = req as AuthenticatedRequest;
      const categoryId = req.params.id as string;
      const dto = validateSchema(updateCategorySchema, req.body);
      const category = await updateCategoryUseCase.execute(categoryId, authReq.userId!, dto);

      logger.info("Category updated", {
        categoryId: category.id,
        userId: authReq.userId,
        traceId: authReq.traceId,
      });

      res.status(200).json(category);
    } catch (err) {
      next(err);
    }
  }

  static async remove(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authReq = req as AuthenticatedRequest;
      const categoryId = req.params.id as string;
      await deleteCategoryUseCase.execute(categoryId, authReq.userId!);

      logger.info("Category deleted", {
        categoryId,
        userId: authReq.userId,
        traceId: authReq.traceId,
      });

      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
}
