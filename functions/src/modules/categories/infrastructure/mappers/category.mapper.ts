import { Category } from "../../domain/entities/category.entity.js";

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

export class CategoryMapper {
  static toDomain(id: string, data: DocumentData): Category {
    return {
      id,
      name: data.name as string,
      color: data.color as string,
      userId: data.userId as string,
      createdAt: toDate(data.createdAt),
      updatedAt: toDate(data.updatedAt),
    };
  }

  static toPersistence(category: Omit<Category, "id">): DocumentData {
    return {
      name: category.name,
      color: category.color,
      userId: category.userId,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    };
  }
}
