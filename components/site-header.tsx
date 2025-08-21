"use client";
import React from "react";
import Link from "next/link";
import { getBrowserSupabase } from "@/lib/supabase-browser";

export function SiteHeader() {
  const supabase = React.useMemo(() => getBrowserSupabase(), []);
  const [user, setUser] = React.useState<any>(null);

  React.useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_evt, session) => {
      setUser(session?.user ?? null);
    });
    return () => { sub.subscription.unsubscribe(); };
  }, [supabase]);

  async function signOut() {
    await supabase.auth.signOut();
  }

  return (
    <header style={headerStyle as React.CSSProperties}>
      <div style={headerInner as React.CSSProperties}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--fg)", textDecoration: "none" }}>
          <div style={{ width: 8, height: 8, background: "#4f8cff", borderRadius: 2 }} />
          <strong>Microfeed</strong>
        </Link>
        <nav style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <Link href="/" style={navLink as React.CSSProperties}>Home</Link>
          {user ? (
            <>
              <span style={{ color: "var(--muted)", fontSize: 12 }}>{user.email ?? user.user_metadata?.user_name ?? user.id}</span>
              <button onClick={signOut} style={navButton as React.CSSProperties}>Sign out</button>
            </>
          ) : (
            <Link href="/login" style={navButton as React.CSSProperties}>Sign in</Link>
          )}
        </nav>
      </div>
    </header>
  );
}

const headerStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  height: 56,
  background: "var(--panel)",
  borderBottom: "1px solid var(--border)",
  zIndex: 20,
};

const headerInner = {
  maxWidth: 720,
  margin: "0 auto",
  height: "100%",
  padding: "0 16px",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
};

const navLink = {
  color: "var(--muted)",
  textDecoration: "none",
};

const navButton = {
  padding: "6px 10px",
  background: "var(--btn-bg)",
  color: "var(--btn-fg)",
  border: "1px solid var(--border)",
  borderRadius: 6,
  textDecoration: "none",
};