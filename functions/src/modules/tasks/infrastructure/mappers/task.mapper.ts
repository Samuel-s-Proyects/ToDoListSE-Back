import { Task } from "../../domain/entities/task.entity.js";

type DocumentData = Record<string, unknown>;

interface TimestampLike {
  toDate(): Date;
}

function toDate(value: unknown): Date {
  if (value && typeof value === "object" && "toDate" in value) {
    return (value as TimestampLike).toDate();
  }
  return new Date(value as string | number);
}

export class TaskMapper {
  static toDomain(id: string, data: DocumentData): Task {
    return {
      id,
      title: data.title as string,
      description: data.description as string,
      completed: data.completed as boolean,
      categoryId: (data.categoryId as string) || null,
      userId: data.userId as string,
      version: data.version as number,
      createdAt: toDate(data.createdAt),
      updatedAt: toDate(data.updatedAt),
      updatedBy: data.updatedBy as string,
      deletedAt: data.deletedAt ? toDate(data.deletedAt) : null,
    };
  }

  static toPersistence(task: Omit<Task, "id">): DocumentData {
    return {
      title: task.title,
      description: task.description,
      completed: task.completed,
      categoryId: task.categoryId,
      userId: task.userId,
      version: task.version,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
      updatedBy: task.updatedBy,
      deletedAt: task.deletedAt,
    };
  }
}
