import { CreateTaskUseCase } from "./create-task.use-case";
import { TaskRepository } from "../../domain/repositories/task.repository";
import { Task } from "../../domain/entities/task.entity";

const mockTask: Task = {
  id: "task-1",
  title: "Test task",
  description: "desc",
  completed: false,
  categoryId: null,
  userId: "user-1",
  version: 1,
  createdAt: new Date("2026-01-01"),
  updatedAt: new Date("2026-01-01"),
  updatedBy: "user-1",
  deletedAt: null,
};

function createMockRepo(overrides: Partial<TaskRepository> = {}): TaskRepository {
  return {
    list: jest.fn(),
    findById: jest.fn(),
    create: jest.fn().mockResolvedValue(mockTask),
    update: jest.fn(),
    softDelete: jest.fn(),
    ...overrides,
  };
}

describe("CreateTaskUseCase", () => {
  it("should create a task with correct defaults", async () => {
    const repo = createMockRepo();
    const useCase = new CreateTaskUseCase(repo);

    const result = await useCase.execute("user-1", {
      title: "Test task",
      description: "desc",
      categoryId: null,
    });

    expect(result).toEqual(mockTask);
    expect(repo.create).toHaveBeenCalledWith({
      title: "Test task",
      description: "desc",
      completed: false,
      categoryId: null,
      userId: "user-1",
      version: 1,
      updatedBy: "user-1",
    });
  });

  it("should pass categoryId when provided", async () => {
    const repo = createMockRepo();
    const useCase = new CreateTaskUseCase(repo);

    await useCase.execute("user-1", {
      title: "Task",
      description: "",
      categoryId: "cat-1",
    });

    expect(repo.create).toHaveBeenCalledWith(
      expect.objectContaining({ categoryId: "cat-1" }),
    );
  });
});
