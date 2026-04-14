import { Category } from "../entities/category.entity.js";

export interface CategoryRepository {
  findAllByUser(userId: string): Promise<Category[]>;
  findById(id: string): Promise<Category | null>;
  create(category: Omit<Category, "id" | "createdAt" | "updatedAt">): Promise<Category>;
  update(id: string, data: Partial<Pick<Category, "name" | "color">>): Promise<Category>;
  delete(id: string): Promise<void>;
}
