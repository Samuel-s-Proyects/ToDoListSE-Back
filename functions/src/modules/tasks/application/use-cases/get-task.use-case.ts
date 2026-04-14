import { TaskRepository } from "../../domain/repositories/task.repository.js";
import { Task } from "../../domain/entities/task.entity.js";
import { AppError } from "../../../../shared/errors/app-error.js";
import { ErrorCode } from "../../../../shared/errors/error-codes.js";

export class GetTaskUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(taskId: string, userId: string): Promise<Task> {
    const task = await this.taskRepository.findById(taskId);
    if (!task) {
      throw AppError.notFound(ErrorCode.TASK_NOT_FOUND, "Task not found");
    }
    if (task.userId !== userId) {
      throw AppError.forbidden("You cannot access this task");
    }
    return task;
  }
}
