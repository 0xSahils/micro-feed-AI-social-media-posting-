"use client";
import type { Post } from "@/types/post";

export function useLike() {
  async function like(postId: string) {
    const res = await fetch(`/api/posts/${postId}/like`, { method: "POST" });
    if (!res.ok) throw new Error("Failed to like");
  }
  async function unlike(postId: string) {
    const res = await fetch(`/api/posts/${postId}/like`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to unlike");
  }

  async function toggle(post: Post, setLocal: (p: Post) => void) {
    const prev = post.likedByMe ?? false;
    setLocal({ ...post, likedByMe: !prev }); // optimistic
    try {
      if (prev) await unlike(post.id); else await like(post.id);
    } catch (e) {
      // revert
      setLocal({ ...post, likedByMe: prev });
      throw e;
    }
  }

  return { like, unlike, toggle };
}