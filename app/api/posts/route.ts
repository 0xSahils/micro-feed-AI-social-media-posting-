import { NextRequest } from "next/server";
import { getServerSupabase } from "@/lib/supabase-server";
import { PostsQuerySchema, PostCreateSchema } from "@/lib/validators";
import { encodeCursor, decodeCursor } from "@/lib/pagination";

export async function GET(req: NextRequest) {
  const supabase = getServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();

  const { searchParams } = new URL(req.url);
  const parsed = PostsQuerySchema.safeParse(Object.fromEntries(searchParams))
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { query, cursor, limit, mine } = parsed.data;

  let q = supabase
    .from("posts")
    .select("id, author_id, content, created_at, updated_at, profiles:author_id ( id, username )")
    .order("created_at", { ascending: false })
    .limit(limit + 1);

  if (query) {
    // search content OR by @username prefix
    if (query.startsWith("@")) {
      const uname = query.slice(1);
      const { data: users } = await supabase.from("profiles").select("id").ilike("username", `%${uname}%`).limit(50);
      const userIds = (users ?? []).map(u => u.id);
      if (userIds.length) {
        q = q.in("author_id", userIds);
      } else {
        q = q.eq("author_id", "__none__"); // no results
      }
    } else {
      q = q.ilike("content", `%${query}%`);
    }
  }

  if (cursor) {
    const ts = decodeCursor(cursor);
    q = q.lt("created_at", ts);
  }

  if (mine === "true") {
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    q = q.eq("author_id", user.id);
  }

  const { data: posts, error } = await q;
  if (error) return Response.json({ error: error.message }, { status: 500 });

  let nextCursor: string | null = null;
  let items = posts ?? [];
  if (items.length > limit) {
    const next = items.pop()!;
    nextCursor = encodeCursor(next.created_at);
  }

  // likedByMe enrichment if logged in
  if (user && items.length) {
    const ids = items.map(p => p.id);
    const { data: likes, error: likeErr } = await supabase
      .from("likes")
      .select("post_id")
      .eq("user_id", user.id)
      .in("post_id", ids);
    if (!likeErr && likes) {
      const set = new Set(likes.map(l => l.post_id));
      items = items.map(p => ({
        ...p,
        author: (p as any).profiles ?? null,
        likedByMe: set.has(p.id)
      }));
    } else {
      items = items.map(p => ({ ...p, author: (p as any).profiles ?? null }));
    }
  } else {
    items = items.map(p => ({ ...p, author: (p as any).profiles ?? null }));
  }

  return Response.json({ items, nextCursor });
}

export async function POST(req: NextRequest) {
  const supabase = getServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = PostCreateSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: parsed.error.flatten() }, { status: 400 });

  const { content } = parsed.data as any;
  const { data, error } = await supabase
    .from("posts")
    .insert({ content, author_id: user.id })
    .select("id, author_id, content, created_at, updated_at, profiles:author_id ( id, username )")
    .single();

  if (error) return Response.json({ error: error.message }, { status: 400 });

  // Ensure created_at is an ISO string for cursor logic
  const createdAt = (data as any).created_at ?? new Date().toISOString();

  return Response.json({
    ...data,
    created_at: typeof createdAt === "string" ? createdAt : new Date(createdAt).toISOString(),
    author: (data as any).profiles ?? null,
    likedByMe: false,
  }, { status: 201 });
}