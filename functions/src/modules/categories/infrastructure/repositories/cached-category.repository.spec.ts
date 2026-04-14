import { CachedCategoryRepository } from "./cached-category.repository";
import { CategoryRepository } from "../../domain/repositories/category.repository";
import { Category } from "../../domain/entities/category.entity";

jest.mock("../../../../config/redis", () => ({
  getRedisClient: jest.fn().mockReturnValue(null),
}));

jest.mock("../../../../shared/logger/logger", () => ({
  logger: {
    debug: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  },
}));

const mockCategories: Category[] = [
  {
    id: "cat-1",
    name: "Work",
    color: "#ff6600",
    userId: "user-1",
    createdAt: new Date("2026-01-01"),
    updatedAt: new Date("2026-01-01"),
  },
];

function createMockDelegate(overrides: Partial<CategoryRepository> = {}): CategoryRepository {
  return {
    findAllByUser: jest.fn().mockResolvedValue(mockCategories),
    findById: jest.fn().mockResolvedValue(mockCategories[0]),
    create: jest.fn().mockResolvedValue(mockCategories[0]),
    update: jest.fn().mockResolvedValue(mockCategories[0]),
    delete: jest.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

describe("CachedCategoryRepository", () => {
  describe("when Redis is unavailable", () => {
    it("should delegate findAllByUser to Firestore", async () => {
      const delegate = createMockDelegate();
      const repo = new CachedCategoryRepository(delegate);

      const result = await repo.findAllByUser("user-1");

      expect(result).toEqual(mockCategories);
      expect(delegate.findAllByUser).toHaveBeenCalledWith("user-1");
    });

    it("should delegate create to Firestore", async () => {
      const delegate = createMockDelegate();
      const repo = new CachedCategoryRepository(delegate);

      await repo.create({ name: "Work", color: "#ff6600", userId: "user-1" });

      expect(delegate.create).toHaveBeenCalled();
    });

    it("should delegate delete to Firestore", async () => {
      const delegate = createMockDelegate();
      const repo = new CachedCategoryRepository(delegate);

      await repo.delete("cat-1");

      expect(delegate.delete).toHaveBeenCalledWith("cat-1");
    });
  });

  describe("when Redis is available", () => {
    let mockRedis: { get: jest.Mock; set: jest.Mock; del: jest.Mock };

    beforeEach(() => {
      mockRedis = {
        get: jest.fn().mockResolvedValue(null),
        set: jest.fn().mockResolvedValue("OK"),
        del: jest.fn().mockResolvedValue(1),
      };

      const { getRedisClient } = require("../../../../config/redis");
      (getRedisClient as jest.Mock).mockReturnValue(mockRedis);
    });

    it("should return cached data on cache hit", async () => {
      mockRedis.get.mockResolvedValue(JSON.stringify(mockCategories));
      const delegate = createMockDelegate();
      const repo = new CachedCategoryRepository(delegate);

      const result = await repo.findAllByUser("user-1");

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("cat-1");
      expect(result[0].name).toBe("Work");
      expect(delegate.findAllByUser).not.toHaveBeenCalled();
    });

    it("should fetch from Firestore and cache on miss", async () => {
      const delegate = createMockDelegate();
      const repo = new CachedCategoryRepository(delegate);

      const result = await repo.findAllByUser("user-1");

      expect(result).toEqual(mockCategories);
      expect(delegate.findAllByUser).toHaveBeenCalledWith("user-1");
      expect(mockRedis.set).toHaveBeenCalledWith(
        "categories:user:user-1",
        JSON.stringify(mockCategories),
        "EX",
        300,
      );
    });

    it("should invalidate cache on create", async () => {
      const delegate = createMockDelegate();
      const repo = new CachedCategoryRepository(delegate);

      await repo.create({ name: "New", color: "#000000", userId: "user-1" });

      expect(mockRedis.del).toHaveBeenCalledWith("categories:user:user-1");
    });

    it("should invalidate cache on delete", async () => {
      const delegate = createMockDelegate();
      const repo = new CachedCategoryRepository(delegate);

      await repo.delete("cat-1");

      expect(mockRedis.del).toHaveBeenCalledWith("categories:user:user-1");
    });

    it("should invalidate cache on update", async () => {
      const delegate = createMockDelegate();
      const repo = new CachedCategoryRepository(delegate);

      await repo.update("cat-1", { name: "Updated" });

      expect(mockRedis.del).toHaveBeenCalledWith("categories:user:user-1");
    });
  });
});
