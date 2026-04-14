import { CategoryRepository } from "../../domain/repositories/category.repository.js";
import { CreateCategoryDto } from "../dto/category.dto.js";
import { Category } from "../../domain/entities/category.entity.js";

export class CreateCategoryUseCase {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  async execute(userId: string, dto: CreateCategoryDto): Promise<Category> {
    return this.categoryRepository.create({
      name: dto.name,
      color: dto.color,
      userId,
    });
  }
}
