import { createCategorySchema, updateCategorySchema } from "./category.dto";

describe("Category DTO validation", () => {
  describe("createCategorySchema", () => {
    it("should accept valid name and color", () => {
      const result = createCategorySchema.parse({ name: "Work", color: "#ff6600" });
      expect(result.name).toBe("Work");
      expect(result.color).toBe("#ff6600");
    });

    it("should trim name whitespace", () => {
      const result = createCategorySchema.parse({ name: "  Work  ", color: "#000000" });
      expect(result.name).toBe("Work");
    });

    it("should reject empty name", () => {
      expect(() => createCategorySchema.parse({ name: "", color: "#000000" })).toThrow();
    });

    it("should reject name longer than 50 characters", () => {
      expect(() => createCategorySchema.parse({ name: "a".repeat(51), color: "#000000" })).toThrow();
    });

    it("should reject invalid hex color", () => {
      expect(() => createCategorySchema.parse({ name: "Work", color: "red" })).toThrow();
    });

    it("should reject color without hash", () => {
      expect(() => createCategorySchema.parse({ name: "Work", color: "ff6600" })).toThrow();
    });

    it("should reject short hex color", () => {
      expect(() => createCategorySchema.parse({ name: "Work", color: "#f60" })).toThrow();
    });

    it("should accept uppercase hex", () => {
      const result = createCategorySchema.parse({ name: "Work", color: "#FF6600" });
      expect(result.color).toBe("#FF6600");
    });
  });

  describe("updateCategorySchema", () => {
    it("should accept name only", () => {
      const result = updateCategorySchema.parse({ name: "Updated" });
      expect(result.name).toBe("Updated");
      expect(result.color).toBeUndefined();
    });

    it("should accept color only", () => {
      const result = updateCategorySchema.parse({ color: "#00ff00" });
      expect(result.color).toBe("#00ff00");
      expect(result.name).toBeUndefined();
    });

    it("should accept both fields", () => {
      const result = updateCategorySchema.parse({ name: "New", color: "#123abc" });
      expect(result.name).toBe("New");
      expect(result.color).toBe("#123abc");
    });

    it("should accept empty object", () => {
      const result = updateCategorySchema.parse({});
      expect(result.name).toBeUndefined();
      expect(result.color).toBeUndefined();
    });

    it("should reject invalid color", () => {
      expect(() => updateCategorySchema.parse({ color: "blue" })).toThrow();
    });
  });
});
