import { LoginUseCase } from "./login.use-case";
import { UserRepository } from "../../../users/domain/repositories/user.repository";
import { User } from "../../../users/domain/entities/user.entity";
import { AppError } from "../../../../shared/errors/app-error";
import { ErrorCode } from "../../../../shared/errors/error-codes";

jest.mock("../../../../shared/auth/jwt", () => ({
  signToken: jest.fn().mockReturnValue("mock-jwt-token"),
}));

const mockUser: User = {
  id: "user-1",
  email: "test@example.com",
  name: "Test User",
  createdAt: new Date("2026-01-01"),
  updatedAt: new Date("2026-01-01"),
};

function createMockRepo(overrides: Partial<UserRepository> = {}): UserRepository {
  return {
    findByEmail: jest.fn().mockResolvedValue(null),
    create: jest.fn().mockResolvedValue(mockUser),
    ...overrides,
  };
}

describe("LoginUseCase", () => {
  it("should return token and user when user exists", async () => {
    const repo = createMockRepo({ findByEmail: jest.fn().mockResolvedValue(mockUser) });
    const useCase = new LoginUseCase(repo);

    const result = await useCase.execute({ email: "test@example.com" });

    expect(result.token).toBe("mock-jwt-token");
    expect(result.user.id).toBe("user-1");
    expect(result.user.email).toBe("test@example.com");
    expect(repo.findByEmail).toHaveBeenCalledWith("test@example.com");
  });

  it("should throw USER_NOT_FOUND when user does not exist", async () => {
    const repo = createMockRepo({ findByEmail: jest.fn().mockResolvedValue(null) });
    const useCase = new LoginUseCase(repo);

    try {
      await useCase.execute({ email: "unknown@example.com" });
      fail("Expected AppError");
    } catch (err) {
      const appError = err as AppError;
      expect(appError.code).toBe(ErrorCode.USER_NOT_FOUND);
      expect(appError.statusCode).toBe(404);
    }
  });
});
