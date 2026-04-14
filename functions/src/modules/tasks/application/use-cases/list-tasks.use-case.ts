import { TaskRepository } from "../../domain/repositories/task.repository.js";
import { ListTasksDto } from "../dto/task.dto.js";
import { PaginatedResponse } from "../../../../shared/types/api-contracts.js";
import { Task } from "../../domain/entities/task.entity.js";

export class ListTasksUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(userId: string, dto: ListTasksDto): Promise<PaginatedResponse<Task>> {
    const result = await this.taskRepository.list({
      userId,
      limit: dto.limit,
      cursor: dto.cursor,
      categoryId: dto.categoryId,
      completed: dto.completed,
      search: dto.search,
    });

    return {
      items: result.items,
      pageInfo: {
        hasNextPage: result.hasNextPage,
        nextCursor: result.nextCursor,
      },
    };
  }
}
