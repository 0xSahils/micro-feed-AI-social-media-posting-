"use client";
import useSWRInfinite from "swr/infinite";
import type { PostsPage } from "@/types/post";

const PAGE_SIZE = 10;

function buildKey(query: string, mine: boolean) {
  return (pageIndex: number, previousPageData: PostsPage | null) => {
    if (previousPageData && !previousPageData.nextCursor) return null; // reached the end
    const cursor = pageIndex === 0 ? undefined : previousPageData?.nextCursor ?? undefined;
    const params = new URLSearchParams();
    if (query) params.set("query", query);
    if (cursor) params.set("cursor", cursor);
    params.set("limit", String(PAGE_SIZE));
    if (mine) params.set("mine", "true");
    return `/api/posts?${params.toString()}`;
  };
}

async function fetcher(url: string): Promise<PostsPage> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load posts");
  return res.json();
}

export function usePosts(query: string, mine: boolean) {
  const { data, error, size, setSize, mutate, isLoading, isValidating } = useSWRInfinite<PostsPage>(
    buildKey(query, mine),
    fetcher
  );

  const items = data?.flatMap((p) => p.items) ?? [];
  const hasMore = !!data?.[data.length - 1]?.nextCursor;

  return {
    items,
    error,
    isLoading,
    isValidating,
    hasMore,
    loadMore: () => setSize(size + 1),
    refresh: () => mutate(),
    reset: () => setSize(1),
    mutate,
  };
}