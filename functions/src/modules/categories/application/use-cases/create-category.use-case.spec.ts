import { CreateCategoryUseCase } from "./create-category.use-case";
import { CategoryRepository } from "../../domain/repositories/category.repository";
import { Category } from "../../domain/entities/category.entity";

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
    findById: jest.fn(),
    create: jest.fn().mockResolvedValue(mockCategory),
    update: jest.fn(),
    delete: jest.fn(),
    ...overrides,
  };
}

describe("CreateCategoryUseCase", () => {
  it("should create a category with user id", async () => {
    const repo = createMockRepo();
    const useCase = new CreateCategoryUseCase(repo);

    const result = await useCase.execute("user-1", { name: "Work", color: "#ff6600" });

    expect(result).toEqual(mockCategory);
    expect(repo.create).toHaveBeenCalledWith({
      name: "Work",
      color: "#ff6600",
      userId: "user-1",
    });
  });
});
