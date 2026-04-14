import { Request, Response, NextFunction } from "express";
import { LoginUseCase } from "../../application/use-cases/login.use-case.js";
import { RegisterUseCase } from "../../application/use-cases/register.use-case.js";
import { loginSchema, createUserSchema } from "../../application/dto/auth.dto.js";
import { validateSchema } from "../../../../shared/validation/validate.js";
import { FirestoreUserRepository } from "../../../users/infrastructure/repositories/firestore-user.repository.js";
import { logger } from "../../../../shared/logger/logger.js";
import { AuthenticatedRequest } from "../../../../shared/types/request.js";

const userRepository = new FirestoreUserRepository();
const loginUseCase = new LoginUseCase(userRepository);
const registerUseCase = new RegisterUseCase(userRepository);

export class AuthController {
  static async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dto = validateSchema(loginSchema, req.body);
      const result = await loginUseCase.execute(dto);

      logger.info("User logged in", {
        userId: result.user.id,
        traceId: (req as AuthenticatedRequest).traceId,
      });

      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  }

  static async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dto = validateSchema(createUserSchema, req.body);
      const result = await registerUseCase.execute(dto);

      logger.info("User registered", {
        userId: result.user.id,
        traceId: (req as AuthenticatedRequest).traceId,
      });

      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  }
}
