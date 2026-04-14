import { TaskRepository } from "../../domain/repositories/task.repository.js";
import { UpdateTaskDto } from "../dto/task.dto.js";
import { Task } from "../../domain/entities/task.entity.js";
import { AppError } from "../../../../shared/errors/app-error.js";
import { ErrorCode } from "../../../../shared/errors/error-codes.js";

export class UpdateTaskUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(taskId: string, userId: string, dto: UpdateTaskDto): Promise<Task> {
    const existing = await this.taskRepository.findById(taskId);
    if (!existing) {
      throw AppError.notFound(ErrorCode.TASK_NOT_FOUND, "Task not found");
    }
    if (existing.userId !== userId) {
      throw AppError.forbidden("You cannot modify this task");
    }

    const { version, ...updateData } = dto;
    return this.taskRepository.update(taskId, { ...updateData, updatedBy: userId }, version);
  }
}
