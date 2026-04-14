import { User } from "../../domain/entities/user.entity.js";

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

export class UserMapper {
  static toDomain(id: string, data: DocumentData): User {
    return {
      id,
      email: data.email as string,
      name: data.name as string,
      createdAt: toDate(data.createdAt),
      updatedAt: toDate(data.updatedAt),
    };
  }

  static toPersistence(user: Omit<User, "id">): DocumentData {
    return {
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
