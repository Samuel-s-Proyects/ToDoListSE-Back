import { CategoryRepository } from "../../domain/repositories/category.repository.js";
import { AppError } from "../../../../shared/errors/app-error.js";
import { ErrorCode } from "../../../../shared/errors/error-codes.js";

export class DeleteCategoryUseCase {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  async execute(categoryId: string, userId: string): Promise<void> {
    const existing = await this.categoryRepository.findById(categoryId);
    if (!existing) {
      throw AppError.notFound(ErrorCode.CATEGORY_NOT_FOUND, "Category not found");
    }
    if (existing.userId !== userId) {
      throw AppError.forbidden("You cannot delete this category");
    }

    await this.categoryRepository.delete(categoryId);
  }
}
