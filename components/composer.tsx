"use client";
import React from "react";
import { useMutatePost } from "@/hooks/use-mutate-post";

export function Composer({ onCreated, onOptimistic }: { onCreated?: () => void; onOptimistic?: (content: string) => void }) {
  const [value, setValue] = React.useState("");
  const [pending, setPending] = React.useState(false);
  const [suggestLoading, setSuggestLoading] = React.useState(false);
  const { create } = useMutatePost();


  const left = 280 - value.length;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const content = value.trim();
    if (!content) return;
    setPending(true);

    // optimistic callback before network
    onOptimistic?.(content);

    try {
      await create(content);
      setValue("");
      onCreated?.();
    } finally {
      setPending(false);
    }
  }

  async function suggest() {
    try {
      setSuggestLoading(true);
      const topic = value.trim().slice(0, 40);
      const res = await fetch("/api/ai/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic }),
      });
      if (!res.ok) throw new Error("Failed to get suggestion");
      const json = await res.json();
      if (typeof json?.content === "string") {
        setValue((prev) => (prev ? prev + "\n" + json.content : json.content));
      }
    } finally {
      setSuggestLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} style={{ display: "grid", gap: 8, background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: 12 }}>
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="What's happening?"
        rows={3}
        maxLength={280}
        style={{ padding: 8, resize: "vertical", color: "var(--fg)", background: "transparent", border: "1px solid var(--border)", borderRadius: 6 }}
      />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <small style={{ color: left < 0 ? "red" : "var(--muted)" }}>{left} left</small>
          <button type="button" onClick={suggest} disabled={suggestLoading} style={{ padding: "6px 10px", background: "var(--btn-alt-bg)", color: "var(--btn-fg)", border: "1px solid var(--border)", borderRadius: 6 }}>{suggestLoading ? "Suggesting..." : "Suggest"}</button>
        </div>
        <button disabled={pending || value.trim().length === 0} type="submit" style={{ padding: "8px 12px", background: "var(--btn-bg)", color: "var(--btn-fg)", border: "1px solid var(--border)", borderRadius: 6 }}>Post</button>
      </div>
    </form>
  );
}