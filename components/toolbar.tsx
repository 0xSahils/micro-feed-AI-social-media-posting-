"use client";
import React from "react";
import { getBrowserSupabase } from "@/lib/supabase-browser";

export function Toolbar({ mine, setMine, onAuthChanged }: { mine: boolean; setMine: (v: boolean) => void; onAuthChanged?: () => void; }) {
  const supabase = React.useMemo(() => getBrowserSupabase(), []);
  const [user, setUser] = React.useState<any>(null);

  React.useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      const u = data.user ?? null;
      setUser(u);
      if (u) await fetch("/api/profile", { method: "POST" });
    });
    const { data: sub } = supabase.auth.onAuthStateChange(async (_evt, session) => {
      const u = session?.user ?? null;
      setUser(u);
      if (u) await fetch("/api/profile", { method: "POST" });
      onAuthChanged?.();
    });
    return () => { sub.subscription.unsubscribe(); };
  }, [supabase, onAuthChanged]);

  async function signIn() {
    // redirect to dedicated login page with multiple providers
    window.location.href = "/login";
  }
  async function signOut() {
    await supabase.auth.signOut();
  }

  return (
    <div style={{ display: "flex", gap: 8, justifyContent: "space-between", alignItems: "center" }}>
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={() => setMine(false)} aria-pressed={!mine}>All</button>
        <button onClick={() => setMine(true)} aria-pressed={mine}>Mine</button>
      </div>
      <div>
        {user ? (
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <span style={{ color: "var(--muted)" }}>{user.email ?? user.user_metadata?.user_name ?? user.id}</span>
            <button onClick={signOut}>Sign out</button>
          </div>
        ) : (
          <button onClick={signIn}>Sign in</button>
        )}
      </div>
    </div>
  );
}