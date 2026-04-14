import { CategoryRepository } from "../../domain/repositories/category.repository.js";
import { UpdateCategoryDto } from "../dto/category.dto.js";
import { Category } from "../../domain/entities/category.entity.js";
import { AppError } from "../../../../shared/errors/app-error.js";
import { ErrorCode } from "../../../../shared/errors/error-codes.js";

export class UpdateCategoryUseCase {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  async execute(categoryId: string, userId: string, dto: UpdateCategoryDto): Promise<Category> {
    const existing = await this.categoryRepository.findById(categoryId);
    if (!existing) {
      throw AppError.notFound(ErrorCode.CATEGORY_NOT_FOUND, "Category not found");
    }
    if (existing.userId !== userId) {
      throw AppError.forbidden("You cannot modify this category");
    }

    return this.categoryRepository.update(categoryId, dto);
  }
}
