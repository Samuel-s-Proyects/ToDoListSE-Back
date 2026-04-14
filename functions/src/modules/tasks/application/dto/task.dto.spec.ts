import {
  createTaskSchema,
  updateTaskSchema,
  toggleTaskSchema,
  listTasksSchema,
} from "./task.dto";

describe("Task DTO validation", () => {
  describe("createTaskSchema", () => {
    it("should accept valid input with all fields", () => {
      const result = createTaskSchema.parse({
        title: "My task",
        description: "Details",
        categoryId: "cat-1",
      });
      expect(result.title).toBe("My task");
      expect(result.description).toBe("Details");
      expect(result.categoryId).toBe("cat-1");
    });

    it("should trim title and description", () => {
      const result = createTaskSchema.parse({ title: "  Trimmed  " });
      expect(result.title).toBe("Trimmed");
    });

    it("should default description to empty string", () => {
      const result = createTaskSchema.parse({ title: "Task" });
      expect(result.description).toBe("");
    });

    it("should default categoryId to null", () => {
      const result = createTaskSchema.parse({ title: "Task" });
      expect(result.categoryId).toBeNull();
    });

    it("should reject empty title", () => {
      expect(() => createTaskSchema.parse({ title: "" })).toThrow();
    });

    it("should reject title longer than 200 characters", () => {
      expect(() => createTaskSchema.parse({ title: "a".repeat(201) })).toThrow();
    });

    it("should reject description longer than 1000 characters", () => {
      expect(() =>
        createTaskSchema.parse({ title: "T", description: "a".repeat(1001) }),
      ).toThrow();
    });

    it("should accept null categoryId", () => {
      const result = createTaskSchema.parse({ title: "T", categoryId: null });
      expect(result.categoryId).toBeNull();
    });
  });

  describe("updateTaskSchema", () => {
    it("should require version", () => {
      expect(() => updateTaskSchema.parse({})).toThrow();
    });

    it("should accept version with no other fields", () => {
      const result = updateTaskSchema.parse({ version: 1 });
      expect(result.version).toBe(1);
      expect(result.title).toBeUndefined();
    });

    it("should accept all optional fields", () => {
      const result = updateTaskSchema.parse({
        title: "New title",
        description: "New desc",
        categoryId: "cat-2",
        completed: true,
        version: 3,
      });
      expect(result.title).toBe("New title");
      expect(result.completed).toBe(true);
      expect(result.version).toBe(3);
    });

    it("should reject version less than 0", () => {
      expect(() => updateTaskSchema.parse({ version: -1 })).toThrow();
    });

    it("should reject non-integer version", () => {
      expect(() => updateTaskSchema.parse({ version: 1.5 })).toThrow();
    });
  });

  describe("toggleTaskSchema", () => {
    it("should accept valid version", () => {
      const result = toggleTaskSchema.parse({ version: 2 });
      expect(result.version).toBe(2);
    });

    it("should reject missing version", () => {
      expect(() => toggleTaskSchema.parse({})).toThrow();
    });
  });

  describe("listTasksSchema", () => {
    it("should apply defaults for empty input", () => {
      const result = listTasksSchema.parse({});
      expect(result.limit).toBe(20);
      expect(result.cursor).toBeUndefined();
      expect(result.categoryId).toBeUndefined();
      expect(result.completed).toBeUndefined();
      expect(result.search).toBeUndefined();
    });

    it("should coerce string limit to number", () => {
      const result = listTasksSchema.parse({ limit: "10" });
      expect(result.limit).toBe(10);
    });

    it("should transform completed string to boolean", () => {
      const resultTrue = listTasksSchema.parse({ completed: "true" });
      expect(resultTrue.completed).toBe(true);

      const resultFalse = listTasksSchema.parse({ completed: "false" });
      expect(resultFalse.completed).toBe(false);
    });

    it("should reject limit below 1", () => {
      expect(() => listTasksSchema.parse({ limit: "0" })).toThrow();
    });

    it("should reject limit above 100", () => {
      expect(() => listTasksSchema.parse({ limit: "101" })).toThrow();
    });

    it("should reject search longer than 100 characters", () => {
      expect(() => listTasksSchema.parse({ search: "a".repeat(101) })).toThrow();
    });

    it("should accept all filter params together", () => {
      const result = listTasksSchema.parse({
        limit: "5",
        cursor: "abc123",
        categoryId: "cat-1",
        completed: "true",
        search: "hello",
      });
      expect(result.limit).toBe(5);
      expect(result.cursor).toBe("abc123");
      expect(result.categoryId).toBe("cat-1");
      expect(result.completed).toBe(true);
      expect(result.search).toBe("hello");
    });
  });
});
