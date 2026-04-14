# Firestore & Data

## Role of Firestore

Firestore es la base de datos primaria (source of truth) del proyecto. Todas las operaciones de persistencia pasan por repositorios que encapsulan el acceso a Firestore.

## Collections

| Collection | Purpose | Documents |
|------------|---------|-----------|
| `users` | User accounts | `{ email, name, createdAt, updatedAt }` |
| `tasks` | User tasks | `{ title, description, completed, categoryId, userId, version, createdAt, updatedAt, updatedBy, deletedAt }` |
| `categories` | Task categories | `{ name, color, userId, createdAt, updatedAt }` |

## Data Modeling

### Query-Driven Design

El modelado sigue Firestore best practices: diseñado para las queries que la aplicación ejecuta, no modelado relacional.

- Tasks almacenan `userId` y `categoryId` directamente (no referencia relacional)
- `deletedAt` para soft delete (filtrado en queries)
- `version` para optimistic locking
- No subncolecciones — colecciones top-level con filtros por `userId`

### Task Document

```typescript
{
  title: string;           // 1-200 chars
  description: string;     // max 1000 chars
  completed: boolean;
  categoryId: string | null;
  userId: string;
  version: number;         // Starts at 1, increments on update
  createdAt: Timestamp;
  updatedAt: Timestamp;
  updatedBy: string;       // userId who last modified
  deletedAt: Timestamp | null;  // null = active, set = soft deleted
}
```

### User Document

```typescript
{
  email: string;     // Normalized (lowercase, trimmed)
  name: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

### Category Document

```typescript
{
  name: string;     // 1-50 chars
  color: string;    // Hex: #RRGGBB
  userId: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

## Repository Pattern

Cada módulo define una interfaz de repositorio en `domain/repositories/` (puerto) y una implementación en `infrastructure/repositories/` (adaptador):

| Interface | Implementation | Collection |
|-----------|---------------|------------|
| `UserRepository` | `FirestoreUserRepository` | `users` |
| `TaskRepository` | `FirestoreTaskRepository` | `tasks` |
| `CategoryRepository` | `FirestoreCategoryRepository` + `CachedCategoryRepository` | `categories` |

## Mapper Strategy

Mappers en `infrastructure/mappers/` convierten entre formato Firestore y entidades de dominio:

```
Firestore Document → toDomain(id, data) → Entity
Entity → toPersistence(entity) → Document Data
```

Firestore `Timestamp` se convierte a `Date` en domain. IDs viven fuera del document data (como parámetro separado).

## Task Queries

### List Tasks (Cursor Pagination)

```typescript
query = collection("tasks")
  .where("userId", "==", userId)
  .where("deletedAt", "==", null)
  .orderBy("createdAt", "desc")

// Optional filters
if (categoryId) query = query.where("categoryId", "==", categoryId)
if (completed !== undefined) query = query.where("completed", "==", completed)

// Cursor
if (cursor) query = query.startAfter(cursorDoc)

// Fetch limit+1 to detect next page
snapshot = query.limit(limit + 1).get()
```

### Search (Client-Side Filter)

```typescript
if (search) {
  const searchLower = search.toLowerCase();
  filteredItems = items.filter(t => t.title.toLowerCase().includes(searchLower));
}
```

Búsqueda simple por coincidencia parcial en `title`. Se aplica después de la query de Firestore porque Firestore no soporta `LIKE` nativo. Para el scope de un challenge técnico, esta búsqueda bounded (limitada a `limit` resultados del query) es suficiente.

### Cursor-Based Pagination

```
Request: GET /tasks?limit=20&cursor=abc123
          ↓
Firestore: fetch 21 docs (limit+1)
          ↓
hasNextPage = docs.length > 20
nextCursor = lastDoc.id (if hasNextPage)
          ↓
Response: { items: [...20], pageInfo: { hasNextPage, nextCursor } }
```

Trade-off: cursor es el document ID, no un valor opaco codificado. Suficiente para este scope.

## Composite Indexes

Definidos en `firestore.indexes.json`:

| Collection | Fields | Purpose |
|------------|--------|---------|
| `tasks` | `userId ASC, deletedAt ASC, createdAt DESC` | List tasks (base query) |
| `tasks` | `userId ASC, deletedAt ASC, completed ASC, createdAt DESC` | Filter by status |
| `tasks` | `userId ASC, deletedAt ASC, categoryId ASC, createdAt DESC` | Filter by category |
| `categories` | `userId ASC, name ASC` | List categories sorted |

Estos índices cubren las queries principales sin sobre-indexar.

## Firestore Rules

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

Todas las operaciones pasan por el backend (Express API). Firestore rules bloquean acceso directo. La seguridad está en middleware (JWT + API key), no en reglas de Firestore.

## Efficiency Rules

- No se leen colecciones completas — siempre filtradas por `userId`
- `limit + 1` para detectar siguiente página sin count adicional
- Soft delete evita escanear documentos eliminados (`where deletedAt == null`)
- Mappers no hacen queries adicionales
- Firestore timestamps manejados nativamente

## Firestore vs SQL Trade-offs

| Aspecto | Firestore | SQL |
|---------|-----------|-----|
| Full-text search | No nativo (client-side filter) | `LIKE` / full-text indexes |
| Joins | No nativo (denormalizado) | JOINs |
| Transactions | Document-level / cross-doc | Row-level ACID |
| Pagination | Cursor nativo (`startAfter`) | OFFSET / cursor |
| Scaling | Automático | Requiere config |
| Challenge requirement | Sí (explícitamente pedido) | No |

Firestore fue elegido porque el challenge lo requiere explícitamente. Las limitaciones de búsqueda se mitigan con filtro client-side bounded, que es aceptable para este scope.
