import { ListTasksUseCase } from "./list-tasks.use-case";
import { TaskRepository, TaskListResult } from "../../domain/repositories/task.repository";
import { Task } from "../../domain/entities/task.entity";

const mockTask: Task = {
  id: "task-1",
  title: "My task",
  description: "",
  completed: false,
  categoryId: null,
  userId: "user-1",
  version: 1,
  createdAt: new Date("2026-01-01"),
  updatedAt: new Date("2026-01-01"),
  updatedBy: "user-1",
  deletedAt: null,
};

const mockListResult: TaskListResult = {
  items: [mockTask],
  hasNextPage: false,
  nextCursor: null,
};

function createMockRepo(overrides: Partial<TaskRepository> = {}): TaskRepository {
  return {
    list: jest.fn().mockResolvedValue(mockListResult),
    findById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    softDelete: jest.fn(),
    ...overrides,
  };
}

describe("ListTasksUseCase", () => {
  it("should return paginated tasks", async () => {
    const repo = createMockRepo();
    const useCase = new ListTasksUseCase(repo);

    const result = await useCase.execute("user-1", { limit: 20 });

    expect(result.items).toHaveLength(1);
    expect(result.pageInfo.hasNextPage).toBe(false);
    expect(result.pageInfo.nextCursor).toBeNull();
    expect(repo.list).toHaveBeenCalledWith({
      userId: "user-1",
      limit: 20,
      cursor: undefined,
      categoryId: undefined,
      completed: undefined,
      search: undefined,
    });
  });

  it("should pass all filters to repository", async () => {
    const repo = createMockRepo();
    const useCase = new ListTasksUseCase(repo);

    await useCase.execute("user-1", {
      limit: 10,
      cursor: "abc",
      categoryId: "cat-1",
      completed: true,
      search: "hello",
    });

    expect(repo.list).toHaveBeenCalledWith({
      userId: "user-1",
      limit: 10,
      cursor: "abc",
      categoryId: "cat-1",
      completed: true,
      search: "hello",
    });
  });

  it("should return hasNextPage true when more results exist", async () => {
    const paginatedResult: TaskListResult = {
      items: [mockTask],
      hasNextPage: true,
      nextCursor: "cursor-abc",
    };
    const repo = createMockRepo({ list: jest.fn().mockResolvedValue(paginatedResult) });
    const useCase = new ListTasksUseCase(repo);

    const result = await useCase.execute("user-1", { limit: 1 });

    expect(result.pageInfo.hasNextPage).toBe(true);
    expect(result.pageInfo.nextCursor).toBe("cursor-abc");
  });
});
