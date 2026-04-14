import { User } from "../entities/user.entity.js";

export interface UserRepository {
  findByEmail(email: string): Promise<User | null>;
  create(user: Omit<User, "id" | "createdAt" | "updatedAt">): Promise<User>;
}
