import { NextRequest } from "next/server";
import { getServerSupabase } from "@/lib/supabase-server";
import { PostUpdateSchema } from "@/lib/validators";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const supabase = getServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = PostUpdateSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: parsed.error.flatten() }, { status: 400 });

  const { data, error } = await supabase
    .from("posts")
    .update({ content: parsed.data.content, updated_at: new Date().toISOString() })
    .eq("id", params.id)
    .select("id, author_id, content, created_at, updated_at")
    .single();

  if (error) return Response.json({ error: error.message }, { status: 400 });
  return Response.json(data);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const supabase = getServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { error } = await supabase
    .from("posts")
    .delete()
    .eq("id", params.id);

  if (error) return Response.json({ error: error.message }, { status: 400 });
  return new Response(null, { status: 204 });
}