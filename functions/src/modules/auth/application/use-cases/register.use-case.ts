import { UserRepository } from "../../../users/domain/repositories/user.repository.js";
import { signToken } from "../../../../shared/auth/jwt.js";
import { AppError } from "../../../../shared/errors/app-error.js";
import { ErrorCode } from "../../../../shared/errors/error-codes.js";
import { CreateUserDto } from "../dto/auth.dto.js";
import { AuthResult } from "../dto/auth-result.dto.js";

export class RegisterUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(dto: CreateUserDto): Promise<AuthResult> {
    const existing = await this.userRepository.findByEmail(dto.email);

    if (existing) {
      throw new AppError(
        ErrorCode.USER_ALREADY_EXISTS,
        "A user with this email already exists",
        409,
      );
    }

    const user = await this.userRepository.create({
      email: dto.email,
      name: dto.name,
    });

    const token = signToken({ userId: user.id, email: user.email });

    return {
      token,
      user: { id: user.id, email: user.email, name: user.name },
    };
  }
}
