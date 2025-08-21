import { getServerSupabase } from "@/lib/supabase-server";
import { ensureProfile } from "@/lib/profile";

export async function POST() {
  const supabase = getServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const username = await ensureProfile(supabase as any, user as any);
    return Response.json({ ok: true, username });
  } catch (e: any) {
    return Response.json({ error: e?.message ?? "Failed to upsert profile" }, { status: 400 });
  }
}