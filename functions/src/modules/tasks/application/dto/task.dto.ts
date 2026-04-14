import { z } from "zod";

export const createTaskSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title too long").transform((v) => v.trim()),
  description: z.string().max(1000, "Description too long").default("").transform((v) => v.trim()),
  categoryId: z.string().nullable().default(null),
});

export type CreateTaskDto = z.infer<typeof createTaskSchema>;

export const updateTaskSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title too long").transform((v) => v.trim()).optional(),
  description: z.string().max(1000, "Description too long").transform((v) => v.trim()).optional(),
  categoryId: z.string().nullable().optional(),
  completed: z.boolean().optional(),
  version: z.number().int().min(0, "Version is required"),
});

export type UpdateTaskDto = z.infer<typeof updateTaskSchema>;

export const toggleTaskSchema = z.object({
  version: z.number().int().min(0, "Version is required"),
});

export type ToggleTaskDto = z.infer<typeof toggleTaskSchema>;

export const listTasksSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().optional(),
  categoryId: z.string().optional(),
  completed: z.enum(["true", "false"]).transform((v) => v === "true").optional(),
  search: z.string().max(100).optional(),
});

export type ListTasksDto = z.infer<typeof listTasksSchema>;
