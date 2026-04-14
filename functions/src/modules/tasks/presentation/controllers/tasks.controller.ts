import { Request, Response, NextFunction } from "express";
import { ListTasksUseCase } from "../../application/use-cases/list-tasks.use-case.js";
import { GetTaskUseCase } from "../../application/use-cases/get-task.use-case.js";
import { CreateTaskUseCase } from "../../application/use-cases/create-task.use-case.js";
import { UpdateTaskUseCase } from "../../application/use-cases/update-task.use-case.js";
import { ToggleTaskUseCase } from "../../application/use-cases/toggle-task.use-case.js";
import { DeleteTaskUseCase } from "../../application/use-cases/delete-task.use-case.js";
import {
  listTasksSchema,
  createTaskSchema,
  updateTaskSchema,
  toggleTaskSchema,
} from "../../application/dto/task.dto.js";
import { validateSchema } from "../../../../shared/validation/validate.js";
import { FirestoreTaskRepository } from "../../infrastructure/repositories/firestore-task.repository.js";
import { AuthenticatedRequest } from "../../../../shared/types/request.js";
import { logger } from "../../../../shared/logger/logger.js";

const taskRepository = new FirestoreTaskRepository();
const listTasksUseCase = new ListTasksUseCase(taskRepository);
const getTaskUseCase = new GetTaskUseCase(taskRepository);
const createTaskUseCase = new CreateTaskUseCase(taskRepository);
const updateTaskUseCase = new UpdateTaskUseCase(taskRepository);
const toggleTaskUseCase = new ToggleTaskUseCase(taskRepository);
const deleteTaskUseCase = new DeleteTaskUseCase(taskRepository);

export class TasksController {
  static async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authReq = req as AuthenticatedRequest;
      const dto = validateSchema(listTasksSchema, req.query);
      const result = await listTasksUseCase.execute(authReq.userId!, dto);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authReq = req as AuthenticatedRequest;
      const taskId = req.params.id as string;
      const task = await getTaskUseCase.execute(taskId, authReq.userId!);
      res.status(200).json(task);
    } catch (err) {
      next(err);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authReq = req as AuthenticatedRequest;
      const dto = validateSchema(createTaskSchema, req.body);
      const task = await createTaskUseCase.execute(authReq.userId!, dto);

      logger.info("Task created", {
        taskId: task.id,
        userId: authReq.userId,
        traceId: authReq.traceId,
      });

      res.status(201).json(task);
    } catch (err) {
      next(err);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authReq = req as AuthenticatedRequest;
      const taskId = req.params.id as string;
      const dto = validateSchema(updateTaskSchema, req.body);
      const task = await updateTaskUseCase.execute(taskId, authReq.userId!, dto);

      logger.info("Task updated", {
        taskId: task.id,
        userId: authReq.userId,
        traceId: authReq.traceId,
      });

      res.status(200).json(task);
    } catch (err) {
      next(err);
    }
  }

  static async toggle(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authReq = req as AuthenticatedRequest;
      const taskId = req.params.id as string;
      const dto = validateSchema(toggleTaskSchema, req.body);
      const task = await toggleTaskUseCase.execute(taskId, authReq.userId!, dto);

      logger.info("Task toggled", {
        taskId: task.id,
        completed: task.completed,
        userId: authReq.userId,
        traceId: authReq.traceId,
      });

      res.status(200).json(task);
    } catch (err) {
      next(err);
    }
  }

  static async remove(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authReq = req as AuthenticatedRequest;
      const taskId = req.params.id as string;
      await deleteTaskUseCase.execute(taskId, authReq.userId!);

      logger.info("Task deleted", {
        taskId,
        userId: authReq.userId,
        traceId: authReq.traceId,
      });

      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
}
