import { TaskRepository } from "../../domain/repositories/task.repository.js";
import { CreateTaskDto } from "../dto/task.dto.js";
import { Task } from "../../domain/entities/task.entity.js";

export class CreateTaskUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(userId: string, dto: CreateTaskDto): Promise<Task> {
    return this.taskRepository.create({
      title: dto.title,
      description: dto.description,
      completed: false,
      categoryId: dto.categoryId,
      userId,
      version: 1,
      updatedBy: userId,
    });
  }
}
