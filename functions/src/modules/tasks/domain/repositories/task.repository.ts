import { Task } from "../entities/task.entity.js";

export interface TaskListParams {
  userId: string;
  limit: number;
  cursor?: string;
  categoryId?: string;
  completed?: boolean;
  search?: string;
}

export interface TaskListResult {
  items: Task[];
  hasNextPage: boolean;
  nextCursor: string | null;
}

export interface TaskRepository {
  list(params: TaskListParams): Promise<TaskListResult>;
  findById(id: string): Promise<Task | null>;
  create(task: Omit<Task, "id" | "createdAt" | "updatedAt" | "deletedAt">): Promise<Task>;
  update(id: string, data: Partial<Omit<Task, "id" | "createdAt">>, expectedVersion: number): Promise<Task>;
  softDelete(id: string): Promise<void>;
}
