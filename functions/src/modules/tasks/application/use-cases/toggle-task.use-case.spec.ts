import { ToggleTaskUseCase } from "./toggle-task.use-case";
import { TaskRepository } from "../../domain/repositories/task.repository";
import { Task } from "../../domain/entities/task.entity";
import { AppError } from "../../../../shared/errors/app-error";
import { ErrorCode } from "../../../../shared/errors/error-codes";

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

function createMockRepo(overrides: Partial<TaskRepository> = {}): TaskRepository {
  return {
    list: jest.fn(),
    findById: jest.fn().mockResolvedValue(mockTask),
    create: jest.fn(),
    update: jest.fn().mockResolvedValue({ ...mockTask, completed: true, version: 2 }),
    softDelete: jest.fn(),
    ...overrides,
  };
}

describe("ToggleTaskUseCase", () => {
  it("should toggle completed from false to true", async () => {
    const repo = createMockRepo();
    const useCase = new ToggleTaskUseCase(repo);

    const result = await useCase.execute("task-1", "user-1", { version: 1 });

    expect(result.completed).toBe(true);
    expect(repo.update).toHaveBeenCalledWith(
      "task-1",
      { completed: true, updatedBy: "user-1" },
      1,
    );
  });

  it("should toggle completed from true to false", async () => {
    const completedTask = { ...mockTask, completed: true };
    const repo = createMockRepo({
      findById: jest.fn().mockResolvedValue(completedTask),
      update: jest.fn().mockResolvedValue({ ...completedTask, completed: false, version: 2 }),
    });
    const useCase = new ToggleTaskUseCase(repo);

    const result = await useCase.execute("task-1", "user-1", { version: 1 });

    expect(result.completed).toBe(false);
    expect(repo.update).toHaveBeenCalledWith(
      "task-1",
      { completed: false, updatedBy: "user-1" },
      1,
    );
  });

  it("should throw TASK_NOT_FOUND when task does not exist", async () => {
    const repo = createMockRepo({ findById: jest.fn().mockResolvedValue(null) });
    const useCase = new ToggleTaskUseCase(repo);

    try {
      await useCase.execute("missing", "user-1", { version: 1 });
      fail("Expected AppError");
    } catch (err) {
      const appError = err as AppError;
      expect(appError.code).toBe(ErrorCode.TASK_NOT_FOUND);
    }
  });

  it("should throw FORBIDDEN when user is not the owner", async () => {
    const repo = createMockRepo();
    const useCase = new ToggleTaskUseCase(repo);

    try {
      await useCase.execute("task-1", "other-user", { version: 1 });
      fail("Expected AppError");
    } catch (err) {
      const appError = err as AppError;
      expect(appError.code).toBe(ErrorCode.FORBIDDEN);
    }
  });
});
