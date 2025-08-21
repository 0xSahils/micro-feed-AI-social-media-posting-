import { NextRequest } from "next/server";
import { getServerSupabase } from "@/lib/supabase-server";

export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  const supabase = getServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { error } = await supabase
    .from("likes")
    .upsert({ post_id: params.id, user_id: user.id }, { onConflict: "post_id,user_id", ignoreDuplicates: true });

  if (error) return Response.json({ error: error.message }, { status: 400 });
  return new Response(null, { status: 204 });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const supabase = getServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { error } = await supabase
    .from("likes")
    .delete()
    .match({ post_id: params.id, user_id: user.id });

  if (error) return Response.json({ error: error.message }, { status: 400 });
  return new Response(null, { status: 204 });
}