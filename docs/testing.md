# Testing

## Framework

| Tool | Purpose |
|------|---------|
| Jest 30 | Test runner + assertions |
| ts-jest | TypeScript compilation for tests |
| Mocks | Manual mocks for repositories, JWT, logger |

## Philosophy

Testing targets meaningful behavior. Priority: use cases, validation logic, error paths, and cache decorator behavior. Not counting tests — covering what matters.

## Test Inventory

### Shared (2 spec files)

| File | Tests | Coverage |
|------|-------|----------|
| `validate.spec.ts` | Zod validation mapping, error detail format, success pass-through | Validation pipeline |
| `app-error.spec.ts` | Factory methods, status codes, error codes, details propagation | Error hierarchy |

### Auth Module (3 spec files)

| File | Tests | Coverage |
|------|-------|----------|
| `auth.dto.spec.ts` | Login schema validation, create user schema validation | Input validation |
| `login.use-case.spec.ts` | Successful login, user not found, JWT signing | Login flow |
| `register.use-case.spec.ts` | Successful register, user already exists, user creation | Register flow |

### Tasks Module (6 spec files)

| File | Tests | Coverage |
|------|-------|----------|
| `task.dto.spec.ts` | All 6 schemas: create, update, toggle, list, edge cases | Input validation |
| `create-task.use-case.spec.ts` | Task creation, default values, repository call | Create flow |
| `update-task.use-case.spec.ts` | Ownership check, version passing, partial update | Update flow |
| `list-tasks.use-case.spec.ts` | Filter params, pagination contract, empty results | List flow |
| `toggle-task.use-case.spec.ts` | Ownership, completed flip, version check | Toggle flow |
| `delete-task.use-case.spec.ts` | Ownership check, soft delete call, not found | Delete flow |

### Categories Module (5 spec files)

| File | Tests | Coverage |
|------|-------|----------|
| `category.dto.spec.ts` | Create/update schemas, color regex, name limits | Input validation |
| `create-category.use-case.spec.ts` | Category creation, repository call | Create flow |
| `list-categories.use-case.spec.ts` | List by user, empty results | List flow |
| `update-category.use-case.spec.ts` | Ownership, partial update | Update flow |
| `delete-category.use-case.spec.ts` | Ownership, delete call, not found | Delete flow |
| `cached-category.repository.spec.ts` | Cache hit, miss, invalidation, Redis fallback | Cache behavior |

**Total**: 17 spec files, 88 tests passing.

## Testing Strategy by Type

### Use Case Tests

Most important. Test the business logic orchestration:

```typescript
describe("CreateTaskUseCase", () => {
  let useCase: CreateTaskUseCase;
  let mockRepo: jest.Mocked<TaskRepository>;

  beforeEach(() => {
    mockRepo = { create: jest.fn(), list: jest.fn(), /* ... */ };
    useCase = new CreateTaskUseCase(mockRepo);
  });

  it("should create task with version 1", async () => {
    mockRepo.create.mockResolvedValue(mockTask);
    const result = await useCase.execute(userId, dto);
    expect(mockRepo.create).toHaveBeenCalledWith(expect.objectContaining({ version: 1 }));
  });
});
```

- Repository mocked — tests don't hit Firestore
- Focus on: correct parameters passed, expected returns, error scenarios
- Each use case tested for success + key error paths

### DTO / Validation Tests

```typescript
describe("createTaskSchema", () => {
  it("should reject empty title", () => {
    expect(() => validateSchema(createTaskSchema, { title: "" })).toThrow();
  });

  it("should accept valid input", () => {
    const result = validateSchema(createTaskSchema, { title: "Valid" });
    expect(result.title).toBe("Valid");
  });
});
```

- Tests run Zod schemas through `validateSchema()`
- Cover: required fields, max lengths, regex patterns, coercion, defaults
- Ensure validation errors map to `AppError.validation()`

### Cache Decorator Tests

```typescript
describe("CachedCategoryRepository", () => {
  it("should return cached data on hit", async () => {
    mockRedis.get.mockResolvedValue(JSON.stringify(categories));
    const result = await cachedRepo.findAllByUser(userId);
    expect(mockDelegate.findAllByUser).not.toHaveBeenCalled();
  });

  it("should fallback to delegate on Redis error", async () => {
    mockRedis.get.mockRejectedValue(new Error("Redis down"));
    const result = await cachedRepo.findAllByUser(userId);
    expect(mockDelegate.findAllByUser).toHaveBeenCalled();
  });
});
```

- Tests cache hit/miss/invalidation
- Tests graceful fallback when Redis fails
- Verifies delegate is called correctly

### Auth Tests

- Login: user found → JWT signed → token returned
- Login: user not found → `USER_NOT_FOUND` error
- Register: new email → user created → JWT signed
- Register: existing email → `USER_ALREADY_EXISTS` error

## What Is NOT Tested (By Design)

| Skipped | Why |
|---------|-----|
| Controllers directly | Thin wrappers — logic tested via use cases |
| Firestore repositories | Would require emulator — integration test territory |
| Middleware | Simple enough to trust; tested indirectly |
| Express route wiring | Configuration, not logic |
| Mappers | Pure transformations — tested indirectly via use cases |

## Running Tests

```bash
cd functions

npm test                    # Single run
npm run test:watch          # Watch mode
npm run test:coverage       # With coverage report
```

## Definition of Done — Backend

A feature is test-complete when:

- [ ] Each use case has tests for success + key error paths
- [ ] DTO schemas have tests for valid + invalid inputs
- [ ] Cache behavior tested (if applicable)
- [ ] Tests pass in CI (`npm test`)
- [ ] No test depends on Firestore/Redis/network
- [ ] All mocks correctly typed
