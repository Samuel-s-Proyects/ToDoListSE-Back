import { UpdateCategoryUseCase } from "./update-category.use-case";
import { CategoryRepository } from "../../domain/repositories/category.repository";
import { Category } from "../../domain/entities/category.entity";
import { AppError } from "../../../../shared/errors/app-error";
import { ErrorCode } from "../../../../shared/errors/error-codes";

const mockCategory: Category = {
  id: "cat-1",
  name: "Work",
  color: "#ff6600",
  userId: "user-1",
  createdAt: new Date("2026-01-01"),
  updatedAt: new Date("2026-01-01"),
};

function createMockRepo(overrides: Partial<CategoryRepository> = {}): CategoryRepository {
  return {
    findAllByUser: jest.fn(),
    findById: jest.fn().mockResolvedValue(mockCategory),
    create: jest.fn(),
    update: jest.fn().mockResolvedValue({ ...mockCategory, name: "Updated" }),
    delete: jest.fn(),
    ...overrides,
  };
}

describe("UpdateCategoryUseCase", () => {
  it("should update category when user is the owner", async () => {
    const repo = createMockRepo();
    const useCase = new UpdateCategoryUseCase(repo);

    const result = await useCase.execute("cat-1", "user-1", { name: "Updated" });

    expect(result.name).toBe("Updated");
    expect(repo.update).toHaveBeenCalledWith("cat-1", { name: "Updated" });
  });

  it("should throw CATEGORY_NOT_FOUND when category does not exist", async () => {
    const repo = createMockRepo({ findById: jest.fn().mockResolvedValue(null) });
    const useCase = new UpdateCategoryUseCase(repo);

    try {
      await useCase.execute("missing", "user-1", { name: "X" });
      fail("Expected AppError");
    } catch (err) {
      const appError = err as AppError;
      expect(appError.code).toBe(ErrorCode.CATEGORY_NOT_FOUND);
      expect(appError.statusCode).toBe(404);
    }
  });

  it("should throw FORBIDDEN when user is not the owner", async () => {
    const repo = createMockRepo();
    const useCase = new UpdateCategoryUseCase(repo);

    try {
      await useCase.execute("cat-1", "other-user", { name: "X" });
      fail("Expected AppError");
    } catch (err) {
      const appError = err as AppError;
      expect(appError.code).toBe(ErrorCode.FORBIDDEN);
      expect(appError.statusCode).toBe(403);
    }
  });
});
