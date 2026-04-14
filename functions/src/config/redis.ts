import Redis from "ioredis";
import { getEnvironment } from "./environment.js";
import { logger } from "../shared/logger/logger.js";

let redisClient: Redis | null = null;
let redisAvailable = false;

export function getRedisClient(): Redis | null {
  if (redisClient) return redisAvailable ? redisClient : null;

  const { redisUrl } = getEnvironment();

  if (!redisUrl) {
    logger.info("Redis URL not configured — cache disabled");
    return null;
  }

  redisClient = new Redis(redisUrl, {
    maxRetriesPerRequest: 1,
    connectTimeout: 3000,
    lazyConnect: true,
  });

  redisClient.on("connect", () => {
    redisAvailable = true;
    logger.info("Redis connected");
  });

  redisClient.on("error", (err) => {
    redisAvailable = false;
    logger.warn("Redis connection error", { error: err.message });
  });

  redisClient.on("close", () => {
    redisAvailable = false;
  });

  redisClient.connect().catch(() => {
    redisAvailable = false;
    logger.warn("Redis initial connection failed — cache disabled");
  });

  return redisAvailable ? redisClient : null;
}

export function isRedisAvailable(): boolean {
  return redisAvailable;
}
