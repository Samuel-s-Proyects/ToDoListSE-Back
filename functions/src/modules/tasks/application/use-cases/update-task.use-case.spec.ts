import { UpdateTaskUseCase } from "./update-task.use-case";
import { TaskRepository } from "../../domain/repositories/task.repository";
import { Task } from "../../domain/entities/task.entity";
import { AppError } from "../../../../shared/errors/app-error";
import { ErrorCode } from "../../../../shared/errors/error-codes";

const mockTask: Task = {
  id: "task-1",
  title: "Original",
  description: "desc",
  completed: false,
  categoryId: null,
  userId: "user-1",
  version: 2,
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
    update: jest.fn().mockResolvedValue({ ...mockTask, title: "Updated", version: 3 }),
    softDelete: jest.fn(),
    ...overrides,
  };
}

describe("UpdateTaskUseCase", () => {
  it("should update task when user is the owner", async () => {
    const repo = createMockRepo();
    const useCase = new UpdateTaskUseCase(repo);

    const result = await useCase.execute("task-1", "user-1", {
      title: "Updated",
      version: 2,
    });

    expect(result.title).toBe("Updated");
    expect(repo.update).toHaveBeenCalledWith(
      "task-1",
      { title: "Updated", updatedBy: "user-1" },
      2,
    );
  });

  it("should throw TASK_NOT_FOUND when task does not exist", async () => {
    const repo = createMockRepo({ findById: jest.fn().mockResolvedValue(null) });
    const useCase = new UpdateTaskUseCase(repo);

    try {
      await useCase.execute("missing", "user-1", { version: 1 });
      fail("Expected AppError");
    } catch (err) {
      const appError = err as AppError;
      expect(appError.code).toBe(ErrorCode.TASK_NOT_FOUND);
      expect(appError.statusCode).toBe(404);
    }
  });

  it("should throw FORBIDDEN when user is not the owner", async () => {
    const repo = createMockRepo();
    const useCase = new UpdateTaskUseCase(repo);

    try {
      await useCase.execute("task-1", "other-user", { version: 2 });
      fail("Expected AppError");
    } catch (err) {
      const appError = err as AppError;
      expect(appError.code).toBe(ErrorCode.FORBIDDEN);
      expect(appError.statusCode).toBe(403);
    }
  });
});
