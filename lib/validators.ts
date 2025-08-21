import { z } from "zod";

export const PostCreateSchema = z.object({
  content: z
    .string()
    .min(1, "Post cannot be empty")
    .max(280, "Max 280 characters"),
});

export const PostUpdateSchema = z.object({
  content: z
    .string()
    .min(1, "Post cannot be empty")
    .max(280, "Max 280 characters"),
});

export const PostsQuerySchema = z.object({
  query: z.string().trim().max(280).optional().default(""),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(50).optional().default(10),
  mine: z
    .enum(["true", "false"]) // strings from URLSearchParams
    .optional()
    .default("false"),
});

export type PostCreateInput = z.infer<typeof PostCreateSchema>;
export type PostUpdateInput = z.infer<typeof PostUpdateSchema>;
export type PostsQueryInput = z.infer<typeof PostsQuerySchema>;