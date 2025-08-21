import type { SupabaseClient } from "@supabase/supabase-js";

export async function ensureProfile(supabase: SupabaseClient, user: { id: string; email?: string | null; user_metadata?: Record<string, any> }) {
  const usernameBase =
    (user.user_metadata?.user_name as string | undefined) ||
    (user.email?.split("@")[0]) ||
    `user_${user.id.slice(0, 8)}`;

  const username = `${usernameBase}`.toLowerCase();

  // Try insert; if conflict on id, do nothing. If conflict on unique username, append suffix.
  let attempt = 0;
  let finalUsername = username;
  while (attempt < 3) {
    const { error } = await supabase
      .from("profiles")
      .upsert({ id: user.id, username: finalUsername }, { onConflict: "id" });

    if (!error) return finalUsername;

    // If username uniqueness violated, try a different one
    if (error.message?.toLowerCase().includes("unique") || error.code === "23505") {
      attempt++;
      finalUsername = `${username}_${user.id.slice(0, 4 + attempt)}`;
      continue;
    }

    // Other errors: break and surface
    throw error;
  }
  return finalUsername;
}