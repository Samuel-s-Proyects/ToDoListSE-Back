import { TaskRepository } from "../../domain/repositories/task.repository.js";
import { AppError } from "../../../../shared/errors/app-error.js";
import { ErrorCode } from "../../../../shared/errors/error-codes.js";

export class DeleteTaskUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(taskId: string, userId: string): Promise<void> {
    const existing = await this.taskRepository.findById(taskId);
    if (!existing) {
      throw AppError.notFound(ErrorCode.TASK_NOT_FOUND, "Task not found");
    }
    if (existing.userId !== userId) {
      throw AppError.forbidden("You cannot delete this task");
    }

    await this.taskRepository.softDelete(taskId);
  }
}
