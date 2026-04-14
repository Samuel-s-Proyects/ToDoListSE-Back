import jwt from "jsonwebtoken";
import { getEnvironment } from "../../config/environment.js";

export interface JwtPayload {
  userId: string;
  email: string;
}

export function signToken(payload: JwtPayload): string {
  const { jwtSecret, jwtExpiresIn } = getEnvironment();
  return jwt.sign(payload, jwtSecret, { expiresIn: jwtExpiresIn as unknown as jwt.SignOptions["expiresIn"] });
}

export function verifyToken(token: string): JwtPayload {
  const { jwtSecret } = getEnvironment();
  return jwt.verify(token, jwtSecret) as JwtPayload;
}
