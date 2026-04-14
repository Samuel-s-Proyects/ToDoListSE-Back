import { ListCategoriesUseCase } from "./list-categories.use-case";
import { CategoryRepository } from "../../domain/repositories/category.repository";
import { Category } from "../../domain/entities/category.entity";

const mockCategories: Category[] = [
  {
    id: "cat-1",
    name: "Personal",
    color: "#0099ff",
    userId: "user-1",
    createdAt: new Date("2026-01-01"),
    updatedAt: new Date("2026-01-01"),
  },
  {
    id: "cat-2",
    name: "Work",
    color: "#ff6600",
    userId: "user-1",
    createdAt: new Date("2026-01-01"),
    updatedAt: new Date("2026-01-01"),
  },
];

function createMockRepo(overrides: Partial<CategoryRepository> = {}): CategoryRepository {
  return {
    findAllByUser: jest.fn().mockResolvedValue(mockCategories),
    findById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    ...overrides,
  };
}

describe("ListCategoriesUseCase", () => {
  it("should return all categories for a user", async () => {
    const repo = createMockRepo();
    const useCase = new ListCategoriesUseCase(repo);

    const result = await useCase.execute("user-1");

    expect(result).toEqual(mockCategories);
    expect(repo.findAllByUser).toHaveBeenCalledWith("user-1");
  });

  it("should return empty array when user has no categories", async () => {
    const repo = createMockRepo({ findAllByUser: jest.fn().mockResolvedValue([]) });
    const useCase = new ListCategoriesUseCase(repo);

    const result = await useCase.execute("user-1");

    expect(result).toEqual([]);
  });
});
