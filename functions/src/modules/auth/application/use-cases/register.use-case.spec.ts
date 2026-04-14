import { RegisterUseCase } from "./register.use-case";
import { UserRepository } from "../../../users/domain/repositories/user.repository";
import { User } from "../../../users/domain/entities/user.entity";
import { AppError } from "../../../../shared/errors/app-error";
import { ErrorCode } from "../../../../shared/errors/error-codes";

jest.mock("../../../../shared/auth/jwt", () => ({
  signToken: jest.fn().mockReturnValue("mock-jwt-token"),
}));

const mockUser: User = {
  id: "user-2",
  email: "new@example.com",
  name: "New User",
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

describe("RegisterUseCase", () => {
  it("should create user and return token when email is new", async () => {
    const repo = createMockRepo();
    const useCase = new RegisterUseCase(repo);

    const result = await useCase.execute({ email: "new@example.com", name: "New User" });

    expect(result.token).toBe("mock-jwt-token");
    expect(result.user.id).toBe("user-2");
    expect(result.user.email).toBe("new@example.com");
    expect(repo.findByEmail).toHaveBeenCalledWith("new@example.com");
    expect(repo.create).toHaveBeenCalledWith({ email: "new@example.com", name: "New User" });
  });

  it("should throw USER_ALREADY_EXISTS when email is taken", async () => {
    const repo = createMockRepo({
      findByEmail: jest.fn().mockResolvedValue(mockUser),
    });
    const useCase = new RegisterUseCase(repo);

    try {
      await useCase.execute({ email: "new@example.com", name: "New User" });
      fail("Expected AppError");
    } catch (err) {
      const appError = err as AppError;
      expect(appError.code).toBe(ErrorCode.USER_ALREADY_EXISTS);
      expect(appError.statusCode).toBe(409);
    }
  });
});
