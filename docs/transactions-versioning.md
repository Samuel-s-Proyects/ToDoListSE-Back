# Transactions & Versioning

## Why Transactions

Firestore transactions garantizan consistencia en operaciones que requieren read-then-write. En este proyecto se usan para optimistic locking en la actualización de tareas.

## Where Transactions Apply

| Operation | Transaction | Reason |
|-----------|-------------|--------|
| Create task | No | No conflicto posible (documento nuevo) |
| Update task | Sí | Requiere verificar `version` antes de escribir |
| Toggle task | Sí | Misma lógica — update con version check |
| Delete task | No | Soft delete sin condición de versión |
| Create/update category | No | Sin versionado (operación simple) |
| Create user | No | Email uniqueness verificada con query previa |

## Optimistic Locking Implementation

```typescript
// FirestoreTaskRepository.update()
async update(id: string, data: Partial<Task>, expectedVersion: number): Promise<Task> {
  const docRef = this.db.collection("tasks").doc(id);

  return this.db.runTransaction(async (tx) => {
    const doc = await tx.get(docRef);

    // Verify document exists
    if (!doc.exists) throw AppError.notFound(ErrorCode.TASK_NOT_FOUND, "Task not found");

    // Version check
    const current = doc.data()!;
    if (current.version !== expectedVersion) {
      throw AppError.conflict("Task was modified by another request", [
        { currentVersion: current.version, expectedVersion },
      ]);
    }

    // Apply update with version increment
    tx.update(docRef, {
      ...data,
      version: FieldValue.increment(1),
      updatedAt: new Date(),
    });

    return TaskMapper.toDomain(id, { ...current, ...data, version: current.version + 1, updatedAt: new Date() });
  });
}
```

## Version Field

```typescript
interface Task {
  version: number;  // Starts at 1, increments on every update
  // ...
}
```

- Task se crea con `version: 1`
- Cada update incrementa `version` con `FieldValue.increment(1)`
- El frontend envía la versión actual al hacer update/toggle
- Si la versión del documento no coincide, se rechaza con `409 CONFLICT`

## Flow

```
Frontend: PUT /tasks/:id { title: "New", version: 3 }
     ↓
Backend: Transaction →
  1. Read task document
  2. Check: document.version === 3?
     ├── Yes → Apply update, version → 4
     └── No  → throw AppError.conflict() → 409
     ↓
Response:
  ├── 200 { ...task, version: 4 }
  └── 409 { code: "CONFLICT", message: "Task was modified by another request", details: [{ currentVersion: 5, expectedVersion: 3 }] }
```

## Conflict Response

```json
{
  "code": "CONFLICT",
  "message": "Task was modified by another request",
  "details": [
    { "currentVersion": 5, "expectedVersion": 3 }
  ],
  "traceId": "abc-123-..."
}
```

El frontend muestra `tasks.conflictError` cuando recibe `code: "CONFLICT"`.

## 409 vs 412

| Code | Used For | In This Project |
|------|----------|----------------|
| `409 Conflict` | Version mismatch in task update/toggle | `AppError.conflict()` |
| `412 Precondition Failed` | Available via `AppError.preconditionFailed()` | Reserved, not currently used |

La decisión fue usar `409` para conflictos de versión porque semánticamente indica "el estado del recurso ha cambiado" — vs `412` que se refiere a condiciones explícitas en headers (If-Match).

## Concurrency Scenarios

### Scenario 1: Two Updates on Same Task

```
User A: reads task (version 3)
User B: reads task (version 3)
User A: updates → version 3 matches → update applied → version 4
User B: updates → version 3 ≠ 4 → 409 CONFLICT
```

### Scenario 2: Toggle During Edit

```
User: edits task (version 3)
API: toggle request arrives (version 3) → version 4
User: submits edit (version 3) → 409 CONFLICT
```

### Scenario 3: Delete During Edit

```
User: edits task (version 3)
Another request: soft deletes task
User: submits edit → task not found (or version mismatch)
```

## Transaction Scope

Las transacciones de Firestore en este proyecto son siempre de un solo documento. No hay transacciones cross-document porque:

- Task update solo toca un document
- No hay cascading updates (e.g., borrar categoría no actualiza tasks)
- Las operaciones multi-documento no justifican la complejidad adicional
