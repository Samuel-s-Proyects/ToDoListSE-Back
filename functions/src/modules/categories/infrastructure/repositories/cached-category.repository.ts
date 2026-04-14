import { CategoryRepository } from "../../domain/repositories/category.repository.js";
import { Category } from "../../domain/entities/category.entity.js";
import { getRedisClient } from "../../../../config/redis.js";
import { logger } from "../../../../shared/logger/logger.js";

const CACHE_PREFIX = "categories:user:";
const CACHE_TTL_SECONDS = 300;

export class CachedCategoryRepository implements CategoryRepository {
  constructor(private readonly delegate: CategoryRepository) {}

  async findAllByUser(userId: string): Promise<Category[]> {
    const redis = getRedisClient();
    const cacheKey = `${CACHE_PREFIX}${userId}`;

    if (redis) {
      try {
        const cached = await redis.get(cacheKey);
        if (cached) {
          logger.debug("Categories cache hit", { userId });
          return JSON.parse(cached) as Category[];
        }
      } catch (err) {
        logger.warn("Redis read failed, falling back to Firestore", {
          error: (err as Error).message,
        });
      }
    }

    const categories = await this.delegate.findAllByUser(userId);

    if (redis) {
      try {
        await redis.set(cacheKey, JSON.stringify(categories), "EX", CACHE_TTL_SECONDS);
      } catch (err) {
        logger.warn("Redis write failed", { error: (err as Error).message });
      }
    }

    return categories;
  }

  async findById(id: string): Promise<Category | null> {
    return this.delegate.findById(id);
  }

  async create(category: Omit<Category, "id" | "createdAt" | "updatedAt">): Promise<Category> {
    const result = await this.delegate.create(category);
    await this.invalidateCache(category.userId);
    return result;
  }

  async update(id: string, data: Partial<Pick<Category, "name" | "color">>): Promise<Category> {
    const existing = await this.delegate.findById(id);
    const result = await this.delegate.update(id, data);
    if (existing) {
      await this.invalidateCache(existing.userId);
    }
    return result;
  }

  async delete(id: string): Promise<void> {
    const existing = await this.delegate.findById(id);
    await this.delegate.delete(id);
    if (existing) {
      await this.invalidateCache(existing.userId);
    }
  }

  private async invalidateCache(userId: string): Promise<void> {
    const redis = getRedisClient();
    if (!redis) return;

    try {
      await redis.del(`${CACHE_PREFIX}${userId}`);
      logger.debug("Categories cache invalidated", { userId });
    } catch (err) {
      logger.warn("Redis cache invalidation failed", { error: (err as Error).message });
    }
  }
}
