"use client";
import React from "react";
import { getBrowserSupabase } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const supabase = React.useMemo(() => getBrowserSupabase(), []);
  const router = useRouter();

  async function signInWith(provider: "github" | "google") {
    await supabase.auth.signInWithOAuth({ provider });
  }

  return (
    <main style={{ display: "grid", gap: 24 }}>
      <h1>Sign in</h1>
      <p style={{ color: "var(--muted)" }}>Choose a provider to continue.</p>
      <div style={{ display: "grid", gap: 12, maxWidth: 360 }}>
        <button onClick={() => signInWith("github")} style={buttonStyle}>Continue with GitHub</button>
        <button onClick={() => signInWith("google")} style={buttonAltStyle}>Continue with Google</button>
      </div>
      <button onClick={() => router.push("/")} style={{ ...linkButtonStyle }}>Back to feed</button>
    </main>
  );
}

const buttonStyle: React.CSSProperties = {
  padding: 12,
  background: "var(--btn-bg)",
  color: "var(--btn-fg)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  cursor: "pointer",
};

const buttonAltStyle: React.CSSProperties = {
  ...buttonStyle,
  background: "var(--btn-alt-bg)",
};

const linkButtonStyle: React.CSSProperties = {
  background: "transparent",
  color: "var(--muted)",
  border: "none",
  textDecoration: "underline",
  cursor: "pointer",
  width: "fit-content",
};