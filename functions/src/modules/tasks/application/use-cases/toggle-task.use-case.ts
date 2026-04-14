import { TaskRepository } from "../../domain/repositories/task.repository.js";
import { ToggleTaskDto } from "../dto/task.dto.js";
import { Task } from "../../domain/entities/task.entity.js";
import { AppError } from "../../../../shared/errors/app-error.js";
import { ErrorCode } from "../../../../shared/errors/error-codes.js";

export class ToggleTaskUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(taskId: string, userId: string, dto: ToggleTaskDto): Promise<Task> {
    const existing = await this.taskRepository.findById(taskId);
    if (!existing) {
      throw AppError.notFound(ErrorCode.TASK_NOT_FOUND, "Task not found");
    }
    if (existing.userId !== userId) {
      throw AppError.forbidden("You cannot modify this task");
    }

    return this.taskRepository.update(
      taskId,
      { completed: !existing.completed, updatedBy: userId },
      dto.version,
    );
  }
}
