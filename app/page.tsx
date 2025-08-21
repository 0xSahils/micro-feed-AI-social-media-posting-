"use client";
import React from "react";
import { usePosts } from "@/hooks/use-posts";
import { Composer } from "@/components/composer";
import { PostCard } from "@/components/post-card";
import { SearchBar } from "@/components/search-bar";
import { Toolbar } from "@/components/toolbar";
import { getBrowserSupabase } from "@/lib/supabase-browser";
import type { Post } from "@/types/post";

export default function Page() {
  const [query, setQuery] = React.useState("");
  const [mine, setMine] = React.useState(false);
  const { items, loadMore, hasMore, isLoading, refresh } = usePosts(query, mine);
  const supabase = React.useMemo(() => getBrowserSupabase(), []);
  const [userId, setUserId] = React.useState<string | null>(null);
  const [optimistic, setOptimistic] = React.useState<Post[]>([]);

  React.useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id ?? null));
  }, [supabase]);

  function handleOptimistic(content: string) {
    if (!userId) return; // if unauthenticated, don't optimistic insert
    const temp: Post = {
      id: `temp-${Date.now()}`,
      author_id: userId,
      content,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      author: { id: userId, username: "you" },
      likedByMe: false,
    };
    setOptimistic((prev) => [temp, ...prev]);
  }

  function handleCreated() {
    setOptimistic([]);
    refresh();
  }

  const combined = [...optimistic, ...items];

  return (
    <main style={{ display: "grid", gap: 16 }}>
      <h1>Microfeed</h1>
      <Toolbar mine={mine} setMine={setMine} onAuthChanged={refresh} />
      <SearchBar value={query} onChange={setQuery} />
      <div id="composer" />
      <Composer onCreated={handleCreated} onOptimistic={handleOptimistic} />

      <div style={{ display: "grid", gap: 12 }}>
        {combined.map((p) => (
          <PostCard key={p.id} post={p} isMine={p.author_id === userId} onChanged={refresh} />
        ))}
      </div>

      <div style={{ textAlign: "center", padding: 8 }}>
        {isLoading && <small>Loading...</small>}
        {!isLoading && hasMore && (
          <button onClick={loadMore}>Load more</button>
        )}
        {!isLoading && !hasMore && combined.length > 0 && (
          <small style={{ color: "var(--muted)" }}>No more posts</small>
        )}
      </div>
    </main>
  );
}