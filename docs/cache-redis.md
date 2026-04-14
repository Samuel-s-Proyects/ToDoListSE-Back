# Cache & Redis

## Why Redis

Redis se usa como capa de cache opcional para reducir lecturas a Firestore en datos que cambian poco. Es una mejora controlada sobre el challenge base.

## Why Railway Redis

- Servicio managed, sin necesidad de administrar infraestructura
- Conexión por URL (`REDIS_URL` en variables de entorno)
- Free tier suficiente para el scope del challenge
- Fuera de Firebase ecosystem, lo que demuestra integración con servicios externos

## Why Only Categories

| Data | Cached | Reason |
|------|--------|--------|
| Categories | Sí | Cambian poco, se listan frecuentemente, scope pequeño per-user |
| Tasks | No | Cambian frecuentemente, paginación cursor, filtros variables |
| Users | No | Lookup por email solo en login (infrecuente) |

Categories es el candidato natural: la lista completa de categorías de un usuario se pide en cada carga de la página de tareas (para el dropdown de filtros y formularios).

## Cache-Aside Pattern

```
GET /categories
    ↓
CachedCategoryRepository.findAllByUser(userId)
    ↓
┌── Redis available?
│   ├── Yes → Check cache key "categories:user:{userId}"
│   │   ├── Hit → Return parsed data (log: "cache hit")
│   │   └── Miss → Query Firestore → Store in Redis (TTL=300s) → Return (log: "cache miss")
│   └── No → Query Firestore directly (graceful fallback)
```

### Implementation (CachedCategoryRepository)

```typescript
class CachedCategoryRepository implements CategoryRepository {
  constructor(
    private readonly delegate: FirestoreCategoryRepository,
    // Redis client injected
  ) {}

  async findAllByUser(userId: string): Promise<Category[]> {
    const redis = getRedisClient();
    if (!redis || !isRedisAvailable()) {
      return this.delegate.findAllByUser(userId);  // Graceful fallback
    }

    const cacheKey = `categories:user:${userId}`;
    const cached = await redis.get(cacheKey);  // Try cache

    if (cached) {
      logger.info("Categories cache hit", { userId });
      return JSON.parse(cached);
    }

    const categories = await this.delegate.findAllByUser(userId);
    await redis.set(cacheKey, JSON.stringify(categories), "EX", 300);  // TTL 5 min
    logger.info("Categories cache miss", { userId });
    return categories;
  }
}
```

## Cache Invalidation

| Operation | Invalidation |
|-----------|-------------|
| Create category | Delete cache key `categories:user:{userId}` |
| Update category | Delete cache key `categories:user:{userId}` |
| Delete category | Delete cache key `categories:user:{userId}` |
| List categories | No invalidation (read-only) |

Invalidación por delete-on-write: cualquier escritura borra la cache del usuario. La siguiente lectura reconstruye la cache desde Firestore.

## Fallback Strategy

```typescript
// Redis errors never break the application
try {
  const cached = await redis.get(cacheKey);
  // ...
} catch (error) {
  logger.warn("Redis error, falling back to Firestore", { error });
  return this.delegate.findAllByUser(userId);
}
```

- Redis es opcional — si `REDIS_URL` está vacío, no se conecta
- Si Redis falla en runtime, el repositorio delega a Firestore silenciosamente
- Errores de Redis se loguean como warnings, no como errors
- El frontend nunca sabe si la respuesta vino de cache o Firestore

## Redis Client Configuration

```typescript
// config/redis.ts
const client = new Redis(redisUrl, {
  maxRetriesPerRequest: 1,
  connectTimeout: 3000,
});
```

- `maxRetriesPerRequest: 1` — no reintentar indefinidamente
- `connectTimeout: 3000` — falla rápido si no conecta
- Lazy initialization (solo cuando se necesita)
- Estado de conexión rastreado via eventos

## Cache Key Schema

```
categories:user:{userId}   → JSON string of Category[]
```

Single key pattern. TTL de 5 minutos (300s).

## Trade-offs

| Aspecto | Decisión | Razón |
|---------|----------|-------|
| TTL | 5 minutos | Balance entre frescura y reducción de lecturas |
| Granularity | Per-user | Cada usuario tiene sus propias categorías |
| findById caching | No | Solo se usa internamente, baja frecuencia |
| Consistency | Eventual | Aceptable — categorías cambian poco |
| Serialization | JSON.stringify/parse | Simple, sin overhead de formato binario |
| Error handling | Fallback silencioso | Redis es mejora, no dependencia |

## Why Frontend Doesn't Depend on Redis

El contrato de la API es el mismo con o sin Redis:

```
GET /categories → Category[]        // Siempre. Redis es transparente.
POST /categories → Category         // Siempre. Cache se invalida internamente.
```

El frontend nunca recibe información sobre el estado de Redis. Si Redis está caído, la latencia puede ser ligeramente mayor, pero la funcionalidad es idéntica.
