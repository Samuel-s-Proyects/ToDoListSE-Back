import { defineString } from "firebase-functions/params";

const jwtSecretParam = defineString("JWT_SECRET", {
  description: "Secret key for signing JWT tokens",
  default: "dev-jwt-secret-change-in-production",
});

const apiKeyParam = defineString("API_KEY", {
  description: "API key required for all API requests",
  default: "dev-api-key-change-in-production",
});

const redisUrlParam = defineString("REDIS_URL", {
  description: "Redis connection URL for caching",
  default: "",
});

const corsOriginParam = defineString("CORS_ORIGIN", {
  description: "Allowed CORS origin for frontend",
  default: "http://localhost:4200",
});

const jwtExpiresInParam = defineString("JWT_EXPIRES_IN", {
  description: "JWT token expiration time",
  default: "24h",
});

export interface Environment {
  jwtSecret: string;
  jwtExpiresIn: string;
  apiKey: string;
  redisUrl: string;
  corsOrigin: string;
}

let cachedEnv: Environment | null = null;

export function getEnvironment(): Environment {
  if (cachedEnv) return cachedEnv;

  cachedEnv = {
    jwtSecret: jwtSecretParam.value(),
    jwtExpiresIn: jwtExpiresInParam.value(),
    apiKey: apiKeyParam.value(),
    redisUrl: redisUrlParam.value(),
    corsOrigin: corsOriginParam.value(),
  };

  return cachedEnv;
}
