"use client";
import type { Post } from "@/types/post";
import { PostCreateSchema, PostUpdateSchema } from "@/lib/validators";

export function useMutatePost() {
  async function create(content: string): Promise<Post> {
    const payload: any = { content };
    const parsed = PostCreateSchema.safeParse(payload);
    if (!parsed.success) throw new Error(parsed.error.errors[0]?.message ?? "Invalid");
    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Failed to create post");
    return res.json();
  }

  async function edit(id: string, content: string): Promise<Post> {
    const parsed = PostUpdateSchema.safeParse({ content });
    if (!parsed.success) throw new Error(parsed.error.errors[0]?.message ?? "Invalid");

    const res = await fetch(`/api/posts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });
    if (!res.ok) throw new Error("Failed to edit post");
    return res.json();
  }

  async function remove(id: string): Promise<void> {
    const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete post");
  }

  return { create, edit, remove };
}