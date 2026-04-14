import { UserRepository } from "../../../users/domain/repositories/user.repository.js";
import { signToken } from "../../../../shared/auth/jwt.js";
import { AppError } from "../../../../shared/errors/app-error.js";
import { ErrorCode } from "../../../../shared/errors/error-codes.js";
import { LoginDto } from "../dto/auth.dto.js";
import { AuthResult } from "../dto/auth-result.dto.js";

export class LoginUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(dto: LoginDto): Promise<AuthResult> {
    const user = await this.userRepository.findByEmail(dto.email);

    if (!user) {
      throw AppError.notFound(ErrorCode.USER_NOT_FOUND, "User not found");
    }

    const token = signToken({ userId: user.id, email: user.email });

    return {
      token,
      user: { id: user.id, email: user.email, name: user.name },
    };
  }
}
