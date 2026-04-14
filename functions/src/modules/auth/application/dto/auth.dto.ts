import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Must be a valid email address").transform((v) => v.toLowerCase()),
});

export type LoginDto = z.infer<typeof loginSchema>;

export const createUserSchema = z.object({
  email: z.string().trim().email("Must be a valid email address").transform((v) => v.toLowerCase()),
  name: z.string().min(1, "Name is required").max(100, "Name too long").transform((v) => v.trim()),
});

export type CreateUserDto = z.infer<typeof createUserSchema>;
