import { loginSchema, createUserSchema } from "./auth.dto";

describe("Auth DTO validation", () => {
  describe("loginSchema", () => {
    it("should accept a valid email", () => {
      const result = loginSchema.parse({ email: "Test@Example.COM" });
      expect(result.email).toBe("test@example.com");
    });

    it("should reject an invalid email", () => {
      expect(() => loginSchema.parse({ email: "not-email" })).toThrow();
    });

    it("should reject missing email", () => {
      expect(() => loginSchema.parse({})).toThrow();
    });

    it("should normalize email to lowercase", () => {
      const result = loginSchema.parse({ email: "User@Test.COM" });
      expect(result.email).toBe("user@test.com");
    });
  });

  describe("createUserSchema", () => {
    it("should accept valid email and name", () => {
      const result = createUserSchema.parse({ email: "User@Test.com", name: "John Doe" });
      expect(result.email).toBe("user@test.com");
      expect(result.name).toBe("John Doe");
    });

    it("should reject empty name", () => {
      expect(() => createUserSchema.parse({ email: "user@test.com", name: "" })).toThrow();
    });

    it("should reject missing name", () => {
      expect(() => createUserSchema.parse({ email: "user@test.com" })).toThrow();
    });

    it("should trim name whitespace", () => {
      const result = createUserSchema.parse({ email: "user@test.com", name: "  Jane  " });
      expect(result.name).toBe("Jane");
    });
  });
});
